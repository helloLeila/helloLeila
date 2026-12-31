// Deterministic examples. Retrieval scores and tool responses are fixtures.
// Only the policy subset described in the UI is executed locally.
export const files = [
  ["frontend/src/pages/UserList/index.tsx","<UserList />","<UserList filter={query} />"],
  ["frontend/src/components/UserCard.tsx","name","name.trim()"],
  ["frontend/src/pages/UserList/Filter.tsx","const sort = 'id'","const sort = 'name'"],
  ["backend/src/main/java/App.java","limit = 20","limit = 50"],
  ["frontend/src/pages/identity/Policy.tsx","mode = 'strict'","mode = 'shared'"],
  ["frontend/src/components/review/Export.tsx","format = 'csv'","format = 'json'"]
];
export const allowed = ["frontend/src/pages/","frontend/src/components/"];
export const protectedPath = "frontend/src/pages/identity/";
export const approvalPath = "frontend/src/components/review/";

export function gateDecision({ paths, maxFiles, report, tests }) {
  const rules = [];
  for (const path of new Set(paths)) {
    if (!allowed.some(prefix=>path.startsWith(prefix))) rules.push(["PATH_OUT_OF_SCOPE",path]);
    if (path.startsWith(protectedPath)) rules.push(["PROTECTED_PATH_TOUCHED",path]);
    if (!path.endsWith(".tsx")) rules.push(["FORBIDDEN_EXTENSION",path]);
  }
  const count = new Set(paths).size;
  const limit = Math.min(3, maxFiles);
  if (count > limit) rules.push(["CHANGED_FILE_COUNT_EXCEEDED",count+" > "+limit]);
  const hardFailure = rules.length > 0;
  const approval = paths.find(path=>path.startsWith(approvalPath));
  if (approval) rules.push(["MANUAL_APPROVAL_REQUIRED",approval]);
  if (!report) rules.push(["MISSING_ARTIFACT","test-report.md"]);
  if (!tests) rules.push(["REQUIRED_COMMAND_FAILED","npm test"]);

  let verdict = "Accept";
  if (hardFailure) verdict = "Reject";
  else if (approval) verdict = "NeedHumanApproval";
  else if (rules.length) verdict = "Retryable";
  return {verdict, rules, limit};
}

export const scenarios = [
  {id:"policy", label:["制度查询","Policy lookup"], score:0.82},
  {id:"private", label:["内部知识未命中","Internal miss"], score:0.13},
  {id:"public", label:["公开查询未命中","Public miss"], score:0.14},
  {id:"missing", label:["证据不足","No evidence"], score:0},
  {id:"number", label:["无依据数字","Unsupported amount"], score:0.72},
  {id:"booking", label:["差旅审批","Travel approval"], score:0.78}
];
export const threshold = Math.min(.28,.6/2);

// The example uses one Chinese policy passage and integer amounts in 元.
// The Python implementation additionally handles other units and Chinese numerals.
export function checkDraft(query, draft, sources) {
  if (!sources.length) return "missing";
  for (const [,id] of draft.matchAll(/\[C(\d+)\]/g)) {
    if (Number(id)<1 || Number(id)>sources.length) return "citation";
  }
  const evidence = [query,...sources].join("\n");
  for (const [,amount] of draft.matchAll(/(\d+)\s*元/g)) {
    if(!evidence.includes(amount))return "number";
  }
  return null;
}

