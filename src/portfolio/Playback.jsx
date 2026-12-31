import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { useWorkflowPlayback } from "./useWorkflowPlayback";

export function Playback({ steps, t, approved, decide, name }) {
  const [index,setIndex] = useState(0);
  const [playing,play] = useState(false);
  const player = useRef(null);
  const rememberPause = useWorkflowPlayback(player, "steps", play);
  const cursor = Math.min(index,steps.length-1);
  const current = steps[cursor];
  const needsApproval = current.kind==="approval" && approved==null;
  const end = cursor===steps.length-1 && !needsApproval;
  function go(next) {
    rememberPause(true);
    play(false);
    setIndex(next);
  }
  useEffect(()=>{
    if(!playing || needsApproval || end) {
      play(false);
      return;
    }
    const pause = () => { if(document.hidden) play(false) };
    const timer = setTimeout(()=>setIndex(cursor+1),2100);
    document.addEventListener("visibilitychange",pause);
    return ()=>{
      clearTimeout(timer);
      document.removeEventListener("visibilitychange",pause);
    };
  },[cursor,playing,needsApproval,end]);
  function togglePlay() {
    rememberPause(playing);
    if(end) {
      setIndex(0);
      decide?.(null);
    }
    play(!playing);
  }
  return <div ref={player} className="player" role="group" aria-label={name}>
    <div className="transport">
      <button className="run" disabled={needsApproval} onClick={togglePlay}>
        <Icon name={playing?"pause":"play"} size={16}/>
        {playing?t("暂停","Pause"):end?t("重播","Replay"):cursor?t("继续","Resume"):t("播放","Play")}
      </button>
      <button disabled={!cursor} aria-label={t("上一步","Previous")} title={t("上一步","Previous")} onClick={()=>go(cursor-1)}><Icon name="back"/></button>
      <button disabled={end || needsApproval} aria-label={t("下一步","Next")} title={t("下一步","Next")} onClick={()=>go(cursor+1)}><Icon name="step"/></button>
      <button aria-label={t("重置","Reset")} title={t("重置","Reset")} onClick={()=>{go(0);decide?.(null)}}><Icon name="repeat" size={16}/></button>
      <span>{cursor+1} / {steps.length}</span>
    </div>
    <div className="sequence">
      {steps.map((step,i)=><button key={i} className={i<cursor?"done":""} data-kind={step.kind}
        aria-current={i===cursor?"step":undefined} onClick={()=>go(i)}>
        <b>{i<cursor ? step.kind==="failure"?"!":"✓":i+1}</b>{step.name}
      </button>)}
    </div>
    <div className="inspector" aria-live="polite" data-kind={current.kind}>
      <div className="run-status"><code>{current.tool}</code><span>{needsApproval?t("等待确认","Waiting"):end && current.kind==="failure"?t("已终止","Stopped"):end?t("完成","Done"):playing?t("回放中","Playing"):t("单步","Step")}</span></div>
      <div className="payload" key={cursor}>
        <div><small>{t("输入","Input")}</small>{current.input}</div>
        <Icon name="right" size={16}/>
        <div><small>{t("输出","Output")}</small>{current.output}</div>
      </div>
      <p>{current.why}</p>
      {current.kind==="approval" && <div className="decide">
        {[true,false].map(value=><button key={String(value)}
          onClick={()=>{decide(value);go(cursor+1)}}>{value?t("确认","Confirm"):t("取消","Cancel")}</button>)}
      </div>}
    </div>
  </div>
}
