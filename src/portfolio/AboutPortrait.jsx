import { useEffect, useRef } from "react";
import still from "./media/about-anime.svg";

const colors = [
  "#314eac",
  "#385dc8",
  "#4d64d7",
  "#6362d7",
  "#7e64d9",
  "#8b70da",
  "#5480dc",
  "#399bdb",
  "#1aafc5",
  "#10b6af",
];
const arcWidth = 840;
const arcHeight = 420;

// A single underdamped point carries the cursor's momentum through a change of
// direction. Every dash looks at this same point, even during a fast sweep.
function follow(focus, target, dt) {
  // Exact solution of a damped spring. dt is in milliseconds.
  const t = dt / 1000;
  const decay = Math.exp(-15 * t);
  const cos = Math.cos(17 * t);
  const sin = Math.sin(17 * t);
  let moving = false;
  for (const axis of ["x", "y"]) {
    const offset = focus[axis] - target[axis];
    const speed = focus.velocity[axis];
    if (Math.abs(offset) < 0.1 && Math.abs(speed) < 1) {
      focus[axis] = target[axis];
      focus.velocity[axis] = 0;
      continue;
    }
    const a = (speed + 15 * offset) / 17;
    const position = offset * cos + a * sin;
    focus[axis] = target[axis] + decay * position;
    focus.velocity[axis] = decay * (17 * (a * cos - offset * sin) - 15 * position);
    moving = true;
  }
  return moving;
}

function createArcs(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => false;
  const strokes = [];
  for (const [row, color] of colors.entries()) {
    const radius = 550 - row * 16;
    const step = 42 / radius;
    for (let angle = -Math.PI / 2; angle < Math.PI / 2; angle += step) {
      const x = 445 + radius * Math.sin(angle);
      const y = 607 - radius * Math.cos(angle);
      if (x < 0 || x > arcWidth || y > arcHeight) continue;
      strokes.push({ x, y, angle, color });
    }
  }
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.lineCap = "round";
  ctx.lineWidth = 10;
  let focus;
  let influence = 0;

  return (point, dt, progress = 1) => {
    if (point && !focus) {
      focus = { ...point, velocity: { x: 0, y: 0 } };
    }
    const moving = point && follow(focus, point, dt);
    const target = point ? 1 : 0;
    influence = dt ? target + (influence - target) * Math.exp(-dt / 85) : target;
    if (Math.abs(target - influence) < 0.002) influence = target;
    if (!influence) focus = null;

    ctx.clearRect(0, 0, arcWidth, arcHeight);
    for (const { x, y, angle, color } of strokes) {
      const reveal = Math.min(1, (progress * (arcWidth + 80) - x) / 80);
      if (reveal <= 0) continue;
      let direction = angle;
      if (focus) {
        const turn = Math.atan2(focus.y - y, focus.x - x) - angle;
        // The endpoints are interchangeable. Take the short way back to rest.
        direction += (turn - Math.PI * Math.round(turn / Math.PI)) * influence;
      }
      const u = 13 * reveal * Math.cos(direction);
      const v = 13 * reveal * Math.sin(direction);
      ctx.globalAlpha = reveal;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - u, y - v);
      ctx.lineTo(x + u, y + v);
      ctx.stroke();
    }
    return moving || influence !== target;
  };
}

// Respond most quickly near the face.
function gaze(distance, origin, viewport, width) {
  const reach = distance < 0 ? origin : viewport - origin;
  const near = Math.tanh((3 * distance) / width);
  const far = Math.max(-1, Math.min(1, distance / Math.max(1, reach)));
  return 0.46 * near + 0.54 * far;
}

