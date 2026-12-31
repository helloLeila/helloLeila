import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import "./workspace.css";

// All cuts use the original 1536 × 1024 pen drawing's coordinate system.
// Shared source pixels keep the ink texture continuous as the objects separate.
const art = import.meta.env.BASE_URL + "workspace.webp";
const parts = {
  terminal: [270, 48, 246, 214, "M271 240L287 80L495 49L516 72L500 245L290 259Z"],
  database: [1150, 53, 232, 220, "M1153 243L1163 82L1210 54L1352 59L1380 101L1370 254L1290 273L1205 266Z"],
  book: [70, 349, 343, 225, "M72 423L177 353L283 357L409 499L310 537L300 568L277 549L147 571Z"],
  computer: [105, 123, 1125, 900,
    "M109 960L112 869L287 717L357 723L369 618L452 579L491 362L533 184L735 134L992 124L1198 258L1200 557L1175 565L1206 589L1206 743L1229 772L1222 874L1168 907L1202 952L1107 1015L920 1018L913 953L858 989L745 1021Z M1027 578L1038 514L1050 506L1046 475L1084 452L1119 473L1116 520L1086 532L1042 583Z"],
  plant: [1164, 488, 318, 421, "M1166 698L1197 651L1269 649L1198 572L1211 553L1288 537L1323 490L1384 489L1387 580L1463 591L1478 693L1397 733L1394 829L1479 851L1459 897L1367 905L1226 895L1219 711Z"],
  carrot: [1025, 450, 97, 137, "M1027 578L1038 514L1050 506L1046 475L1084 452L1119 473L1116 520L1086 532L1042 583Z"]
};
const nodes = [
  { id:"terminal", project:"MoonForge", related:"learning", name:["MoonForge"], topic:["Agent Harness"], url:"#moonforge", map:[20,20],
    text:["在提交前合并仓库策略与任务模板，逐个检查补丁里的路径，比较多条规则同时命中时的决策。","Compare scope, review and evidence requirements against the same patch." ] },
  { id:"database", project:"KnowledgeAgenticRAG", related:"book", name:["Agentic RAG"], topic:["Agentic RAG"], url:"#knowledge", map:[79,20],
    text:["同一次检索未命中，内部问题与公共问题如何分流？调整候选分数，跟踪走过的节点。","Change the retrieval score and compare routing for internal and public queries."] },
  { id:"book", project:"MemoHub", related:"database", name:["研究笔记","Research"], topic:["Memory"], url:"#memory", map:[17,65],
    text:["会话摘要丢失了哪些测试条件？比较原始记录和摘要，查看 MemoHub 的交接方法。","Compare a summary with the original tests in a MemoHub handoff."] },
  { id:"monitor", name:["执行回放","Replay"], topic:["AI Agents"], url:"#work", map:[50,46],
    text:["选择一条工作流，单步检查输入、工具返回值和下一步的数据依赖。","Step through a workflow, its tool results and the data each step consumes."] },
  { id:"infra", project:"AnyDive", related:"robot", topic:["AI Infra"], url:"#benchmark", map:[83,65],
    text:["在 AnyDive 的多轮推理实验里，查看指令更新对前缀缓存与首个 token 延迟的影响。","Inspect the effects of instruction updates on AnyDive cache hits and first-token latency."] },
  { id:"robot", project:"LabArm", related:"infra", topic:["具身智能","Embodied AI"], url:"#labarm", map:[62,87],
    text:["LabArm 用记录的观测评估 π₀.₅ 策略。离线误差能否预测机械臂的连续执行表现？","Explore offline π₀.₅ evaluation on recorded observations in LabArm."] },
  { id:"learning", related:"terminal", topic:["Agentic RL"], url:"#learning", map:[34,88],
    text:["长期研究兴趣。工具调用超时后，智能体能否从反馈中学会选择等待、查询或重试？","Research interest. Can an agent learn to wait, inspect or retry after a timeout?"] }
];

function Ink({ part }) {
  const [x,y,w,h,cut] = parts[part];
  return <svg className="ink" aria-hidden="true" viewBox={[x,y,w,h].join(" ")}>
    <defs><clipPath id={"cut-"+part}><path d={cut} clipRule="evenodd"/></clipPath></defs>
    <image href={art} width="1536" height="1024" clipPath={"url(#cut-"+part+")"} />
  </svg>
}

function position(part) {
  const [x,y,w,h] = parts[part];
  return {left:x/15.36+"%",top:y/10.24+"%",width:w/15.36+"%",height:h/10.24+"%"};
}

