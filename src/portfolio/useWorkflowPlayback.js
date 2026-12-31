import { createContext, useContext, useEffect } from "react";

// The shared players also appear in other sections. Only the workflow board
// provides autoplay and remembers explicit pauses across choice changes.
export const WorkflowPlayback = createContext(null);

export function useWorkflowPlayback(ref, kind, setPlaying) {
  const { pauses, id, inline } = useContext(WorkflowPlayback) ?? {};
  const key = id + ":" + kind;

  useEffect(() => {
    if (!pauses && kind !== "video") return;
    const node = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let active = false;
    function sync() {
      const full = document.fullscreenElement;
      const inView =
        (full ? full.contains(node) : visible) &&
        !document.hidden &&
        !document.querySelector("dialog[open]");
      // A fullscreen change or opening a details element must not override
      // a reader who started playback explicitly with reduced motion enabled.
      if (!inView) setPlaying(false);
      else if (!active && pauses && !motion.matches && !pauses.current.has(key))
        setPlaying(true);
      active = inView;
    }
    function motionChanged() {
      if (motion.matches) setPlaying(false);
      else {
        active = false;
        sync();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    const dialogs = new MutationObserver(sync);
    dialogs.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
    });
    if (pauses) motion.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      motion.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("fullscreenchange", sync);
    };
  }, [ref, kind, key, pauses, inline, setPlaying]);

  return (paused) => {
    if (paused) pauses?.current.add(key);
    else pauses?.current.delete(key);
  };
}
