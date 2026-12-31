import { useCallback, useEffect, useRef, useState } from "react";
import { useWorkflowPlayback } from "./useWorkflowPlayback";
import { Icon } from "./Icon";
import cityVideo from "../studies/city.mp4";
import editorVideo from "./media/wechat-sync.mp4";
import saladictAnki from "./media/saladict-anki.mp4";
import memo from "./media/B-1440-memo.jpg";

export function Zoom({ src, title, children }) {
  const modal = useRef(null);
  return (
    <>
      <button
        className="zoom"
        type="button"
        aria-label={title}
        onClick={() => modal.current.showModal()}
      >
        {children}
      </button>
      <dialog
        className="photo"
        ref={modal}
        aria-label={title}
        onClick={() => modal.current.close()}
      >
        <img loading="lazy" src={src} alt={title} />
        <button aria-label="Close / 关闭">
          <Icon name="close" />
        </button>
      </dialog>
    </>
  );
}
const pictures = {
  memo: [memo, "MemoHub 交接记录 · 覆盖表", "MemoHub · Test coverage"],
};
const recordings = {
  anki: [
    saladictAnki,
    [
      "沙拉查词收藏原句，Anki 同步复习",
      "Save a phrase in Saladict and review it in Anki",
    ],
  ],
  events: [
    cityVideo,
    [
      "城事 · 查找大湾区 AIGC 会议议程",
      "City events · Find an AIGC conference agenda",
    ],
  ],
  wechat: [
    editorVideo,
    [
      "编辑器操作实录 · 片尾为草稿同步截图",
      "Editor demo · Draft sync screenshots at the end",
    ],
  ],
};
export function WorkflowMedia({ id, t, chapters }) {
  const item = recordings[id];
  if (item)
    return (
      <Recording
        key={id}
        src={item[0]}
        title={t(...item[1])}
        t={t}
        loop
        chapters={chapters}
        showCaption={id !== "events" && !chapters}
      />
    );
  if (!pictures[id]) return null;
  const [src, zh, en] = pictures[id];
  return (
    <Zoom src={src} title={t(zh, en)}>
      <img src={src} width="1440" height="900" loading="lazy" alt="" />
      <span>{t(zh, en)} ↗</span>
    </Zoom>
  );
}
function clock(sec) {
  return (
    Math.floor(sec / 60) + ":" + String(Math.floor(sec % 60)).padStart(2, "0")
  );
}
export function Recording({ src, title, t, showCaption = true, loop = false, chapters }) {
  const ref = useRef();
  const [failed, setFailed] = useState(false);
  const [playing, play] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [full, setFull] = useState(false);
  const toggleLabel =
    (playing ? t("暂停", "Pause ") : t("播放", "Play ")) + title;
  const setPlaying = useCallback((start) => {
    const v = ref.current;
    if (!start) return v.pause();
    v.play().catch((err) => {
      if (err.name !== "AbortError" && err.name !== "NotAllowedError") v.controls = true;
    });
  }, []);
  const rememberPause = useWorkflowPlayback(ref, "video", setPlaying);
  function toggle() {
    const start = ref.current.paused;
    rememberPause(!start);
    setPlaying(start);
  }
  function playChapter(start) {
    ref.current.currentTime = start;
    setTime(start);
    rememberPause(false);
    setPlaying(true);
  }
  async function expand() {
    const v = ref.current;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await v.parentElement.requestFullscreen();
    } catch {
      if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
      else v.controls = true;
    }
  }
  useEffect(() => {
    const player = ref.current;
    function update() {
      setFull(document.fullscreenElement === player.parentElement);
    }
    document.addEventListener("fullscreenchange", update);
    return () => {
      player.pause();
      document.removeEventListener("fullscreenchange", update);
    };
  }, []);
  return (
    <figure className="recording">
      <div className="movie">
        <video
          ref={ref}
          src={src}
          muted
          loop={loop}
          playsInline
          preload="metadata"
          aria-label={title}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onError={() => setFailed(true)}
          onPause={() => play(false)}
          onClick={toggle}
          onPlay={() => {
            play(true);
            document.querySelectorAll("video").forEach((v) => {
              if (v !== ref.current) v.pause();
            });
          }}
        />
        {!failed && (
          <div className="movie-tools">
            <button
              onClick={toggle}
              aria-label={toggleLabel}
              title={toggleLabel}
            >
              <Icon name={playing ? "pause" : "play"} />
            </button>
            <input
              type="range"
              min="0"
              max={duration}
              step="0.01"
              value={time}
              aria-label={title + t("进度", " position")}
              onChange={(e) => {
                const sec = Number(e.target.value);
                ref.current.currentTime = sec;
                setTime(sec);
              }}
            />
            <span>
              {clock(time)} / {clock(duration)}
            </span>
            <button
              onClick={expand}
              aria-label={
                full
                  ? t("退出全屏", "Exit full screen")
                  : t("全屏查看", "Full screen ") + title
              }
            >
              <Icon name={full ? "close" : "expand"} />
            </button>
          </div>
        )}
      </div>
      {chapters && !failed && (
        <div className="movie-chapters" role="group" aria-label={t("录屏章节", "Video chapters")}>
          {chapters.map(({ start, label }, index) => {
            const active = time >= start && time < (chapters[index + 1]?.start ?? Infinity);
            return (
              <button
                key={start}
                type="button"
                aria-current={active || undefined}
                onClick={() => playChapter(start)}
              >
                <span>{clock(Math.round(start))}</span>
                {t(...label)}
              </button>
            );
          })}
        </div>
      )}
      {(failed || showCaption) && (
        <figcaption>
          {failed
            ? t(
                showCaption ? "视频暂时无法播放，可查看下方项目资料。" : "视频暂时无法播放，可查看项目资料。",
                "Video unavailable. See the project links.",
              )
            : title}
        </figcaption>
      )}
    </figure>
  );
}
