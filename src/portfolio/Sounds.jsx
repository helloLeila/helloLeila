import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import pops from "./media/pops.wav?inline";
import "./sounds.css";

const storageKey = "leila-sound";

const cues = {
  tap: { start: 0.11, length: 0.11, level: 0.22, rate: 1.22 },
  switch: { start: 0, length: 0.11, level: 0.32, rate: 0.88 },
  bot: { start: 0, length: 0.11, level: 0.36, rate: 1.25 },
};

// Decode the UI clip once, on the first interaction.
function createPlayer() {
  const context = new AudioContext();
  let bufferPromise;
  const active = new Set();

  function play(cue) {
    const { start, length, level, rate } = cues[cue];
    let source, gain;
    function finish() {
      active.delete(stop);
    }
    function stop() {
      if (source) {
        const now = context.currentTime;
        const volume = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.01);
        source.stop(now + 0.01);
      }
      finish();
    }
    active.add(stop);
    async function startSound() {
      if (context.state !== "running") await context.resume();
      if (!active.has(stop)) return;
      bufferPromise ??= fetch(pops)
        .then((r) => r.arrayBuffer())
        .then((data) => context.decodeAudioData(data));
      const buffer = await bufferPromise;
      if (!active.has(stop)) return;
      gain = context.createGain();
      const now = context.currentTime;
      const end = now + length / rate;
      gain.gain.setValueAtTime(level, now);
      gain.gain.setValueAtTime(level, end - 0.035);
      gain.gain.linearRampToValueAtTime(0, end);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.connect(gain).connect(context.destination);
      source.onended = finish;
      source.start(now, start, length);
    }
    startSound().catch(() => {
      bufferPromise = null;
      finish();
    });
  }
  function silence() {
    active.forEach((stop) => stop());
  }
  return {
    play,
    silence,
    dispose() {
      silence();
      context.close();
    },
  };
}

export function useSounds() {
  const player = useRef(null);
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(storageKey) !== "off";
    } catch {
      return true;
    }
  });
  function play(cue) {
    if (document.hidden) return;
    try {
      player.current ??= createPlayer();
      player.current.play(cue);
    } catch {
      /* Keep the controls usable without Web Audio. */
    }
  }

  function toggle() {
    if (enabled) player.current?.silence();
    else play("switch");
    setEnabled(!enabled);
    try {
      localStorage.setItem(storageKey, enabled ? "off" : "on");
    } catch {}
  }

  useEffect(() => {
    function hide() {
      if (document.hidden) player.current?.silence();
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      player.current?.dispose();
      player.current = null;
    };
  }, []);

  // Pointer previews, typing, scrolling and video controls stay silent.
  function feedback(event) {
    if (
      !enabled ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const el = event.target.closest("a, button");
    if (el?.matches(".bot")) play("bot");
    else if (el?.matches("#theme, #language, .reveal-projects")) play("switch");
    else if (
      el?.matches(
        "nav a, .case-link, .filters button, #choices button, .years button, .section-index button",
      )
    )
      play("tap");
  }
  return { enabled, toggle, feedback };
}

export function SoundSwitch({ t, sounds }) {
  const label = sounds.enabled ? t("关闭音效", "Mute sounds") : t("开启音效", "Enable sounds");
  return (
    <button
      type="button"
      id="sound"
      onClick={sounds.toggle}
      aria-label={t("音效", "Sound effects")}
      aria-pressed={sounds.enabled}
      title={label}
    >
      <Icon name={sounds.enabled ? "sound" : "mute"} size={20} />
    </button>
  );
}
