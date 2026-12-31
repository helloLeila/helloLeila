import { useLayoutEffect, useRef, useState } from "react";

// Follow the same 200 × 120 outline as the Codex mark. Measure the actual
// row and heading so wrapping, translations and the stacked layout line up.
function measure(flow, source, target) {
  const origin = flow.getBoundingClientRect();
  const box = (node) => {
    const r = node.getBoundingClientRect();
    return {
      x: r.left - origin.left,
      y: r.top - origin.top,
      w: r.width,
      h: r.height,
    };
  };
  const row = box(source.closest(".watch-sources > div > *"));
  const left = box(flow.querySelector(".watch-sources"));
  const hub = box(flow.querySelector(".watch-schedule svg"));
  const right = box(flow.querySelector(".watch-issues"));
  const out = box(target);
  const at = (x, y) =>
    hub.x + (hub.w * x) / 200 + " " + (hub.y + (hub.h * y) / 120);
  const start = left.x + left.w;
  const y = row.y + row.h / 2;
  const end = out.y + out.h / 2;
  const x = out.x + out.w / 2;
  const stacked = left.y + left.h < right.y;
  const d = stacked
    ? `M${at(100, 0)} V${hub.y + (hub.h * 16) / 120} L${at(165, 16)}
       Q${at(175, 16)} ${at(175, 26)} L${at(175, 63)}
       C${at(175, 86)} ${at(120, 80)} ${at(113, 101)} L${at(100, 101)}
       C${at(100, 132)} ${x} ${right.y - 32} ${x} ${right.y + 8}`
    : `M${start} ${y} C${start + 17} ${y} ${at(5, 60)} ${at(25, 60)}
       L${at(25, 26)} Q${at(25, 16)} ${at(35, 16)} L${at(165, 16)}
       Q${at(175, 16)} ${at(175, 26)} L${at(175, 60)}
       C${at(195, 60)} ${right.x - 17} ${end} ${right.x} ${end}`;
  return { d, line: `M${row.x} ${row.y + row.h + 1}h${row.w}` };
}

export function BriefRoute({ id, feed }) {
  const svg = useRef(null);
  const [route, setRoute] = useState(null);
  useLayoutEffect(() => {
    const flow = svg.current.parentElement;
    const source = flow.querySelector(`[data-source="${id}"]`);
    const target = flow.querySelector(`[data-feed="${feed}"] strong`);
    const resize = () => setRoute(measure(flow, source, target));
    resize();
    const observer = new ResizeObserver(resize);
    [flow, source, target].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [id, feed]);

  return (
    <svg
      ref={svg}
      className="watch-route"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      {route && (
        <>
          <path
            d={route.line}
            className="watch-meter"
            pathLength="100"
            strokeWidth="2.5"
          />
          <path d={route.d} strokeWidth="1.4" opacity=".46" />
          <path
            d={route.d}
            className="watch-tail"
            pathLength="100"
            strokeWidth="2.6"
          />
          <g className="watch-dot">
            <path d={route.d} pathLength="100" strokeWidth="17" opacity=".15" />
            <path d={route.d} pathLength="100" strokeWidth="8" />
          </g>
        </>
      )}
    </svg>
  );
}
