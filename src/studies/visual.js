export function animate(canvas, variant, selected) {
  const drawFlow = variant === "B" ? createFlow() : null;
  const context = canvas?.getContext("2d");
  let width,
    height,
    x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    scroll = 0,
    stage = 0;
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const tau = Math.PI * 2;
  const random = () => Math.random();
  const specks = Array.from({ length: 1100 }, () => [
    random(),
    random(),
    random(),
  ]);
  function resize() {
    if (!canvas) return;
    const ratio = Math.min(devicePixelRatio, 1.6);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
  }
  resize();
  addEventListener("resize", resize);
  function move(e) {
    targetX = (2 * e.clientX) / innerWidth - 1;
    targetY = (2 * e.clientY) / innerHeight - 1;
  }
  addEventListener("pointermove", move);
  addEventListener("pointerdown", move);
  function field(t) {
    const c = context;
    c.clearRect(0, 0, width, height);
    c.save();
    c.translate(width * 0.715, height * 0.48);
    const scale = Math.min(width / 1250, height / 750) * (1 + scroll * 0.7);
    c.scale(scale, scale);
    c.translate(x * 32 - scroll * 130, y * 28);
    c.rotate(-0.48 + scroll * 0.67 + x * 0.15);
    c.globalCompositeOperation = "lighter";
    for (const [u, v, z] of specks) {
      c.fillStyle = "rgba(149,194,255," + z * 0.68 + ")";
      c.fillRect(
        (u - 0.5) * 1680 + x * z * 68,
        (v - 0.5) * 1260 + y * z * 70,
        z * 2,
        z * 2,
      );
    }
    for (let j = 0; j < 240; j++) {
      const phase = (j / 240) * tau;
      const layer = j % 3;
      const hot = layer === selected();
      c.strokeStyle = ["#5898ff", "#82f4ff", "#9d78ff"][layer];
      c.fillStyle = hot ? "#ddecff" : c.strokeStyle;
      c.globalAlpha = hot ? 0.34 : 0.14;
      c.lineWidth = hot ? 0.85 : 0.55;
      const shift = ((j * 37.31 + t * (40 + layer * 13)) % 1120) - 560;
      c.beginPath();
      for (let a = -620; a <= 660; a += 6) {
        const angle =
          a * 0.0056 + t * 0.34 + stage * 0.83 + phase * 0.17 + x * 0.54;
        const radius =
          (160 +
            64 * Math.sin(a * 0.008 + t * 0.5 + y) +
            26 * Math.sin(phase * 7 + a * 0.006)) *
          (1 + 0.16 * Math.cos(phase * 4));
        const depth = Math.sin(phase + angle) * radius;
        const perspective = 850 / (850 - depth);
        const wave =
          Math.cos(phase + angle) *
            radius *
            Math.cos(angle * 0.89 + layer * 0.65) +
          105 * Math.sin(a * 0.008 + t * 0.28 + layer * 0.55) +
          y * 80 * Math.cos(a * 0.01);
        const px = a * perspective,
          py = wave * perspective;
        c.lineTo(px, py);
        if (Math.abs(a - shift) < 3 || (j * 73 + a * 23) % 199 === 0) {
          c.globalAlpha = 0.94;
          const size = perspective * (j % 9 === 0 ? 3 : 1.5);
          c.fillRect(px, py, size, size);
          c.globalAlpha = hot ? 0.34 : 0.14;
        }
      }
      c.stroke();
    }
    c.restore();
  }
  function frame(ms) {
    const reduce = motionPreference.matches;
    const t = reduce ? 0 : ms * 0.001;
    x += (targetX - x) * 0.09;
    y += (targetY - y) * 0.09;
    scroll += (Math.min(1, Math.max(0, scrollY / innerHeight)) - scroll) * 0.12;
    stage += (selected() - stage) * 0.06;
    root.style.setProperty("--progress", scroll);
    root.style.setProperty(
      "--read",
      Math.min(
        1,
        Math.max(0, scrollY / Math.max(1, root.scrollHeight - innerHeight)),
      ),
    );
    if (
      scrollY < innerHeight * 2 ||
      (drawFlow &&
        document.querySelector(".window").getBoundingClientRect().bottom > 0)
    ) {
      root.style.setProperty("--x", x);
      root.style.setProperty("--y", y);
      if (context) field(t);
      drawFlow?.(t, x, y, scroll, stage, reduce);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function ribbon(ctx, point, count, opacity, t, segments = 72) {
  for (let i = 0; i < count; i++) {
    const strand = i / (count - 1) - 0.5;
    const color = i % 4 === 0 ? "#04adef" : "#2c5aff";
    ctx.strokeStyle = color;
    ctx.lineWidth = i % 7 === 0 ? 1.6 : 0.85;
    ctx.globalAlpha = opacity * (i % 7 === 0 ? 0.94 : 0.48);
    ctx.beginPath();
    for (let j = 0; j <= segments; j++) {
      const [px, py] = point(j / segments, strand);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    if (i % 5 === 0) {
      const [px, py] = point((t * 0.24 + i * 0.137) % 1, strand);
      ctx.fillStyle = color;
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The aperture and the light trails follow the robot's actual screen position.
function drawPassage(canvas, robot, progress, opening) {
  const w = canvas.width,
    h = canvas.height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  const box = robot.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  if (opening && progress < 0.72) {
    const reveal = Math.max(0, (progress - 0.34) / 0.38);
    const size = reveal * reveal * Math.hypot(w, h) * 1.65;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.24 + reveal * 0.32);
    ctx.fillStyle = "#08153e";
    ctx.beginPath();
    ctx.rect(-w - h, -w - h, 2 * (w + h), 2 * (w + h));
    ctx.roundRect(-size, -size * 0.61, size * 2, size * 1.22, size * 0.57);
    ctx.fill("evenodd");
    ctx.restore();
  }
  const power = Math.sin(Math.PI * progress);
  const intensity = power * Math.min(1, Math.max(0, (0.81 - progress) * 4));
  for (const side of [-1, 1]) {
    const length = side === -1 ? -cx : w - cx;
    const color = ctx.createLinearGradient(cx, cy, cx + length, cy);
    color.addColorStop(0, "#81faff");
    color.addColorStop(0.33, "#428dff");
    color.addColorStop(1, "#2456ff00");
    const line = (u, strand) => {
      const phase = 7 * u - progress * 10 + side * 1.3;
      const spread = 0.45 * Math.sin(phase * 0.8) + 0.1;
      const bend = 0.18 * Math.sin(phase) + strand * spread;
      return [
        cx + u * length,
        cy +
          Math.min(h, w * 0.84) *
            Math.sqrt(u) *
            power *
            (bend + (opening ? 0 : 0.28 * u)),
      ];
    };
    ctx.save();
    ctx.globalAlpha = intensity * 0.44;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) ctx.lineTo(...line(i / 64, -0.39));
    for (let i = 64; i >= 0; i--) ctx.lineTo(...line(i / 64, 0.39));
    ctx.fillStyle = color;
    ctx.fill();
    ribbon(
      ctx,
      line,
      w < 640 ? 12 : 28,
      intensity * (opening ? 0.95 : 0.7),
      progress * 3,
      w < 640 ? 36 : 72,
    );
    ctx.restore();
  }
}

function passage(robot, motion, opening = false) {
  const canvas = document.createElement("canvas");
  canvas.className = "passage";
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  let frame;
  function draw() {
    const progress = motion.effect.getComputedTiming().progress;
    drawPassage(canvas, robot, progress ?? 0, opening);
    frame = requestAnimationFrame(draw);
  }
  draw();
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}

function onInterrupt(clear, events) {
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const width = innerWidth;
  for (const type of ["pointerdown", "keydown", "pagehide", ...events])
    window.addEventListener(type, clear, options);
  window.addEventListener(
    "resize",
    () => {
      if (innerWidth !== width) clear();
    },
    options,
  );
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    clear,
    options,
  );
  return controller;
}

export function enterHome(selectors) {
  if (
    location.hash ||
    scrollY ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const bot = document.querySelector(".welcome .bot");
  const rect = bot.getBoundingClientRect();
  const face = document.querySelector(".miniBot").cloneNode(true);
  face.classList.add("closeup");
  document.body.append(face);
  const dx = rect.left + rect.width / 2 - innerWidth / 2;
  const dy = rect.top + rect.height / 2 - innerHeight / 2;
  const size = face.offsetWidth;
  const near = Math.min(innerWidth * 1.16, innerHeight * 1.7) / size;
  const mid = Math.min(innerWidth * 0.37, innerHeight * 0.33) / size;
  const end = bot.offsetWidth / size;
  const duration = 1180;
  const camera = face.animate(
    [
      {
        transform: `rotate(-9deg) scale(${near})`,
        easing: "cubic-bezier(.72,0,.2,1)",
      },
      {
        transform: `rotate(13deg) scale(${mid})`,
        offset: 0.4,
        easing: "cubic-bezier(.52,0,.14,1)",
      },
      {
        transform: `translate(${dx}px,${dy}px) rotate(9deg) scale(${end})`,
        offset: 0.9,
      },
      { transform: `translate(${dx}px,${dy}px) rotate(9deg) scale(${end})` },
    ],
    { duration, fill: "both" },
  );
  const removePassage = passage(face, camera, true);
  const animations = [camera];
  for (const eye of face.children) {
    animations.push(
      eye.animate([{ scale: "1 .1" }, { scale: "1 1" }], {
        duration: 195,
        fill: "both",
      }),
    );
  }
  const reveal = selectors ?? [
    ".welcome h1",
    ".welcome p",
    ".projectIndex",
    "#work .description",
    "#work .surface",
  ];
  reveal.forEach((selector, i) => {
    const element = document.querySelector(selector);
    animations.push(
      element.animate(
        [
          {
            opacity: 0,
            transform: "translateY(40px) scale(.97)",
            clipPath: "inset(100% -4% -15% -4%)",
          },
          { opacity: 1, transform: "none", clipPath: "inset(-15%)" },
        ],
        {
          duration: 450,
          delay: 510 + i * 43,
          fill: "both",
          easing: "cubic-bezier(.16,.8,.21,1)",
        },
      ),
    );
  });
  bot.style.opacity = "0";
  const controller = onInterrupt(clear, ["scroll", "hashchange"]);
  function clear() {
    controller.abort();
    for (const motion of animations) motion.cancel();
    removePassage();
    face.remove();
    bot.style.removeProperty("opacity");
  }
  camera.onfinish = clear;
  return clear;
}

// Both the page transition and the scroll gesture end on the brand icon.
function flightFrames(robot, dock, scroll = 0, clearance = 0) {
  const start = robot.getBoundingClientRect();
  const end = dock.getBoundingClientRect();
  const dx = start.left + start.width / 2 - end.left - end.width / 2;
  const dy = start.top + scroll + start.height / 2 - end.top - end.height / 2;
  const scale = robot.offsetWidth / end.width;
  const angle = new DOMMatrix(getComputedStyle(robot).transform);
  const pose = (x, y, size, turn) => ({
    transform: `translate(${x}px,${y}px) rotate(${turn}rad) scale(${size})`,
  });
  // When scrolling slowly, stay below the navigation until just above the mark.
  const arc = (fraction) => Math.max(dy * fraction, clearance);
  return [
    pose(dx, dy, scale, Math.atan2(angle.b, angle.a)),
    { ...pose(dx * 0.76, arc(0.54), scale * 0.9, -0.27), offset: 0.27 },
    { ...pose(dx * 0.28, arc(0.18), 1 + (scale - 1) * 0.44, -0.13), offset: 0.71 },
    ...(clearance ? [{ ...pose(0, clearance * 0.83, 1.13, 0.06), offset: 0.9 }] : []),
    pose(0, 0, 1, 0),
  ];
}

// Seek the same flight in either direction. Only keep animations while the
// welcome is partway off screen, so the brand can take over at either end.
export function scrollIntro(header, slot) {
  const hero = slot.querySelector(".welcome");
  const robot = hero.querySelector(".bot");
  const dock = header.querySelector(".miniBot");
  const carrot = header.querySelector(".brand > svg");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tracks = [];
  let width, height;

  function reset() {
    for (const track of tracks) track.cancel();
    tracks.length = 0;
    slot.removeAttribute("data-folding");
    header.removeAttribute("data-robot");
  }
  function track(element, frames) {
    const animation = element.animate(frames, { duration: height, fill: "both" });
    animation.pause();
    tracks.push(animation);
  }
  function update(y) {
    const h = slot.offsetHeight;
    const folding = y > 0 && y < h && !motion.matches;
    if (tracks.length && (!folding || width !== slot.offsetWidth || height !== h))
      reset();
    if (!folding) {
      header.toggleAttribute("data-robot", h > 0 && y >= h);
      return;
    }
    if (!tracks.length) {
      width = slot.offsetWidth;
      height = h;
      slot.setAttribute("data-folding", "");
      header.setAttribute("data-robot", "");
      const end = dock.getBoundingClientRect();
      const x = end.left + end.width / 2;
      const top = end.top + end.height / 2 - header.offsetHeight;
      const origin = `${x}px ${top}px`;
      track(dock, flightFrames(robot, dock, y, end.height - top));
      track(carrot, [
        { opacity: 1 },
        { opacity: 1, offset: 0.72 },
        { opacity: 0, offset: 0.94 },
        { opacity: 0 },
      ]);
      // Cancel the slot's natural upward travel while scaling toward the logo.
      track(hero, [
        { transform: "translateY(0) scale(1)", transformOrigin: origin, opacity: 1 },
        { opacity: 0.75, offset: 0.34 },
        { opacity: 0, offset: 0.74 },
        { transform: "translateY(100%) scale(0)", transformOrigin: origin, opacity: 0 },
      ]);
      track(hero.querySelector("p"), [{ opacity: 1 }, { opacity: 0, offset: 0.42 }, { opacity: 0 }]);
    }
    for (const animation of tracks) animation.currentTime = y;
  }
  return { update, reset, motion };
}

// Measure before routePage swaps the sections. Finish the flight in the new layout.
let cancelFlight;
export function transitionIntro(previous, page, hash, targets = "#flow,footer") {
  cancelFlight?.();
  const entering = page === "flow";
  if (
    !previous ||
    (!entering && previous !== "flow") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  const hero = document.querySelector(".welcome");
  const robot = hero.querySelector(".bot");
  const dock = document.querySelector(".miniBot");
  const fromTop = scrollY < 12;
  const expand = !entering && (!hash || page === "daily");
  const fly = entering ? fromTop : expand;
  const height = hero.offsetHeight;
  return () => {
    const motions = [];
    let flight;
    function play(element, frames, duration, delay = 0) {
      const animation = element.animate(frames, {
        duration,
        delay,
        fill: "both",
        easing: "cubic-bezier(.35,0,.16,1)",
        direction: entering ? "normal" : "reverse",
      });
      motions.push(animation);
      return animation;
    }
    if (entering) {
      const distance = fromTop ? height : 40;
      for (const target of document.querySelectorAll(targets))
        play(
          target,
          [
            { transform: "translateY(" + distance + "px)", opacity: 0 },
            { opacity: 1, offset: 0.48 },
            { transform: "none", opacity: 1 },
          ],
          fromTop ? 580 : 340,
        );
    }
    if (fly) {
      document.body.classList.add("docking");
      hero.inert = true;
      const end = dock.getBoundingClientRect();
      flight = play(dock, flightFrames(robot, dock), 620);
      const origin =
        end.left +
        end.width / 2 +
        "px " +
        (end.top + end.height / 2 - hero.getBoundingClientRect().top) +
        "px";
      hero.style.transformOrigin = origin;
      play(
        hero,
        [
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(.78)", opacity: 0.65, offset: 0.34 },
          { transform: "scale(.12)", opacity: 0 },
        ],
        445,
        entering ? 0 : 140,
      );
    } else if (entering) {
      play(
        dock,
        [
          {
            transform: "translate(22px,10px) rotate(20deg) scale(.5)",
            opacity: 0,
          },
          { transform: "none", opacity: 1 },
        ],
        360,
      );
    } else return;
    const removePassage = flight ? passage(dock, flight) : null;
    const clear = () => {
      controller.abort();
      removePassage?.();
      for (const motion of motions) motion.cancel();
      document.body.classList.remove("docking");
      hero.style.removeProperty("transform-origin");
      hero.inert = false;
      cancelFlight = undefined;
    };
    const controller = onInterrupt(clear, ["wheel", "touchmove"]);
    cancelFlight = clear;
    const finalMotion = flight ?? motions.at(-1);
    finalMotion.onfinish = () => {
      if (cancelFlight === clear) clear();
    };
  };
}

export function createFlow(canvas) {
  const hero = canvas ?? document.createElement("canvas");
  if (!canvas) document.querySelector(".welcome").prepend(hero);
  let active = 1;
  function prepare(canvas) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const ratio = Math.min(2, devicePixelRatio);
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  return (t, x, y, scroll, project, reduce) => {
    if (!hero.offsetWidth) return;
    const { ctx, w, h } = prepare(hero);
    const nodes =
      document.body.dataset.page !== "home"
        ? null
        : document.querySelector(".nodes");
    const target = Number(nodes?.dataset.active ?? 0);
    active += (target - active) * (reduce ? 1 : 0.1);
    const phase = t * 0.64 + project * 1.75 + active * 0.45 + scroll * 3;
    for (const side of [-1, 1]) {
      ribbon(
        ctx,
        (u, strand) => {
          const edge = side === 1 ? 1 - u : u;
          const angle = phase + edge * 4.6 + side * 1.8 + x * 1.6;
          const displacement =
            0.16 * Math.sin(angle) +
            strand * (0.26 * Math.cos(angle * 1.45) + 0.12);
          const base = 0.49 + side * 0.06 + y * 0.18 + scroll * 0.14;
          return [
            w * (side === 1 ? 1 - edge * 0.36 : edge * 0.36),
            h * (base + displacement),
          ];
        },
        26,
        0.76,
        t,
      );
    }
    if (!nodes) return;
    const graph = prepare(nodes.querySelector("canvas"));
    const buttons = [...nodes.querySelectorAll("button")];
    const centers = buttons.map(
      (button) => button.offsetLeft + button.offsetWidth / 2,
    );
    const mid =
      buttons[0].offsetTop +
      buttons[0].querySelector("strong").offsetHeight / 2;
    for (let j = 0; j < centers.length - 1; j++) {
      const amount = Math.max(0, Math.min(1, active - j));
      const length = centers[j + 1] - centers[j];
      ribbon(
        graph.ctx,
        (u, strand) => {
          const bend = Math.sin(u * Math.PI);
          const twist = Math.sin(phase + j * 2 + u * 3 + x * 2);
          const offset =
            bend * (strand * (0.06 + 0.04 * twist) + 0.025 * twist + y * 0.03);
          return [
            centers[j] + length * u,
            mid + Math.min(length, 180) * offset,
          ];
        },
        4,
        0.36 + 0.64 * amount,
        t * 1.6 - j * 0.3,
      );
    }
  };
}
