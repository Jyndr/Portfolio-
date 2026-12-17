import { ScrollTrigger } from "gsap/ScrollTrigger";

let refreshFrame = 0;
const pendingLayouts = new Map<symbol, () => void>();

// Coalesce layout changes from fonts, zoom and responsive content. Observe
// untransformed dimensions so animation frames cannot trigger refresh loops.
export function observeAnimationLayout(elements: Element[], onLayout?: () => void) {
  const key = Symbol("animation-layout");
  let disposed = false;
  const sizes = new WeakMap<Element, string>();
  const schedule = () => {
    if (disposed) return;
    pendingLayouts.set(key, () => { if (!disposed) onLayout?.(); });
    if (refreshFrame) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0;
      const callbacks = Array.from(pendingLayouts.values());
      pendingLayouts.clear();
      callbacks.forEach((callback) => callback());
      ScrollTrigger.refresh();
    });
  };
  const observer = new ResizeObserver((entries) => {
    let changed = false;
    for (const entry of entries) {
      const size = `${entry.contentRect.width.toFixed(2)}:${entry.contentRect.height.toFixed(2)}`;
      if (sizes.get(entry.target) !== size) {
        sizes.set(entry.target, size);
        changed = true;
      }
    }
    if (changed) schedule();
  });
  elements.forEach((element) => observer.observe(element));
  window.addEventListener("resize", schedule, { passive: true });
  window.visualViewport?.addEventListener("resize", schedule, { passive: true });
  void document.fonts.ready.then(() => { if (!disposed) schedule(); });
  document.fonts.addEventListener("loadingdone", schedule);
  return () => {
    disposed = true;
    pendingLayouts.delete(key);
    if (!pendingLayouts.size) {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = 0;
    }
    observer.disconnect();
    window.removeEventListener("resize", schedule);
    window.visualViewport?.removeEventListener("resize", schedule);
    document.fonts.removeEventListener("loadingdone", schedule);
  };
}
