import { useEffect, useRef } from "react";

/**
 * CursorSpotlight — subtle warm studio glow + custom crisp Obsidian pointer on fine-pointer desktop devices.
 */
const CursorSpotlight = () => {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    if (!mq.matches) return;

    const style = document.createElement("style");
    style.innerHTML = `
      * { cursor: none !important; }
      input, textarea, [contenteditable="true"] { cursor: text !important; }
    `;
    document.head.appendChild(style);

    const spotlight = spotlightRef.current;
    const cursor = cursorRef.current;
    const svg = svgRef.current;
    if (!spotlight || !cursor || !svg) return;

    const move = (e: MouseEvent) => {
      const cx = e.clientX;
      const cy = e.clientY;
      spotlight.style.setProperty("--cx", `${cx}px`);
      spotlight.style.setProperty("--cy", `${cy}px`);
      spotlight.style.opacity = "1";
      cursor.style.transform = `translate(${cx - 4}px, ${cy - 4}px)`;
      cursor.style.opacity = "1";
    };

    const leave = () => {
      spotlight.style.opacity = "0";
      cursor.style.opacity = "0";
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const tagName = target.tagName?.toLowerCase() || "";

      if (tagName === "input" || tagName === "textarea" || target.isContentEditable) {
        cursor.style.display = "none";
        return;
      } else {
        cursor.style.display = "block";
      }

      const isInteractive =
        tagName === "a" ||
        tagName === "button" ||
        target.closest("a") ||
        target.closest("button") ||
        window.getComputedStyle(target).cursor === "pointer";

      svg.style.transform = isInteractive ? "scale(1.18)" : "scale(1)";
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mouseleave", leave);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", leave);
      style.remove();
    };
  }, []);

  return (
    <>
      <div
        ref={spotlightRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[9998] transition-opacity duration-500"
        style={{
          opacity: 0,
          background:
            "radial-gradient(520px circle at var(--cx, 50%) var(--cy, 50%), var(--p-accent-tint), transparent 60%)",
        }}
      />

      <div
        ref={cursorRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999]"
        style={{ opacity: 0, willChange: "transform" }}
      >
        <svg
          ref={svgRef}
          className="transition-transform duration-150 origin-top-left"
          width="26"
          height="26"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.16))" }}
        >
          <path
            d="M4 4L20 10.5L13 13.5L10 21L4 4Z"
            fill="#18181b"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
};

export default CursorSpotlight;
