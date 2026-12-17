"use client";

import { useEffect, useRef } from "react";

export function TerminalText({ items }: { items: readonly string[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    const textEl = textRef.current;
    if (!el || !textEl || !items.length) return;

    let index = 0;
    let charCount = 0;
    let timer = 0;
    let isVisible = true;

    const schedule = () => {
      if (!isVisible) return;
      const target = items[index % items.length];
      const done = charCount >= target.length;

      timer = window.setTimeout(() => {
        if (done) {
          charCount = 0;
          index = (index + 1) % items.length;
          textEl.textContent = "";
        } else {
          charCount += 1;
          textEl.textContent = target.slice(0, charCount);
        }
        schedule();
      }, done ? 1500 : 50);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        if (nextVisible === isVisible) return;
        isVisible = nextVisible;
        window.clearTimeout(timer);
        if (isVisible) schedule();
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    schedule();

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      className="flex items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 font-mono text-sm sm:text-base text-foreground shadow-sm backdrop-blur-sm"
      style={{ contain: "layout style" }}
      aria-label="Engineering focus area"
    >
      <span className="font-bold text-accent">&gt;</span>
      <span ref={textRef} className="font-medium text-foreground min-h-[1.25em]" />
      <span className="h-5 w-2 animate-pulse bg-accent" aria-hidden="true" />
    </div>
  );
}