function Face({ expression }) {
  return <svg className="face" viewBox="0 0 380 274" aria-hidden="true">
    <path className="face-mask" d="M95 70L133 70L129 150L92 148Z M227 69L266 68L259 148L222 147Z M114 163L224 163L219 213L112 214Z"/>
    <g className="pupils" fill="white" transform="skewX(-6)">
      {expression === "love" ? [142,268].map(x=><path key={x} transform={`translate(${x-30} 68)`} d="M0 8H8V0H24V8H32V0H48V8H56V31H48V39H40V47H32V55H24V47H16V39H8V31H0Z"/>) :
      <g className="blink">
        <rect x="124" y="66" width="26" height="62" rx="3"/>
        <rect x="256" y="60" width="26" height={expression==="book"?19:62} rx="3"/>
      </g>}
      {expression === "terminal" ? <path d="M142 161L169 177L142 194M182 194H238" fill="none" stroke="white" strokeWidth="12"/> :
      expression === "database" ? <g><circle cx="170" cy="184" r="9"/><circle cx="205" cy="184" r="9"/><circle cx="240" cy="184" r="9"/></g> :
      expression === "monitor" ? <path d="M180 150V214L237 182Z"/> :
      <path d="M161 160H179V176H224V159H244V176H226V191H179V177H161Z"/>}
    </g>
  </svg>
}

