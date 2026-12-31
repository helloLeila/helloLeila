import { useLayoutEffect, useRef, useState } from "react";
import { scrollIntro } from "../studies/visual";
import { sections } from "./routes.mjs";

// The homepage has a weather preview where the Daily picks page would be.
export function pageForSection(id) {
  return id === "weather" ? "daily" : id;
}

// Use the section's reading line. In the gap between two cards, switch
// at the midpoint so the navigation never flashes blue between projects.
function projectAt(cards, line) {
  const bounds = cards.map((card) => card.getBoundingClientRect());
  if (!bounds.length || line < bounds[0].top || line >= bounds.at(-1).bottom)
    return null;
  const index = bounds.findIndex(
    (box, i) => !bounds[i + 1] || line < (box.bottom + bounds[i + 1].top) / 2,
  );
  return cards[index].id;
}

export function useReadingPosition(sectionIds, page) {
  const progress = useRef(null);
  const [position, setPosition] = useState({
    active: null,
    compact: false,
    project: null,
  });

  useLayoutEffect(() => {
    const bar = progress.current;
    const header = bar.closest("header");
    const root = document.documentElement;
    const parts = sectionIds.map((id) => document.getElementById(id));
    const cards =
      page === "top" || page === "projects"
        ? Array.from(
            document.querySelectorAll(
              "#projects > article:is(#knowledge, #moonforge, #flowdesk)",
            ),
          )
        : [];
    const row = header.querySelector(".bar");
    const slot = page === "top" ? document.querySelector(".intro-slot") : null;
    const intro = slot && scrollIntro(header, slot);
    let frame, lastId, lastCompact, lastProject;
    let lastScrollY = window.scrollY;
    let hideTimer;

    function measure() {
      frame = null;
      // Leave room on both sides of the labels, including longer English names.
      const gutter = (root.clientWidth - row.offsetWidth) / 2;
      const compact = gutter < 100 || root.clientHeight < 400;
      const range = root.scrollHeight - root.clientHeight;
      const y = Math.max(0, window.scrollY);
      const end = range > 0 && y >= range - 1;
      const fraction = range <= 0 ? 0 : end ? 1 : y / range;
      const line = header.offsetHeight + Math.min(220, root.clientHeight * 0.24);
      const current = end
        ? parts.at(-1)
        : parts.findLast((part) => part.getBoundingClientRect().top <= line);
      const active = y > 0 && current ? current.id : null;
      let project = null;
      if (cards.length && (active === "projects" || page === "projects")) {
        // On a tall standalone page the last card may not reach the line.
        project = end ? cards.at(-1).id : projectAt(cards, line);
      }

      intro?.update(y);
      bar.hidden = range <= 0;
      bar.style.transform = "scaleX(" + fraction + ")";
      bar.setAttribute("aria-valuenow", Math.round(fraction * 100));
      if (
        lastId !== active ||
        lastCompact !== compact ||
        lastProject !== project
      ) {
        lastId = active;
        lastCompact = compact;
        lastProject = project;
        setPosition({ active, compact, project });
      }
    }
    function schedule() {
      if (frame == null) frame = requestAnimationFrame(measure);
    }
    function hideProgress() {
      bar.removeAttribute("data-scrolling");
    }
    function onScroll() {
      const y = window.scrollY;
      if (y === lastScrollY) return;
      lastScrollY = y;
      schedule();
      clearTimeout(hideTimer);
      if (y <= 0) return hideProgress();
      bar.toggleAttribute("data-scrolling", true);
      hideTimer = setTimeout(hideProgress, 600);
    }

    measure();
    const sizes = new ResizeObserver(schedule);
    sizes.observe(document.getElementById("top"));
    sizes.observe(row);
    if (intro) {
      sizes.observe(slot);
      intro.motion.addEventListener("change", schedule);
    }
    for (const part of parts) sizes.observe(part);
    for (const card of cards) sizes.observe(card);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hideTimer);
      hideProgress();
      sizes.disconnect();
      intro?.motion.removeEventListener("change", schedule);
      intro?.reset();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
    };
  }, [sectionIds, page]);

  return { progress, ...position };
}

function jump(id) {
  const heading = document.getElementById(id).querySelector(".section-title");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

export function SectionIndex({ sectionIds, active, t }) {
  return (
    <div
      className="section-index"
      role="navigation"
      aria-label={t("首页目录", "On this page")}
    >
      {sectionIds.map((id) => {
        const [, zh, en] = sections.find(([key]) => key === pageForSection(id));
        return (
          <button
            key={id}
            type="button"
            aria-controls={id}
            aria-current={id === active ? "location" : undefined}
            onClick={() => jump(id)}
          >
            {t(zh, en)}
          </button>
        );
      })}
    </div>
  );
}
