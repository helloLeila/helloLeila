import { useState } from "react";
import { ticketStart, ticketActions, ticketHistory, ticketStep } from "./featured";
import desk from "./media/flowdesk.png";
import { Zoom } from "./Media";
import { Icon } from "./Icon";

function ticketEntry(stage, action, t) {
  if (action === "submit")
    return t("丁补齐材料，重新提交申请", "D added the missing information and resubmitted");
  if (action === "withdraw") return t("丁撤回申请", "D withdrew the request");
  if (action === "forward")
    return t("甲将本单的需求初审转给戊", "A reassigned the initial review to E");
  if (stage === 4) {
    return action === "back"
      ? t("乙退回申请，请丁补充预算归属", "B asked D to specify the budget owner")
      : t("乙通过预算复核", "B approved the budget");
  }
  if (stage === 5) {
    return action === "back"
      ? t("丙退回申请，请丁确认交付日期", "C asked D to confirm the delivery date")
      : t("丙确认采购，工单办结", "C confirmed the purchase and closed the ticket");
  }
  const owner = stage === 3 ? t("戊", "E") : t("甲", "A");
  return action === "back"
    ? t(`${owner}退回申请，请丁补充预算清单`, `${owner} asked D for an itemized budget`)
    : t(`${owner}通过需求初审`, `${owner} approved the request at the first step`);
}

function purchaseReview(state, history, t) {
  const { stage, version, log } = state;
  const reassigned = log.includes("forward");
  const first = reassigned ? t("戊", "E") : t("甲", "A");
  const afterReturn = log.at(-1) === "submit";
  if (stage === 0) {
    return version === 1
      ? [
          t("要换初审人，改模板还是转发工单？", "Does a new template reassign an open ticket?"),
          t(
            "丁只填了采购总额，甲还要核对每种设备的数量和单价。先退回给丁补明细，再发布 v2 把初审人换成戊，看看丁重提后谁会收到待办。",
            "D gave only a total. A needs quantities and unit prices. Return the request to D, then publish v2 with E as the new reviewer. Who gets the resubmission?",
          ),
        ]
      : [
          t(
            "新单由戊初审，甲手上的单子怎么办？",
            "New requests go to E. What happens to A’s open ticket?",
          ),
          t(
            "甲仍能办理这张申请。提交时，系统把 v1 的三个节点、处理人和时限一起复制到了工单里。即使甲现在退回补件，重提时也会用这份记录。",
            "A can still act. The ticket saved all three v1 steps, assignees and time limits when D filed it. Even a return and resubmission will use that copy.",
          ),
        ];
  }
  if (stage === 1) {
    const entry = history.at(-1);
    const reason = ticketEntry(entry.stage, entry.action, t);
    if (entry.stage === 4)
      return [
        reason,
        t(
          `丁注明这笔费用由哪个部门承担后，工单会先回到${first}手里。等${first}重新通过初审，乙才会再次收到预算复核任务。`,
          `Once D names the department paying for the order, ${first} must review again before the request returns to B.`,
        ),
      ];
    if (entry.stage === 5)
      return [
        reason,
        t(
          `即使只补了交付日期，丁重新提交后，${first}和乙也要重新审核。上轮的审批意见仍保留在流转记录里。`,
          `Even if D adds only a delivery date, ${first} and B must review again. Their earlier decisions stay in the history.`,
        ),
      ];
    return [
      reason,
      version === 1 && !reassigned
        ? t(
            "这张单已从甲的待办移到丁的待办。趁丁整理材料，发布 v2 将初审人换成戊，再让丁补齐清单并重新提交。",
            "The ticket moved from A’s inbox to D’s. Publish v2 to put E in charge of new requests, then resubmit as D.",
          )
        : t(
            `现在只有申请人丁能修改申请并重提。工单保留着发起时的三个节点，重提会从第一步开始，仍交给${first}初审。`,
            `Only D can amend and resubmit. The ticket keeps all three original steps. Review restarts at the first one, with ${first}.`,
          ),
    ];
  }
  if (stage === 2) {
    return [
      t("丁补齐材料后，工单回到了甲的待办", "D resubmitted and the ticket returned to A"),
      version === 2
        ? t(
            "v2 只改变新申请的初审人。丁发起申请时，系统已把 v1 的处理人和时限记在工单里。要让戊接手，甲还得转发这张单的初审任务。",
            "New requests go to E under v2. D’s request still follows v1. To have E review this ticket, A must reassign the current step.",
          )
        : t(
            "系统从工单保存的第一步重新开始。甲可以直接核对补充材料，也可以把这次初审转给戊。试着转发，看看后两步的处理人会不会变。",
            "Review restarts at the first saved step. A can review the new material or hand this step to E. Reassign it and check who owns the next two steps.",
          ),
    ];
  }
  if (stage === 3) {
    return afterReturn
      ? [
          t("重提后仍由戊初审", "The request came back to E"),
          t(
            "上次转发时，系统已把这张单的初审人从甲改成了戊。丁重新提交会让流程回到第一步，也会保留这次转发的结果。",
            "The handoff changed this ticket’s first reviewer from A to E. D’s resubmission restarts review at the first step and keeps that change.",
          ),
        ]
      : [
          t("戊接手初审，甲还能点通过吗？", "Can A still approve after handing off to E?"),
          t(
            "甲仍能查看这张单。即使刷新到最新版本，甲再提交审批也会收到 403，因为现在只有戊能办理。戊通过后，预算仍交给乙复核。",
            "A can still read the ticket. Even after refreshing, A would get 403 on approval because only E can act. Once E approves, B still checks the budget.",
          ),
        ];
  }
  if (stage === 4) {
    return [
      t("初审点了两次通过，会跳过预算复核吗？", "Could a second click skip B’s budget review?"),
      t(
        `${first}在一个窗口通过初审，乙收到待办。另一个窗口再提交时，服务端发现工作区版本已过期，返回 409 和最新状态。预算仍要由乙复核。`,
        `${first} approved in one window. A second submission from a stale window gets 409 and the latest state. B still needs to check the budget owner and can return the request to D.`,
      ),
    ];
  }
  if (stage === 5) {
    return [
      t("预算已核对，丙还要确认交付时间", "C checks delivery after budget approval"),
      t(
        "丙有 24 小时核对采购清单和交付日期，计时从乙通过预算复核时开始。如果此时退回，丁补件后，初审和预算复核都要重走。",
        "C has 24 hours from B’s approval to verify the items and delivery date. If C returns the request, D’s resubmission must pass both earlier reviews again.",
      ),
    ];
  }
  return stage === 6
    ? [
        t("丙已确认采购，工单办结", "C confirmed the purchase and closed the ticket"),
        t(
          `本轮由${first}初审、乙复核预算、丙确认采购。三个节点都已通过，工单从待办中移除。丁仍能在「我发起的」里查看每次办理的记录。`,
          `${first} reviewed the request, B checked the budget and C confirmed the purchase. The ticket leaves the inbox. D can still see each decision under My requests.`,
        ),
      ]
    : [
        t("丁已撤回采购申请", "D withdrew the purchase request"),
        t(
          "这张单的办理到此结束，退回意见仍可查。丁如果还要采购，需要按当前发布的模板重新发起一张工单。",
          "This ticket is closed, and its return notes remain available. If D still needs the equipment, a new request must use the currently published template.",
        ),
      ];
}