function track(root) {
  const canvas = root.querySelector(".portrait-model");
  const artwork = root.querySelector("img");
  const arcs = root.querySelector(".portrait-arcs");
  const drawArcs = createArcs(arcs);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let progress = 0;
  let model, loading, disposed, visible, frame, pointer, touchTimer;
  let lastTime = 0,
    x = 0,
    y = 0;
  let blinkStart = 0,
    blinkTimer;
  const active = () => visible && !reduced.matches && !document.hidden && !disposed;

  function schedule() {
    if (active() && !frame) frame = requestAnimationFrame(update);
  }
  function update(time) {
    frame = null;
    if (!active()) return;
    const dt = Math.min(36, Math.max(1, time - lastTime));
    lastTime = time;
    const rect = artwork.getBoundingClientRect();
    const band = arcs.getBoundingClientRect();
    if (!rect.width || !band.width) return;
    // Start following just before the pointer reaches the visible rainbow.
    const reach = band.width * 0.23;
    const point = pointer &&
      pointer.x >= band.left - reach &&
      pointer.x <= band.right + reach &&
      pointer.y >= band.top - reach &&
      pointer.y <= band.bottom + reach * 0.25 && {
        x: ((pointer.x - band.left) * arcWidth) / band.width,
        y: ((pointer.y - band.top) * arcHeight) / band.height,
      };
    // Only the rainbow anticipates the pointer outside the illustration.
    const looking = pointer &&
      pointer.x >= band.left && pointer.x < band.right &&
      pointer.y >= band.top && pointer.y < band.bottom;
    const faceX = rect.left + rect.width * (model?.eyeX ?? 0.5);
    const faceY = rect.top + rect.height * (model?.eyeY ?? 0.2);
    const targetX = looking ? gaze(pointer.x - faceX, faceX, innerWidth, rect.width) : 0;
    const targetY = looking ? gaze(pointer.y - faceY, faceY, innerHeight, rect.height) : 0;
    const ease = 1 - Math.exp(-dt / (looking ? 90 : 45));
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    const elapsed = time - blinkStart;
    const blinking = blinkStart && elapsed < 180;
    const blink = blinking ? Math.sin((Math.PI * elapsed) / 180) : 0;
    progress = Math.min(1, progress + dt / 850);
    const turning = drawArcs(point, dt, progress);
    if (model) {
      model.draw(x, y, blink);
      canvas.hidden = false;
      if (!blinkTimer) {
        blinkTimer = setTimeout(
          () => {
            blinkTimer = null;
            blinkStart = performance.now();
            schedule();
          },
          3800 + Math.random() * 2400,
        );
      }
    }
    if (
      progress < 1 ||
      turning ||
      blinking ||
      Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001
    )
      schedule();
  }
  function move(event) {
    if (!active()) return;
    pointer = { x: event.clientX, y: event.clientY };
    clearTimeout(touchTimer);
    if (event.pointerType === "touch") touchTimer = setTimeout(reset, 1200);
    schedule();
  }
  function reset() {
    pointer = null;
    schedule();
  }
  function sync() {
    if (!active()) {
      cancelAnimationFrame(frame);
      frame = null;
      clearTimeout(blinkTimer);
      blinkTimer = null;
      clearTimeout(touchTimer);
      pointer = null;
      blinkStart = 0;
      x = 0;
      y = 0;
      canvas.hidden = true;
      if (reduced.matches || progress > 0) {
        progress = 1;
        drawArcs(null, 0);
      }
      return;
    }
    schedule();
    if (!loading) {
      loading = Promise.all([import("./girl.js"), artwork.decode()])
        .then(([{ createGirl }]) => {
          if (disposed) return;
          model = createGirl(canvas, artwork);
          schedule();
        })
        .catch(() => {
          // Leave the original illustration in place if animation is unavailable.
          canvas.hidden = true;
        });
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(root);
  const events = new AbortController();
  const opts = { passive: true, signal: events.signal };
  window.addEventListener("pointermove", move, opts);
  window.addEventListener("pointerdown", move, opts);
  window.addEventListener("blur", reset, opts);
  document.documentElement.addEventListener(
    "pointerleave",
    (event) => {
      // A tap fires pointerleave on release. Keep its pose until the timer expires.
      if (event.pointerType !== "touch") reset();
    },
    opts,
  );
  window.addEventListener(
    "scroll",
    () => {
      if (pointer) schedule();
    },
    opts,
  );
  window.addEventListener("resize", schedule, opts);
  document.addEventListener("visibilitychange", sync, opts);
  reduced.addEventListener("change", sync, opts);
  canvas.addEventListener(
    "contextlost",
    () => {
      canvas.hidden = true;
    },
    opts,
  );
  canvas.addEventListener("contextrestored", schedule, opts);
  return () => {
    disposed = true;
    observer.disconnect();
    events.abort();
    sync();
  };
}

export default function AboutPortrait() {
  const ref = useRef(null);
  useEffect(() => track(ref.current), []);
  return (
    <div className="about-portrait" ref={ref} aria-hidden="true">
      <svg className="portrait-sky" viewBox="0 0 840 420" preserveAspectRatio="none">
        <path
          fill="var(--cloud-far)"
          d="M0 183Q99 108 183 186Q257 172 318 219C370 125 488 90 582 156Q692 23 840 95V420H0Z"
        />
        <path
          fill="var(--cloud-near)"
          d="M0 223Q88 174 169 273Q250 213 311 275Q366 149 484 216Q582 91 695 202Q762 136 840 158V420H0Z"
        />
      </svg>
      <canvas className="portrait-arcs" width={arcWidth * 2} height={arcHeight * 2} />
      <svg className="portrait-hills" viewBox="0 0 840 420" preserveAspectRatio="none">
        <path
          fill="var(--paper)"
          d="M0 245Q117 287 187 370C219 406 222 400 263 380Q459 288 665 364C720 386 721 352 745 291Q778 212 840 176V420H0Z"
        />
      </svg>
      <svg className="portrait-shadow" viewBox="0 0 840 420" preserveAspectRatio="none">
        <ellipse cx="445" cy="385" rx="96" ry="6" fill="var(--ink)" opacity=".07" />
      </svg>
      <canvas className="portrait-model" hidden width="840" height="840" />
      <img src={still} alt="" width="840" height="840" />
    </div>
  );
}
