import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import diagram from "./media/knowledge-architecture.svg?raw";
import "./knowledge-architecture.css";

function ArchitectureGraphic({ overview, preview = false }) {
  const host = useRef(null);
  useLayoutEffect(() => {
    // Keep the SVG's hover and keyboard rules live, with IDs and styles local
    // to each copy when the preview and the enlarged view are open together.
    const node = host.current;
    const root = node.shadowRoot ?? node.attachShadow({ mode: "open" });
    // Show every branch when the dialog opens under a stationary cursor.
    root.innerHTML = diagram + `
      <style>
        :host([data-overview="true"]) svg:not(:has(:focus-visible)) > g {
          opacity: 1 !important;
        }
      </style>`;
    if (preview) {
      // The surrounding project already supplies the title.
      root.getElementById("name").remove();
      root.querySelector("svg").setAttribute("viewBox", "0 84 1800 1016");
    }
  }, [preview]);
  return (
    <div
      className="architecture-graphic"
      lang="zh-CN"
      ref={host}
      data-overview={overview}
    />
  );
}

export function ArchitecturePreview({ t, onExpand }) {
  const label = t("放大查看系统架构图", "Enlarge architecture diagram");
  return (
    <figure
      className="architecture-preview"
      onClick={(event) => {
        if (event.target.closest("button") || window.getSelection()?.isCollapsed) {
          onExpand();
        }
      }}
    >
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="dialog"
      >
        <Icon name="expand" size={16} />
      </button>
      <ArchitectureGraphic preview />
    </figure>
  );
}

export function ArchitectureDialog({ t, dialogRef }) {
  const [originalSize, setOriginalSize] = useState(false);
  const [tracking, setTracking] = useState(false);
  const title = t("系统架构图", "Architecture");
  return (
    <dialog
      className="architecture-dialog"
      aria-label={"KnowledgeAgenticRAG · " + title}
      ref={dialogRef}
      onClose={() => {
        setOriginalSize(false);
        setTracking(false);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="modal-head">
        <button className="more" onClick={() => setOriginalSize(!originalSize)}>
          {originalSize
            ? t("适应窗口", "Fit to window")
            : t("原始尺寸", "Actual size")}
        </button>
        <button
          aria-label={t("关闭架构图", "Close diagram")}
          onClick={() => dialogRef.current.close()}
        >
          <Icon name="close" />
        </button>
      </div>
      <div
        className="architecture-viewport"
        data-original={originalSize}
        onPointerMove={tracking ? undefined : () => setTracking(true)}
      >
        <ArchitectureGraphic overview={!tracking} />
      </div>
    </dialog>
  );
}
