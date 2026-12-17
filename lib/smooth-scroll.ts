import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

let activeRaf = 0;
let cancelListeners: (() => void) | null = null;

function stopActiveScroll() {
  if (activeRaf) {
    cancelAnimationFrame(activeRaf);
    activeRaf = 0;
  }
  if (cancelListeners) {
    cancelListeners();
    cancelListeners = null;
  }
}

/**
 * Deterministically scrolls the window to `targetY`, bypassing native
 * `scroll-behavior: smooth` stalls across pinned GSAP ScrollTrigger sections.
 */
export function scrollToPosition(targetY: number, durationMs = 760): void {
  if (typeof window === "undefined") return;
  stopActiveScroll();

  const clampedTarget = Math.max(0, Math.round(targetY));
  const startY = window.scrollY || document.documentElement.scrollTop || 0;
  const distance = clampedTarget - startY;

  if (Math.abs(distance) < 2) {
    window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
    return;
  }

  // Scale duration gently by distance (550ms..950ms) so long jumps stay snappy
  const totalDuration = Math.min(
    950,
    Math.max(480, Math.round(durationMs * (0.65 + Math.min(1.4, Math.abs(distance) / 8000) * 0.35)))
  );

  const onUserInterrupt = () => stopActiveScroll();
  const onKeyInterrupt = (e: KeyboardEvent) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Space", "Home", "End"].includes(e.code)) {
      stopActiveScroll();
    }
  };

  window.addEventListener("wheel", onUserInterrupt, { passive: true });
  window.addEventListener("touchstart", onUserInterrupt, { passive: true });
  window.addEventListener("keydown", onKeyInterrupt, { passive: true });

  cancelListeners = () => {
    window.removeEventListener("wheel", onUserInterrupt);
    window.removeEventListener("touchstart", onUserInterrupt);
    window.removeEventListener("keydown", onKeyInterrupt);
  };

  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / totalDuration);
    // Quintic ease-out for calm deceleration into pinned Hero / sections
    const eased = 1 - Math.pow(1 - t, 5);
    const nextY = startY + distance * eased;

    window.scrollTo({ top: nextY, behavior: "instant" as ScrollBehavior });

    if (t < 1) {
      activeRaf = requestAnimationFrame(step);
    } else {
      window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
      stopActiveScroll();
      requestAnimationFrame(() => {
        if (Math.abs((window.scrollY || 0) - clampedTarget) > 4) {
          window.scrollTo({ top: clampedTarget, behavior: "instant" as ScrollBehavior });
        }
        window.dispatchEvent(new Event("scroll"));
      });
    }
  };

  activeRaf = requestAnimationFrame(step);
}

export function scrollToTop(): void {
  scrollToPosition(0, 720);
}

export function scrollToSection(href: string): void {
  if (typeof window === "undefined") return;
  const cleanId = href.startsWith("#") ? href.slice(1) : href;
  if (!cleanId || cleanId === "hero") {
    scrollToTop();
    return;
  }

  if (cleanId === "about") {
    const heroAboutPin = ScrollTrigger.getById("hero-about-transition");
    if (heroAboutPin) {
      const settledAboutY =
        heroAboutPin.start + (heroAboutPin.end - heroAboutPin.start) * 0.9;
      scrollToPosition(settledAboutY, 720);
      return;
    }
  }

  const target = document.getElementById(cleanId);
  if (!target) return;
  const currentY = window.scrollY || document.documentElement.scrollTop || 0;
  const docTop = currentY + target.getBoundingClientRect().top;
  scrollToPosition(docTop, 760);
}