export default function Workspace({ t }) {
  const [map,setMap] = useState(false);
  const [active,setActive] = useState(nodes[3]);
  const [hover,setHover] = useState(null);
  const [happy,setHappy] = useState(false);
  const [rest,setRest] = useState(false);
  const stage = useRef(null);
  const timer = useRef();
  const preview = hover || (map ? active : null);
  const related = nodes.find(node=>node.id===active.related);

  useEffect(()=>{
    const element = stage.current;
    let visible = true;
    const update = () => element.classList.toggle("asleep",document.hidden || !visible);
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange",update);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",update);
      clearTimeout(timer.current);
    };
  },[]);

  function track(event) {
    if (map || rest || event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = stage.current.getBoundingClientRect();
    const x = (event.clientX-box.left)/box.width-.5;
    const y = (event.clientY-box.top)/box.height-.5;
    stage.current.style.setProperty("--look-x",x*32+"px");
    stage.current.style.setProperty("--look-y",y*21+"px");
  }
  function celebrate() {
    clearTimeout(timer.current);
    setHappy(true);
    timer.current = setTimeout(()=>setHappy(false),1550);
  }
  function switchView(value) {
    setHover(null);
    setMap(value);
    setActive(nodes[3]);
  }
  function events(node) {
    return {
      onPointerEnter:event=>{if(event.pointerType !== "touch")setHover(node)},
      onPointerLeave:()=>setHover(null),
      onFocus:()=>setHover(node),
      onBlur:()=>setHover(null)
    };
  }
  return <div className="hero">
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
      <filter id="night-ink" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 .58  0 0 0 0 .70  0 0 0 0 1  -1.1 0 0 1.06 0"/>
      </filter>
    </svg>
    <div className="intro">
      <h1>Hi, I’m <em>Leila.</em></h1>
      <div className="role">AI Agents &amp; Systems</div>
      <div className="lead">
        <p>{t("我设计智能体的检索与执行机制。在 KnowledgeAgenticRAG 中，我把权限过滤、证据评分和回答校验接入同一张执行图。在 MoonForge 中，我用任务约束和仓库策略共同决定一份代码变更能否提交。","I build retrieval and execution systems for AI agents. KnowledgeAgenticRAG combines permission checks, retrieval grading and answer verification in one graph. MoonForge checks a coding agent’s patch against task scope and repository policy.")}</p>
      </div>
      <div className="topics">{[nodes[0],nodes[1],nodes[6],nodes[5]].map(node=>
        <a key={node.id} href={node.url} {...events(node)}>{t(...node.topic)}</a>)}</div>
      <div className="actions">
        <a className="primary" href="#projects">{t("探索项目","Projects")}<Icon name="down"/></a>
        <button id="map-toggle" aria-expanded={map} aria-controls="studio" onClick={()=>switchView(!map)}>
          <Icon name="orbit"/>{map ? t("回到工作台","Workspace") : t("技术星图","Topic map")}
        </button>
      </div>
    </div>
    <div className="studio-shell">
      <div className={`stage ${map?"map":""} ${rest?"rest":""} ${happy?"happy":""}`} id="studio" ref={stage}
        data-over={hover?.id} onPointerMove={track} onPointerLeave={()=>{
          stage.current.style.removeProperty("--look-x");
          stage.current.style.removeProperty("--look-y");
          setHover(null)
        }} onKeyDown={e=>{if(e.key==="Escape" && map){switchView(false);document.getElementById("map-toggle").focus()}}}>
        <svg className="orbit" viewBox="0 0 600 400" aria-hidden="true">
          <path d="M59 142Q78 90 108 84M200 54Q308 9 452 53M538 95Q617 150 472 206M72 221Q99 255 147 260"/>
          <path className="pulse" d="M200 54Q308 9 452 53M538 95Q617 150 472 206"/>
          <circle cx="80" cy="108" r="4"/><circle cx="314" cy="32" r="4"/><circle cx="555" cy="141" r="4"/>
          <path className="stars" d="M232 32l5 -12 5 12 11 4 -11 4 -5 13 -5 -13 -11 -4Z M559 185l3 -9 4 9 8 3 -8 3 -4 10 -3 -10 -8 -3Z"/>
        </svg>
        <svg className="connections" viewBox="0 0 600 400" aria-hidden="true">
          {[
            ["terminal","learning","M120 80 Q-20 265 204 352"],
            ["database","book","M474 80 Q215 -9 102 260"],
            ["infra","robot","M498 260 Q490 359 372 348"]
          ].map(([from,to,path])=><path key={from} d={path} className={from===preview?.id || to===preview?.id ? "lit" : ""}/>)}
          {nodes.filter(n=>n.id!=="monitor").map(node=>{
            const [x,y]=node.map;
            return <path key={node.id} className={node===preview || preview?.id==="monitor" ? "lit":""}
              d={`M300 184 Q${x*6} 182 ${x*6} ${y*4}`}/>
          })}
        </svg>
        <div className="desk-body">
          <div className="computer" style={position("computer")}><Ink part="computer"/></div>
          <div className="plant" style={position("plant")}><Ink part="plant"/></div>
          <button className="sticker" disabled={map} style={position("carrot")} aria-label={t("胡萝卜彩蛋","Carrot surprise")} onClick={celebrate}><Ink part="carrot"/></button>
        </div>
        {nodes.map((node,i)=>{
          const selected = preview===node;
          const [x,y] = node.map;
          const label = t(...(map || !node.name ? node.topic : node.name));
          return <button key={node.id} type="button"
            className={`object ${node.id} ${selected?"chosen":""} ${i>3?"satellite":""}`}
            aria-label={label} aria-pressed={map ? active===node : undefined}
            disabled={!map && i>3} {...events(node)}
            style={{"--mx":x+"%","--my":y+"%"}}
            onClick={()=>{
              if(map) {
                setActive(node);
                setHover(null);
              } else if(location.hash===node.url) {
                document.querySelector(node.url).scrollIntoView();
                document.querySelector(node.url).focus({preventScroll:true});
              } else location.hash=node.url;
            }}>
            {parts[node.id] && <div className="cut"><Ink part={node.id}/></div>}
            {node.id==="monitor" && <Face expression={happy?"love":hover?.id}/>}
            <span className="caption">{label}{!map && <Icon name="external" size={12}/>}</span>
          </button>
        })}
        {map && <button className="reset-map" onClick={()=>switchView(true)} aria-label={t("星图复位","Reset map")}><Icon name="repeat" size={16}/></button>}
        <button className="rest-toggle" aria-label={t("暂停环境动画","Pause ambient motion")} title={rest?t("恢复动画","Resume motion"):t("暂停环境动画","Pause ambient motion")} aria-pressed={rest} onClick={()=>setRest(!rest)}>
          {rest ? <Icon name="play" size={15}/> : <span>Ⅱ</span>}
        </button>
      </div>
      {map && <div className="topic-focus" aria-live="polite">
        <div><strong>{active.project || (active.id==="monitor" ? t("工作流实验台","Workflow explorer") : t("Agentic RL · 长期兴趣","Agentic RL · Research interest"))}</strong>
        <a className="more" href={active.url}>{t("查看关联内容","Explore")} <Icon name="right" size={16}/></a></div>
        <p>{t(...active.text)}</p>
        {related && <button className="related" onClick={()=>setActive(related)}>
          <Icon name="branch" size={14}/>{t("关联方向","Related")} · {t(...related.topic)}
        </button>}
      </div>}
    </div>
  </div>
}
