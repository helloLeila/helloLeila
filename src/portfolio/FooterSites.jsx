import { useEffect, useRef, useState } from "react";
import { city, editor, workLinks } from "./content";
import { Icon } from "./Icon";
import { HeadingText } from "./SectionTitle";
import "./footer-sites.css";

// Preserve the original reading pace as the list grows.
const loopMs = workLinks.length * 3200;

function useSiteScroll() {
  const strip = useRef(null);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const stopped = paused || hovered || focused;

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (stopped) return;
    const element = strip.current;
    const row = element.firstElementChild;
    let frame, start, offset, width;
    function advance(now) {
      if (start == null) start = now;
      // Keep the fractional offset. A native scroll area also supports touch and Tab.
      offset = (offset + (width * Math.min(now - start, 64)) / loopMs) % width;
      start = now;
      element.scrollLeft = offset;
      frame = requestAnimationFrame(advance);
    }
    function sync() {
      cancelAnimationFrame(frame);
      width = row.getBoundingClientRect().width;
      if (!visible || !width || document.hidden) return;
      start = null;
      offset = element.scrollLeft;
      frame = requestAnimationFrame(advance);
    }
    let visible = false;
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(sync);
    viewport.observe(element);
    size.observe(row);
    document.addEventListener("visibilitychange", sync);
    return () => {
      viewport.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [stopped]);

  return {
    paused,
    toggle: () => setPaused((value) => !value),
    bindings: {
      ref: strip,
      onPointerEnter: (e) => setHovered(e.pointerType === "mouse"),
      onPointerLeave: () => setHovered(false),
      onFocus: (event) => {
        setFocused(true);
        if (event.target.matches(":focus-visible")) {
          event.target.scrollIntoView({
            inline: "nearest",
            block: "nearest",
            behavior: "instant",
          });
        }
      },
      onBlur: () => setFocused(false),
      onTouchStart: () => setPaused(true),
    },
  };
}

export default function FooterSites({ t }) {
  const { paused, toggle, bindings } = useSiteScroll();
  const label = paused
    ? t("继续滚动常用网站", "Resume scrolling sites")
    : t("暂停滚动常用网站", "Pause scrolling sites");
  return (
    <div className="footer-sites" role="region" aria-labelledby="sites-heading">
      <div className="sites-heading">
        <h2 id="sites-heading">
          <svg
            width="23"
            height="23"
            viewBox="0 0 32 32"
            fill="none"
            stroke="#172146"
            strokeWidth="1.9"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <g transform="rotate(12 16 16)">
              <path fill="#88bdff" d="M9 3H26V28H9Q5 28 5 24V7Q5 3 9 3Z" />
              <path fill="#fff" d="M9 22H26V28H9C4 28 4 22 9 22Z" />
              <path fill="#ffbf59" d="M13 3H20V15L16.5 12L13 15Z" />
            </g>
          </svg>
          <HeadingText t={t} zh="常用网站" en="Favorite Sites" />
        </h2>
        <span className="footer-motto">
          {t("保持专注，保持好奇。", "Stay focused. Stay curious.")}
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-label={label}
          title={label}
          aria-controls="site-strip"
        >
          <Icon name={paused ? "play" : "pause"} size={16} />
        </button>
        <div className="sites-tools">
          <a href={editor} target="_blank" rel="noreferrer">
            {t("公众号编辑器", "WeChat Editor")}
            <Icon name="external" size={14} />
          </a>
          <a href={city} target="_blank" rel="noreferrer">
            {t("城事 · 活动搜寻", "CityActivi")}
            <Icon name="external" size={14} />
          </a>
        </div>
      </div>
      <div className="sites-band">
        <div id="site-strip" {...bindings}>
          {[false, true].map((copy) => (
            <div
              className="site-row"
              key={String(copy)}
              aria-hidden={copy || undefined}
            >
              {workLinks.map(({ label, labelEn, type, href }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={copy ? -1 : undefined}
                >
                  <small aria-hidden="true">{type}</small>
                  {t(label, labelEn)}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
