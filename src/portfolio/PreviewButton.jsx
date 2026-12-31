import { useEffect, useRef } from "react";

// Use real pointer movement so a scroll landing under a still mouse won't change the selection.
export function PreviewButton({ onPreview, onClick = onPreview, ...props }) {
  const timer = useRef(null);
  function cancel() {
    clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => cancel, []);
  return (
    <button
      {...props}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          timer.current ||
          e.currentTarget.getAttribute("aria-pressed") === "true"
        )
          return;
        const focused = document.activeElement;
        timer.current = setTimeout(() => {
          timer.current = null;
          if (focused === document.activeElement) onPreview();
        }, 75);
      }}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) onPreview();
      }}
      onClick={(e) => {
        cancel();
        onClick(e);
      }}
    />
  );
}