export function Ticket({ t }) {
  const [state, set] = useState(ticketStart);
  const [expanded, setExpanded] = useState(false);
  const history = ticketHistory(state.log);
  const [headline, explanation] = purchaseReview(state, history, t);
  const steps = [
    [t("需求初审", "Initial review"), state.log.includes("forward") ? t("戊", "E") : t("甲", "A"), 8],
    [t("预算复核", "Budget review"), t("乙", "B"), 12],
    [t("采购确认", "Confirm order"), t("丙", "C"), 24],
  ];
  const current = [0, -1, 0, 0, 1, 2, 3, -1][state.stage];
  const labels = {
    back: t("退回补件", "Return"),
    submit: t("补齐并重提", "Resubmit"),
    forward: t("转发给戊", "Reassign to E"),
    approve: t("审批通过", "Approve"),
    withdraw: t("撤回申请", "Withdraw"),
    reset: t("再试一次", "Try again"),
  };
  const finished = state.stage >= 6;
  const actions = finished ? ["reset"] : Object.keys(ticketActions(state));
  function act(action) {
    set((prev) => ticketStep(prev, action));
    if (action === "reset") setExpanded(false);
  }
  return (
    <div className="ticket">
      <Zoom src={desk} title={t("放大工作台截图", "Enlarge dashboard")}>
        <img
          src={desk}
          width={1440}
          height={939}
          alt={t("FlowDesk 工作台，使用示例数据", "FlowDesk dashboard with demo data")}
          loading="lazy"
        />
      </Zoom>
      <div>
        <div className="lab-title">
          <span>{t("工单巡检 · 模拟数据", "Ticket · Simulation")}</span>
          <button className="more" onClick={() => act("reset")}>
            <Icon name="repeat" size={15} />
            {t("重置", "Reset")}
          </button>
        </div>
        <h4>
          {t("办公设备批量采购申请", "Office equipment purchase")} <small>WO-1042</small>
        </h4>
        <div className="revision">
          <span>{t("本单模板", "Ticket")} v1</span> ·{" "}
          <span>
            {t("当前模板", "Template")} v{state.version}
          </span>
          {state.version === 2 ? (
            <span>{t("（新单由戊初审）", "(E reviews new requests)")}</span>
          ) : (
            !finished && (
              <button onClick={() => act("publish")}>{t("发布模板 v2", "Publish v2")}</button>
            )
          )}
        </div>
        <ol
          className="ticket-route"
          aria-label={t("审批节点、处理人和办理时限", "Review steps, owners and time limits")}
        >
          {steps.map(([name, owner, hours], i) => (
            <li key={name} aria-current={current === i ? "step" : undefined}>
              <strong>
                {current > i && "✓ "}
                {name}
              </strong>
              <span>{t(`${owner} · 限${hours}小时`, `${owner} · ${hours}h limit`)}</span>
            </li>
          ))}
        </ol>
        <div aria-live="polite" aria-atomic="true">
          <strong>{headline}</strong>
          <p>{explanation}</p>
        </div>
        <div className="ticket-actions">
          {actions.map((action) => (
            <button key={action} className="primary" onClick={() => act(action)}>
              {labels[action]}
            </button>
          ))}
          <button
            className="more ticket-log-toggle"
            aria-expanded={expanded}
            aria-controls="ticket-log"
            onClick={() => setExpanded(!expanded)}
          >
            {t("流转记录", "History")} ({state.log.length + 1})
            <Icon name="arrow" size={14} />
          </button>
        </div>
        <ol id="ticket-log" hidden={!expanded}>
          <li>{t("丁提交申请，交给甲初审", "D submitted the request to A for review")}</li>
          {expanded &&
            history.map(({ stage, action }, i) => <li key={i}>{ticketEntry(stage, action, t)}</li>)}
        </ol>
      </div>
    </div>
  );
}
