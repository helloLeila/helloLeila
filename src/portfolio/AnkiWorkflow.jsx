import { useRef, useState } from "react";
import { account } from "./content";
import { Link } from "./Projects";
import { Icon } from "./Icon";
import { WorkflowMedia } from "./Media";
import studyFront from "./media/anki-front.png";
import studyBack from "./media/anki-back.png";
import "./anki-workflow.css";

const phrase = "autonomously and continuously";
const translation =
  "当今的人工智能系统采用人类设计的固定架构，无法自主且持续地自我改进。";
const before =
  "Today's AI systems have human-designed, fixed architectures and cannot";
const after = "improve themselves.";

function ReviewCard({ t }) {
  const preview = useRef(null);
  const [flipped, flip] = useState(false);
  const title = t("Anki 复习卡", "Anki review card");
  const front = t("正面 · 回忆词组的含义", "Front, recall the phrase");
  const back = t(
    "背面 · 对照原句、译文和出处",
    "Back, compare the sentence, translation and source",
  );
  const action = flipped
    ? t("翻回正面", "Show front")
    : t("翻到背面", "Show back");
  return (
    <>
      <button
        type="button"
        className="ws-card"
        aria-label={t(
          "查看 Anki 复习卡正反面",
          "View both sides of the Anki card",
        )}
        aria-haspopup="dialog"
        onClick={() => {
          flip(false);
          preview.current.showModal();
        }}
      >
        <img src={studyBack} width="1792" height="1008" alt="" />
        <span>
          <strong>
            {title}
            <Icon name="expand" size={14} />
          </strong>
          <span className="ws-grade">
            {t(
              "按回忆难度评分，Anki 据此安排下次复习。",
              "Rate recall to schedule the next review.",
            )}
          </span>
        </span>
      </button>
      <dialog
        className="ws-viewer"
        ref={preview}
        aria-label={title}
        onClick={(e) => {
          if (e.target === preview.current) preview.current.close();
        }}
      >
        <div className="ws-viewer-body">
          <div className="ws-viewer-bar">
            <strong>{title}</strong>
            <button
              type="button"
              aria-label={t("关闭", "Close")}
              onClick={() => preview.current.close()}
            >
              <Icon name="close" size={19} />
            </button>
          </div>
          <button
            type="button"
            className="ws-viewer-image"
            aria-describedby="anki-card-text"
            onClick={() => flip(!flipped)}
            aria-label={action}
          >
            <img
              src={flipped ? studyBack : studyFront}
              width="1792"
              height="1008"
              alt=""
            />
          </button>
          <div className="ws-viewer-bar">
            <span aria-live="polite">
              {flipped ? back : front}
              <span id="anki-card-text" hidden>
                {flipped
                  ? [before, phrase, after, translation].join(" ")
                  : phrase}
              </span>
            </span>
            <button
              type="button"
              className="ws-turn"
              onClick={() => flip(!flipped)}
            >
              <Icon name="repeat" size={15} />
              {action}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
export function AnkiWorkflow({ flow, t }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="word-study">
      <div className="ws-heading">
        <h3>{t(...flow.headline)}</h3>
        <Link href={account + flow.repo}>
          <Icon name="github" size={16} />
          GitHub
        </Link>
      </div>
      <p className="ws-copy">
        {t(
          <>
            我将日常英文文献阅读与 Anki 间隔复习串联起来。阅读时通过沙拉查词采集
            <strong>生词及上下文</strong>
            ，复习时结合原句理解词义，必要时回溯文献出处。针对跨工具同步遗漏的问题，
            <strong>我开发了 Anki 插件</strong>，直接解析 Chrome IndexedDB
            中的生词记录，基于收藏时间与词条归一化结果进行增量比对，完成
            <strong>批量制卡与回读核验</strong>。
          </>,
          <>
            I save <strong>unfamiliar phrases and their context</strong> in
            Saladict as I read. During spaced review in Anki, I revisit the
            sentence and, if needed, return to the paper.{" "}
            <strong>I built an Anki add-on</strong> to recover missed entries
            from Chrome’s IndexedDB. It compares timestamps and normalized
            terms, adds missing notes in batches and{" "}
            <strong>reads them back</strong> to verify the saved fields.
          </>,
        )}
      </p>
      <div className="ws-body">
        <div className="ws-clip">
          <WorkflowMedia id={flow.id} t={t} chapters={flow.chapters} />
        </div>
        <div className="ws-example">
          <div className="ws-subhead">
            <h4>{t("原句复习", "In context")}</h4>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="anki-sentence"
              onClick={() => setOpen(!open)}
            >
              <Icon name={open ? "repeat" : "layers"} size={15} />
              {open ? t("再试一次", "Try again") : t("查看答案", "Reveal")}
            </button>
          </div>
          <div id="anki-sentence" className="ws-sentence" lang="en">
            {before}{" "}
            {open ? (
              <mark>{phrase}</mark>
            ) : (
              <button
                type="button"
                className="ws-blank"
                onClick={() => setOpen(true)}
                aria-label={t("揭晓词组", "Reveal the phrase")}
              >
                •••&nbsp; &nbsp;•••&nbsp; &nbsp;•••
              </button>
            )}{" "}
            {after}
          </div>
          <p
            className="ws-meaning"
            lang={open ? "zh-CN" : undefined}
            aria-live="polite"
          >
            {open
              ? translation
              : t(
                  "原文中哪三个词表示「自主且持续地」？",
                  "Recall the three-word phrase for “自主且持续地”.",
                )}
          </p>
          <ReviewCard t={t} />
        </div>
      </div>
    </div>
  );
}
