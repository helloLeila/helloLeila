export const $ = selector => document.querySelector(selector);
export const all = selector => Array.from(document.querySelectorAll(selector));
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const clamp = (x,min=0,max=1) => Math.min(max,Math.max(min,x));
export const cases = {
  rag:{
    title:"KnowledgeAgenticRAG", field:"Agentic RAG", short:"检索与证据",
    question:"企业知识库的检索权限与引用核验",
    summary:"员工查询差旅报销标准时，我在召回阶段就按当前用户的权限过滤文档。检索结果相关性偏低时，公开问题可以转到联网搜索，内部制度查询只使用员工有权查看的资料。",
    decision:"我用 RRF 合并关键词和向量检索结果，按原始问题重排，再用 chunk_id 找回引用所在的完整段落和页码。程序逐项核对回答中的引用编号和金额等带单位的数值。核验失败时清空草稿，带着错误信息重写，默认到第三次失败时停止。",
    source:"https://github.com/helloLeila/KnowledgeAgenticRAG/blob/HEAD/backend/app/nodes/grader_node.py",
    link:"https://github.com/helloLeila/KnowledgeAgenticRAG/blob/HEAD/backend/app/nodes/hallucination_check_node.py",
    label:"引用核验"
  },
  gate:{
    title:"MoonForge",field:"Agent Harness",short:"执行边界",
    question:"代码变更的写入范围与审批规则",
    summary:"我在 MoonForge 中把仓库策略、任务模板和实际 Git Diff 放进同一次检查。路径组确定可写范围，仓库和模板中更严格的数量限制生效。",
    decision:"越界或受保护路径触发 Reject，优先于人工审批和可重试失败。门禁保留全部违规项，Agent 可以在缩小补丁后补齐材料，再次运行检查。只看第一条错误会遗漏后续修复需要的上下文。",
    source:"https://github.com/helloLeila/MoonForge/blob/HEAD/src/checkers/gate.mbt",
    link:"https://github.com/helloLeila/MoonForge/blob/HEAD/tests/unit/decision_builder_test.mbt",
    label:"决策测试"
  },
  cache:{
    title:"AnyDive",field:"Inference",short:"上下文复用",
    question:"多轮视觉推理中的前缀缓存复用",
    summary:"我在 AnyDive 的多轮视觉推理中加入 --stable-prefix。新的任务指令作为事件追加到上下文末尾，保留系统消息与早先图像的公共前缀。",
    decision:"我在本地 vLLM 上用 Qwen3-VL-8B-Instruct-FP8 回放 LIBERO 双摄轨迹。12 轮中有 3 轮更新了指令，这 3 轮的首 token 延迟中位数从 142.0 ms 降至 79.8 ms，缓存命中率中位数从 7.6% 升至 89.1%。目标切换后的动作正确率仍需单独验证。",
    source:"https://github.com/jd-opensource/AnyDive/pull/15",
    link:"https://github.com/jd-opensource/AnyDive/pull/15/files",
    label:"变更 Diff"
  }
};
export const bio = [
  ["企业工程","我参与开发的流程管理门户接入 31 家省级分公司，平台框架支撑 8 个子系统。此前的工作涉及微前端、路由权限和 DataV 大屏，后来在企业智能体中负责多轮对话与表单状态的同步。"],
  ["Agent Runtime","在差旅预订流程中，我用 LangGraph 检查点保存会话状态，等待用户确认。恢复后用幂等键约束订单调用。日常开发中，我用 MemoHub 分开保存自动摘要和已核实的项目记录。"],
  ["研究兴趣","在 Agentic RL 方向，我关注工具调用超时后，等待、查询与重试策略能否跨模型迁移。在 Embodied AI 与 Physical AI 方向，我关注 LabArm 中 π₀.₅ 的离线动作误差与连续控制的关系。"]
];
export function experience(){
  return bio.map(([title,copy])=>`<div><h3>${title}</h3><p>${copy}</p></div>`).join("");
}
export function sources(item){
  return `<a href="${item.source}" target="_blank" rel="noreferrer">${item===cases.cache?"实验记录 · PR #15":"查看源码"} ↗</a>
    <a href="${item.link}" target="_blank" rel="noreferrer">${item.label} ↗</a>`;
}
export function selectButtons(selector,active){
  all(selector).forEach((button,index)=>button.setAttribute("aria-pressed",String(active===index)));
}
export function onScroll(render){
  let requested=false;
  function schedule(){
    if(requested)return;
    requested=true;
    requestAnimationFrame(()=>{requested=false;render()});
  }
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule);
  render();
}
export function swipe(area,move){
  let x,y;
  area.addEventListener("pointerdown",e=>{
    x=e.clientX;
    y=e.clientY;
    area.setPointerCapture(e.pointerId);
  });
  area.addEventListener("pointerup",e=>{
    const dx=e.clientX-x;
    if(Math.abs(dx)>Math.max(38,Math.abs(e.clientY-y))) move(dx<0?1:-1);
  });
}