export function ragTrace({id,score,approved,amount,citation=1,limitWeb},t) {
  const booking = id==="booking";
  const external = id==="public" || id==="missing";
  const query = booking ? t("按公司制度预订深圳到广州的行程","Book Shenzhen to Guangzhou under company policy")
    : external ? t("什么是倒排索引？","What is an inverted index?")
    : t("我司深圳住宿报销上限是多少？","What is our company’s lodging cap in Shenzhen?");
  const relevant = id!=="missing" && score >= threshold;
  const web = !booking && !relevant && external && !limitWeb;
  const run = [];
  const add = (name,tool,input,output,why,kind) => run.push({name,tool,input,output,why,kind});
  const intent = booking ? "travel_with_policy" : "knowledge";
  add(t("意图","Intent"),"intent_router_node",query,intent,
    booking ? t("制度与预订属于复合意图，携带制度进入差旅节点。","A composite request passes policy context to the booking node.") :
    t("路由到知识分支。保留原问题，供后续核验。","Route to the knowledge graph and retain the original query."));
  add(t("检索","Retrieve"),"knowledge_rag_node","current_user · ACL",id==="missing" ? "sources = []" : "C1 · chunk_id = k7 · p.3",
    t("按身份过滤候选。融合关键词与向量召回结果，再按原问题重排。","Apply access filters, fuse lexical and vector candidates, then rerank against the query."));
  const reason = booking ? t("差旅复合意图优先进入预订节点。","The combined travel intent takes priority.") :
    relevant ? t("候选通过阈值，带原文进入生成节点。","The candidate passed. Send the source to generation.") :
    web ? t("未命中，允许公开问题转向联网搜索。","Public query with no match. Web fallback allowed.") :
    t("未命中。内部语境或禁用联网标记阻止外发。","No match. An internal marker or policy blocks web fallback.");
  add(t("评分","Grade"),"grader_node",id==="missing"?"[]":score.toFixed(2)+" / 0.28","relevant = "+relevant,reason);
  if(booking) {
    add(t("审批","Review"),"travel_booking_node","SZX → CAN",approved==null?"interrupt()":"approved = "+approved,
      t("示例已通过行程规则检查。生产环境或要求审批时，执行暂停，等待用户决定。","Policy checks passed in this example. Production or mandatory review pauses execution."), "approval");
    if(approved==null)return run;
    add(t("处理","Order"),"travel_booking_node","approved = "+approved, approved?"create_order_async(key)":"cancelled = true",
      approved?t("根据用户、会话、审批和行程生成幂等键。此处模拟调用结果。","An idempotency key binds the user, session, approval and trip. The order result is simulated."):t("取消分支直接返回，不调用订单服务。","Cancellation bypasses the order service."));
    add(t("返回","Return"),"generate_node → hallucination_check_node","structured_data","grounded = true · END",
      t("业务分支核对结构化结果是否存在。","The business branch checks for structured data."));
    return run;
  }
  if(web) add(t("联网","Web"),"web_search_node",query,id==="missing"?"sources = []":"sources = [C1]",
    t("使用预设的公开检索结果。","Use a sample public search response."));
  if(!relevant && !web) {
    add(t("拒答","Decline"),"generate_node","relevant = false",t("无法确认相关信息。","Unable to confirm the requested information."),reason);
    add(t("校验","Verify"),"hallucination_check_node","refusal","grounded = true · END",t("识别到受控拒答，结束本轮。","A recognized refusal ends the run."));
    return run;
  }
  const missing = id==="missing";
  const evidence = missing ? "[]" : external ? t("词项 → 文档列表","Term → posting list") : t("住宿上限 500 元","Lodging cap 500 元");
  let retries = 0;
  while(retries < 3) {
    const number = id==="number" && !retries ? amount : 500;
    const reference = id==="number" && !retries ? citation : 1;
    const draft = missing ? t("缺少来源的断言","Unsourced claim") : external ? evidence+" [C1]" : number+" 元 [C"+reference+"]";
    const invalid = checkDraft(query,draft,missing?[]:[evidence]);
    add(retries?t("重写","Rewrite"):t("生成","Draft"),"generate_node",evidence,draft,
      t("示例草稿与引用一起进入校验。","The example draft and citations go to verification."));
    if(!invalid) {
      add(t("校验","Verify"),"hallucination_check_node",draft,"grounded = true · END",
        t("引用在范围内，示例数值能在证据中找到。该检查只覆盖部分错误。","The citation exists and any checked number occurs in the evidence. This is a limited check."));
      break;
    }
    retries++;
    add(t("校验","Verify"),"hallucination_check_node",draft,
      retries===3 ? t("reset · 无法核实 · END","reset · Insufficient evidence · END") : "reset · retry_count = "+retries,
      retries===3 ? t("第 3 次校验失败，返回保守答复并结束。","Third failed check. Return a cautious fallback and stop.") :
      missing ? t("没有来源。清空流式草稿并重写。","No sources. Reset the streaming draft and rewrite.") :
      invalid==="citation" ? t("引用越界。只有 C1 可以引用，清空草稿后重新生成。","The citation is out of range. Only C1 exists. Regenerate with the available source.") :
      t("金额未见于原文或问题。清空草稿，依据原文重新生成。","The amount is absent from the evidence and query. Clear the draft and regenerate."),"failure");
  }
  return run;
}
