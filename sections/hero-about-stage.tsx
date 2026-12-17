"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { observeAnimationLayout } from "@/lib/observe-animation-layout";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroSection } from "@/sections/hero-section";
import { AboutSection } from "@/sections/about-section";
import {
  invalidateHeroAboutLayoutCache,
  setHeroAboutPinRange,
  syncHeroAboutTransition,
} from "@/lib/hero-about-transition";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Coordinates the Hero -> About Me pin span via ScrollTrigger while allowing
 * RubiksMotionSystem to drive DOM + 3D cubelet motion from a single rAF loop.
 */
export function HeroAboutStage() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [isDesktopPinned, setIsDesktopPinned] = useState(false);

  // Notify Navbar scroll listener immediately after DOM #about sentinel swaps.
  useEffect(() => {
    invalidateHeroAboutLayoutCache();
    window.dispatchEvent(new Event("scroll"));
  }, [isDesktopPinned]);

  useLayoutEffect(() => {
    const wrapperEl = wrapperRef.current;
    const viewportEl = viewportRef.current;
    if (!wrapperEl || !viewportEl) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mm = gsap.matchMedia();

    const syncNow = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      invalidateHeroAboutLayoutCache();
      syncHeroAboutTransition(
        y,
        y,
        window.innerWidth,
        window.innerHeight,
        motionQuery.matches,
        true
      );
    };

    mm.add("(min-width: 768px) and (min-height: 440px)", () => {
      setIsDesktopPinned(true);

      const st = ScrollTrigger.create({
        id: "hero-about-transition",
        trigger: viewportEl,
        pin: true,
        start: "top top",
        end: () => `+=${Math.max(1150, Math.round(window.innerHeight * 2.4))}`,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          setHeroAboutPinRange({ start: self.start, end: self.end });
          syncNow();
        },
      });

      setHeroAboutPinRange({ start: st.start, end: st.end });
      syncNow();

      const raf = requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        window.dispatchEvent(new Event("scroll"));
      });

      return () => {
        cancelAnimationFrame(raf);
        st.kill();
        setHeroAboutPinRange(null);
        setIsDesktopPinned(false);
        invalidateHeroAboutLayoutCache();
      };
    });

    const stopObserving = observeAnimationLayout(
      Array.from(wrapperEl.querySelectorAll("#hero-cube-anchor, [data-about-card-slot], [data-about-bio]")),
      () => invalidateHeroAboutLayoutCache()
    );

    syncNow();

    return () => {
      stopObserving();
      mm.revert();
      setHeroAboutPinRange(null);
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div
        ref={viewportRef}
        className="hero-about-viewport"
      >
        <div
          id="hero-stage-layer"
          className="hero-about-layer"
          style={{ willChange: "opacity" }}
        >
          <HeroSection embedded />
        </div>

        <div
          id="about-stage-layer"
          className="hero-about-layer hero-about-layer--about"
          style={{ willChange: "opacity" }}
        >
          <AboutSection embedded includeSectionId={!isDesktopPinned} />
        </div>
      </div>

      {/* Pinned anchor aligned with Settle & Continue (Frame 6) for #about navigation & active pill */}
      {isDesktopPinned ? (
        <div
          id="about"
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-x-0 bottom-0"
          style={{ top: "calc(100% - 118svh)" }}
        />
      ) : null}
    </div>
  );
}
