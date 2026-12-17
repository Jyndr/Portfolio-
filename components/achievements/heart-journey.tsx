"use client";

import { useLayoutEffect, useRef } from "react";
import { observeAnimationLayout } from "@/lib/observe-animation-layout";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink } from "lucide-react";
import {
  HEART_MILESTONES,
  HEART_VIEWBOX,
  LEFT_HEART_PATH,
  RIGHT_HEART_PATH,
  type HeartMilestone,
} from "./heart-journey-data";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (e1Diff(edge0, edge1)));
  return t * t * (3 - 2 * t);
}

function e1Diff(a: number, b: number): number {
  return Math.abs(b - a) < 1e-6 ? 1e-6 : b - a;
}

const PATH_KEYFRAMES: Array<[number, number]> = [
  [0.0, 0.0],
  [0.08, 0.0],
  [0.18, 0.16],
  [0.245, 0.24],
  [0.305, 0.3],
  [0.37, 0.38],
  [0.425, 0.43],
  [0.49, 0.48],
  [0.545, 0.55],
  [0.61, 0.62],
  [0.665, 0.69],
  [0.745, 0.78],
  [0.82, 0.88],
  [0.855, 1.0],
  [1.0, 1.0],
];

function getPathProgress(p: number): number {
  if (p <= PATH_KEYFRAMES[0][0]) return PATH_KEYFRAMES[0][1];
  for (let i = 1; i < PATH_KEYFRAMES.length; i++) {
    const [x0, y0] = PATH_KEYFRAMES[i - 1];
    const [x1, y1] = PATH_KEYFRAMES[i];
    if (p <= x1) {
      const local = (p - x0) / Math.max(1e-5, x1 - x0);
      return lerp(y0, y1, local);
    }
  }
  return 1;
}

function getCardVisibility(
  p: number,
  [inStart, holdStart, holdEnd, outEnd]: HeartMilestone["window"]
): number {
  if (p <= inStart || p >= outEnd) return 0;
  if (p < holdStart) return smoothstep(inStart, holdStart, p);
  if (p <= holdEnd) return 1;
  return 1 - smoothstep(holdEnd, outEnd, p);
}

/** Stroke-aware offset classes prevent reveal labels from crossing heart curves on any screen size. */
const MILESTONE_LABEL_POSITION_CLASS: Record<string, string> = {
  hackcrux:
    "-translate-x-1/2 -translate-y-1/2 text-center sm:translate-x-[14px] sm:text-left",
  knight:
    "translate-x-[12px] -translate-y-1/2 text-left sm:-translate-x-[calc(100%+14px)] sm:-translate-y-[55%] sm:text-right",
  pupil:
    "-translate-x-[calc(100%+12px)] -translate-y-1/2 text-right sm:translate-x-[14px] sm:-translate-y-[45%] sm:text-left",
  problems:
    "translate-x-[12px] -translate-y-1/2 text-left sm:-translate-x-[calc(100%+14px)] sm:-translate-y-[25%] sm:text-right",
  icpc:
    "-translate-x-[4px] translate-y-[14px] text-left sm:translate-x-[12px] sm:-translate-y-[2px] sm:text-left",
};

export function HeartJourney() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const leftPathRef = useRef<SVGPathElement>(null);
  const rightPathRef = useRef<SVGPathElement>(null);
  const leftDotRef = useRef<SVGCircleElement>(null);
  const rightDotRef = useRef<SVGCircleElement>(null);
  const pulseRingRef = useRef<SVGCircleElement>(null);
  const milestoneDotRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const milestoneLabelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const introHeroRef = useRef<HTMLDivElement>(null);
  const topHeaderRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const viewportEl = viewportRef.current;
    const worldEl = worldRef.current;
    const leftPathEl = leftPathRef.current;
    const rightPathEl = rightPathRef.current;
    const leftDotEl = leftDotRef.current;
    const rightDotEl = rightDotRef.current;
    const pulseRingEl = pulseRingRef.current;

    if (
      !sectionEl ||
      !viewportEl ||
      !worldEl ||
      !leftPathEl ||
      !rightPathEl ||
      !leftDotEl ||
      !rightDotEl
    ) {
      return;
    }

    const leftLen = leftPathEl.getTotalLength();
    const rightLen = rightPathEl.getTotalLength();

    leftPathEl.style.strokeDasharray = `${leftLen}`;
    rightPathEl.style.strokeDasharray = `${rightLen}`;

    const milestonePoints = HEART_MILESTONES.map((m) => {
      const path = m.branch === "left" ? leftPathEl : rightPathEl;
      const len = m.branch === "left" ? leftLen : rightLen;
      const pt = path.getPointAtLength(len * m.pathFraction);
      return { milestone: m, x: pt.x, y: pt.y };
    });

    for (const mp of milestonePoints) {
      const dotEl = milestoneDotRefs.current[mp.milestone.id];
      if (dotEl) {
        dotEl.setAttribute("cx", mp.x.toFixed(1));
        dotEl.setAttribute("cy", mp.y.toFixed(1));
      }
    }

    const animState = { p: 0 };
    let vw = viewportEl.clientWidth || window.innerWidth;
    let vh = viewportEl.clientHeight || window.innerHeight;

    const labelBounds = new Map<string, { x: number; y: number; width: number; height: number }>();
    let labelTop = 0;
    let labelBottom = vh;
    const measureLabelBounds = () => {
      const header = topHeaderRef.current;
      const closing = closingRef.current;
      labelTop = header ? header.offsetTop + header.offsetHeight + 16 : 96;
      labelBottom = closing ? closing.offsetTop - 16 : vh - 32;
      for (const milestone of HEART_MILESTONES) {
        const outer = milestoneLabelRefs.current[milestone.id];
        const inner = outer?.firstElementChild;
        if (!outer || !inner) continue;
        const origin = outer.getBoundingClientRect();
        const bounds = inner.getBoundingClientRect();
        labelBounds.set(milestone.id, {
          x: bounds.left - origin.left, y: bounds.top - origin.top,
          width: bounds.width, height: bounds.height,
        });
      }
    };
    const updateDimensions = (): boolean => {
      measureLabelBounds();
      const nextW = viewportEl.clientWidth || window.innerWidth;
      const nextH = viewportEl.clientHeight || window.innerHeight;
      if (nextW !== vw || nextH !== vh) {
        vw = nextW;
        vh = nextH;
        return true;
      }
      return false;
    };

    const renderAtProgress = (rawP: number) => {
      const p = clamp01(rawP);
      const pathP = getPathProgress(p);
      const isCompact = vw < 640;
      const isShortLandscape = vh < 500;

      // 1. Progressive path reveal
      const drawOffsetL = leftLen * (1 - pathP);
      const drawOffsetR = rightLen * (1 - pathP);
      leftPathEl.style.strokeDashoffset = `${drawOffsetL.toFixed(2)}`;
      rightPathEl.style.strokeDashoffset = `${drawOffsetR.toFixed(2)}`;
      const pathVisible = pathP > 0.002 ? "1" : "0";
      leftPathEl.style.opacity = pathVisible;
      rightPathEl.style.opacity = pathVisible;

      // 2. Exact dot coordinates along paths
      const leftPt = leftPathEl.getPointAtLength(leftLen * pathP);
      const rightPt = rightPathEl.getPointAtLength(rightLen * pathP);

      leftDotEl.setAttribute("cx", leftPt.x.toFixed(2));
      leftDotEl.setAttribute("cy", leftPt.y.toFixed(2));
      rightDotEl.setAttribute("cx", rightPt.x.toFixed(2));
      rightDotEl.setAttribute("cy", rightPt.y.toFixed(2));

      // Split at 8%+, merge back into one dot at 85%+
      const splitAlpha = smoothstep(0.08, 0.11, p);
      const convergeAlpha = 1 - smoothstep(0.84, 0.86, p);
      rightDotEl.style.opacity = `${(splitAlpha * convergeAlpha).toFixed(3)}`;

      // 3. Virtual camera keeping both dots inside safe bounds at all times
      const separationX = Math.abs(rightPt.x - leftPt.x);
      const separationY = Math.abs(rightPt.y - leftPt.y);

      const dotDiameter = 26;
      const safeWidth = vw * 0.82; // >= 9% horizontal margin each side
      const safeHeight = vh * (isShortLandscape ? 0.2 : 0.28);

      const preferredJourneyScale = clamp01((vw - 320) / 1100) * 0.45 + 0.9;
      const maxSafeScale = Math.min(
        safeWidth / Math.max(separationX + dotDiameter, 1),
        safeHeight / Math.max(separationY + dotDiameter, 1)
      );

      const preConvergeBoost = smoothstep(0.78, 0.86, p) * 0.15;
      const journeyScale = Math.min(
        preferredJourneyScale + preConvergeBoost,
        maxSafeScale
      );

      const midX = (leftPt.x + rightPt.x) / 2;
      const midY = (leftPt.y + rightPt.y) / 2;

      const enterUpperT = smoothstep(0.08, 0.18, p);
      const convergeCenterT = smoothstep(0.815, 0.865, p);
      const upperDotY = isShortLandscape ? Math.max(92, vh * 0.24) : vh * 0.22;
      const journeyTargetScreenY = lerp(
        lerp(vh * 0.61, upperDotY, enterUpperT),
        vh * 0.5,
        convergeCenterT
      );

      // Stage 9 camera zoom-out from convergence point to full heart reveal
      const revealT = smoothstep(0.87, 0.96, p);
      const fitHeartScale = isShortLandscape
        ? Math.min((vw * 0.72) / 760, (vh * 0.45) / 660)
        : isCompact
        ? Math.min((vw * 0.8) / 600, (vh * 0.5) / 660)
        : vw < 1024
        ? Math.min((vw * 0.7) / 780, (vh * 0.5) / 660)
        : Math.min((vw * 0.8) / 760, (vh * 0.5) / 660);

      const camX = lerp(midX, HEART_VIEWBOX.width / 2, revealT);
      const camY = lerp(midY, 362, revealT);
      const scale = lerp(journeyScale, fitHeartScale, revealT);
      const screenCenterY = lerp(
        journeyTargetScreenY,
        vh * (isShortLandscape ? 0.555 : 0.525),
        revealT
      );

      const translateX = vw / 2 - camX * scale;
      const translateY = screenCenterY - camY * scale;

      worldEl.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      // 4. Intro -> compact header
      if (introHeroRef.current) {
        const introOpacity = 1 - smoothstep(0.075, 0.145, p);
        introHeroRef.current.style.opacity = `${introOpacity.toFixed(3)}`;
        introHeroRef.current.style.transform = `translate3d(0, ${(-18 * (1 - introOpacity)).toFixed(1)}px, 0)`;
      }

      if (topHeaderRef.current) {
        const headerIn = smoothstep(0.13, 0.19, p);
        topHeaderRef.current.style.opacity = `${headerIn.toFixed(3)}`;
      }

      if (scrollHintRef.current) {
        const hintAlpha = 1 - smoothstep(0.04, 0.11, p);
        scrollHintRef.current.style.opacity = `${hintAlpha.toFixed(3)}`;
      }

      // 5. Single-image achievement storytelling cards (strictly 1 visible at a time)
      for (const m of HEART_MILESTONES) {
        const cardEl = cardRefs.current[m.id];
        if (!cardEl) continue;

        const vis = getCardVisibility(p, m.window);
        const [, holdStart, holdEnd] = m.window;
        const enterPhase =
          p < holdStart
            ? 1 - smoothstep(m.window[0], holdStart, p)
            : p > holdEnd
            ? -smoothstep(holdEnd, m.window[3], p)
            : 0;

        const yOffset = enterPhase * 22;
        const rot = m.tiltDeg * (0.4 + 0.6 * vis);

        cardEl.style.opacity = `${vis.toFixed(3)}`;
        cardEl.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(0.96 + 0.04 * vis).toFixed(3)})`;
        cardEl.style.pointerEvents = vis > 0.15 ? "auto" : "none";
        cardEl.setAttribute("aria-hidden", vis <= 0.15 ? "true" : "false");
      }

      // 6. Final heart reveal milestone markers & closing line
      const markerAlpha = smoothstep(0.885, 0.945, p);
      for (const mp of milestonePoints) {
        const dotEl = milestoneDotRefs.current[mp.milestone.id];
        if (dotEl) {
          dotEl.style.opacity = `${markerAlpha.toFixed(3)}`;
        }
        const labelEl = milestoneLabelRefs.current[mp.milestone.id];
        if (labelEl) {
          let sx = translateX + mp.x * scale;
          let sy = translateY + mp.y * scale;
          const bounds = labelBounds.get(mp.milestone.id);
          if (bounds) {
            // Screen-space labels must respect header/footer space independently
            // of the heart camera scale, including after browser zoom changes.
            sx = Math.max(12 - bounds.x, Math.min(sx, vw - 12 - bounds.width - bounds.x));
            sy = Math.max(labelTop - bounds.y,
              Math.min(sy, labelBottom - bounds.height - bounds.y));
          }
          labelEl.style.opacity = `${markerAlpha.toFixed(3)}`;
          labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
          labelEl.style.pointerEvents = markerAlpha > 0.5 ? "auto" : "none";
        }
      }

      if (closingRef.current) {
        const closingAlpha = smoothstep(0.91, 0.965, p);
        closingRef.current.style.opacity = `${closingAlpha.toFixed(3)}`;
        closingRef.current.style.transform = `translate3d(0, ${((1 - closingAlpha) * 14).toFixed(1)}px, 0)`;
      }

      if (pulseRingEl) {
        const pulseShow = smoothstep(0.93, 0.97, p);
        pulseRingEl.style.opacity = `${pulseShow.toFixed(3)}`;
      }
    };

    measureLabelBounds();
    renderAtProgress(0);

    const ctx = gsap.context(() => {
      gsap.to(animState, {
        p: 1,
        duration: 1,
        ease: "none",
        onUpdate: () => renderAtProgress(animState.p),
        scrollTrigger: {
          id: "heart-journey",
          trigger: viewportEl,
          pin: viewportEl,
          start: "top top",
          end: () => `+=${Math.max(2600, Math.round(window.innerHeight * 5.6))}`,
          scrub: 0.85,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            updateDimensions();
            renderAtProgress(animState.p);
          },
        },
      });
    }, sectionEl);

    const stopObserving = observeAnimationLayout([viewportEl, ...Array.from(viewportEl.querySelectorAll("[data-heart-label], [data-heart-header], [data-heart-closing]"))], () => {
      updateDimensions();
      renderAtProgress(animState.p);
    });

    const refreshRaf = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshRaf);
      stopObserving();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={sectionRef} className="relative w-full">
      <div
        ref={viewportRef}
        className="relative w-full h-[100svh] overflow-hidden"
      >
        {/* Stage 1 Centered Introduction (Fades out as dots split) */}
        <div
          ref={introHeroRef}
          className="pointer-events-none absolute inset-x-0 top-[20%] sm:top-[22%] [@media(max-height:500px)]:top-[18%] z-20 flex flex-col items-center text-center px-6"
        >
          <span className="text-[11px] sm:text-xs font-mono font-semibold tracking-[0.24em] text-[#666666] uppercase">
            ACHIEVEMENTS &amp; RECOGNITION
          </span>
          <h2 className="mt-3 [@media(max-height:500px)]:mt-1.5 text-4xl sm:text-5xl lg:text-6xl [@media(max-height:500px)]:text-3xl font-serif font-medium tracking-tight text-[#1A1A1A] leading-[1.08]">
            Every step counts.
          </h2>
        </div>

        {/* Compact Top Header During Stages 2–10 */}
        <div
          ref={topHeaderRef}
          data-heart-header
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-16 sm:top-[70px] [@media(max-height:500px)]:top-[54px] z-20 flex flex-col [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:items-baseline [@media(max-height:500px)]:justify-center [@media(max-height:500px)]:gap-2.5 items-center text-center px-6"
        >
          <span className="text-[10px] [@media(max-height:500px)]:text-[9px] font-mono font-semibold tracking-[0.24em] text-[#666666] uppercase">
            ACHIEVEMENTS &amp; RECOGNITION
          </span>
          <h2 className="mt-1 [@media(max-height:500px)]:mt-0 text-lg sm:text-2xl [@media(max-height:500px)]:text-sm font-serif font-medium tracking-tight text-[#1A1A1A]">
            Every step counts.
          </h2>
        </div>

        {/* Virtual Camera World (Core Heart SVG Geometry + Travelling Dots) */}
        <div
          ref={worldRef}
          style={{
            width: `${HEART_VIEWBOX.width}px`,
            height: `${HEART_VIEWBOX.height}px`,
            transformOrigin: "0 0",
            willChange: "transform",
          }}
          className="pointer-events-none absolute top-0 left-0 z-10"
        >
          <svg
            viewBox={`0 0 ${HEART_VIEWBOX.width} ${HEART_VIEWBOX.height}`}
            width={HEART_VIEWBOX.width}
            height={HEART_VIEWBOX.height}
            className="overflow-visible block"
            aria-hidden="true"
          >
            {/* Mirrored Heart Paths */}
            <path
              ref={leftPathRef}
              id="left-heart-path"
              d={LEFT_HEART_PATH}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: 0 }}
            />
            <path
              ref={rightPathRef}
              id="right-heart-path"
              d={RIGHT_HEART_PATH}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ opacity: 0 }}
            />

            {/* Milestone Anchor Dots Directly on Path Coordinates */}
            {HEART_MILESTONES.map((m) => (
              <circle
                key={`anchor-${m.id}`}
                ref={(el) => {
                  milestoneDotRefs.current[m.id] = el;
                }}
                r={m.tier === "flagship" ? 6 : 4.5}
                fill="#FFFFFF"
                stroke="#10B981"
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
                style={{ opacity: 0 }}
              />
            ))}

            {/* Subtle Final Pulse Ring Centered Strictly on Convergence Point */}
            <circle
              ref={pulseRingRef}
              cx={HEART_VIEWBOX.endX}
              cy={HEART_VIEWBOX.endY}
              r="11"
              fill="none"
              stroke="#10B981"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
              style={{
                opacity: 0,
                transformBox: "fill-box",
                transformOrigin: "center",
              }}
              className="animate-ping"
            />

            {/* Travelling Dots */}
            <circle
              ref={leftDotRef}
              cx={HEART_VIEWBOX.startX}
              cy={HEART_VIEWBOX.startY}
              r="6.2"
              fill="#10B981"
            />
            <circle
              ref={rightDotRef}
              cx={HEART_VIEWBOX.startX}
              cy={HEART_VIEWBOX.startY}
              r="6.2"
              fill="#10B981"
              style={{ opacity: 0 }}
            />
          </svg>
        </div>

        {/* Unscaled Typographic Milestone Labels Shown During Final Heart Reveal */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {HEART_MILESTONES.map((m) => {
            const isFlagship = m.tier === "flagship";
            const positionClass =
              MILESTONE_LABEL_POSITION_CLASS[m.id] ??
              "translate-x-[12px] -translate-y-1/2 text-left";
            return (
              <div
                key={`label-${m.id}`}
                ref={(el) => {
                  milestoneLabelRefs.current[m.id] = el;
                }}
                style={{ opacity: 0 }}
                className="absolute top-0 left-0"
              >
                <div data-heart-label className={`whitespace-nowrap ${positionClass}`}>
                  <p
                    className={`font-serif font-medium leading-none text-[#1A1A1A] ${
                      isFlagship
                        ? "text-xs sm:text-base lg:text-lg"
                        : "text-[10px] sm:text-sm"
                    }`}
                  >
                    {m.title}
                  </p>
                  <p
                    className={`mt-0.5 font-mono uppercase tracking-[0.1em] sm:tracking-[0.14em] ${
                      isFlagship
                        ? "text-[7px] sm:text-[8.5px] text-[#059669] font-semibold"
                        : "text-[7px] sm:text-[8px] text-[#666666]"
                    }`}
                  >
                    {m.meta}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Single-Image Active Storytelling Presentation Stage (Only 1 visible at a time) */}
        <div className="pointer-events-none absolute inset-x-0 top-[40%] sm:top-[39%] [@media(max-height:500px)]:top-[31%] bottom-4 [@media(max-height:500px)]:bottom-3 z-30 flex items-center justify-center px-4 sm:px-8">
          {HEART_MILESTONES.map((m) => {
            const isFlagship = m.tier === "flagship";
            const sideBiasClass =
              m.branch === "left"
                ? "md:-translate-x-5"
                : "md:translate-x-5";

            return (
              <article
                key={`card-${m.id}`}
                ref={(el) => {
                  cardRefs.current[m.id] = el;
                }}
                aria-hidden="true"
                style={{ opacity: 0, pointerEvents: "none" }}
                className={`absolute w-full ${
                  isFlagship
                    ? "max-w-[92vw] sm:max-w-[620px]"
                    : "max-w-[90vw] sm:max-w-[480px]"
                } [@media(max-height:500px)]:max-w-[600px] ${sideBiasClass}`}
              >
                <div
                  className={`rounded-2xl border bg-[#FFFFFF] p-3.5 sm:p-5 [@media(max-height:500px)]:p-3 ${
                    isFlagship
                      ? "border-[#10B981]/30 shadow-[0_18px_46px_rgba(0,0,0,0.06)]"
                      : "border-[#E8E8E5] shadow-[0_14px_34px_rgba(0,0,0,0.045)]"
                  }`}
                >
                  <div className="flex flex-col [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-[1fr_1.05fr] [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-3.5">
                    <div>
                      {/* Editorial Title + Metadata + Concise Details */}
                      <div className="flex items-start justify-between gap-2 sm:gap-3">
                        <div className="min-w-0">
                          <span className="text-[9.5px] sm:text-[10px] font-mono font-semibold tracking-[0.2em] text-[#059669] uppercase block">
                            {m.meta}
                          </span>
                          <h3
                            className={`mt-0.5 font-serif font-medium tracking-tight text-[#1A1A1A] leading-tight ${
                              isFlagship
                                ? "text-2xl sm:text-4xl [@media(max-height:500px)]:text-xl"
                                : "text-xl sm:text-3xl [@media(max-height:500px)]:text-lg"
                            }`}
                          >
                            {m.title}
                          </h3>
                        </div>

                        {m.link ? (
                          <a
                            href={m.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-[#E6E6E6] bg-[#FAFAF8] text-[10.5px] sm:text-[11px] font-mono font-medium text-[#1A1A1A] hover:border-[#10B981] hover:text-[#059669] transition-colors shrink-0"
                          >
                            <span>{m.link.label}</span>
                            <ExternalLink size={11} />
                          </a>
                        ) : null}
                      </div>

                      <ul className="mt-1.5 sm:mt-2 [@media(max-height:500px)]:mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] sm:text-[13px] [@media(max-height:500px)]:text-[11px] text-[#666666]">
                        {m.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="inline-flex items-center gap-1.5"
                          >
                            <span className="w-1 h-1 rounded-full bg-[#10B981]" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Photographic Frame */}
                    <div
                      className={`mt-3 [@media(max-height:500px)]:mt-0 w-full rounded-xl border border-[#E8E8E5] overflow-hidden flex items-center justify-center ${
                        isFlagship
                          ? "h-[clamp(108px,23svh,220px)] [@media(max-height:500px)]:h-[clamp(86px,27svh,126px)] bg-[#FFFFFF] p-2 sm:p-3.5 [@media(max-height:500px)]:p-1.5"
                          : "h-[clamp(92px,19svh,160px)] [@media(max-height:500px)]:h-[clamp(82px,25svh,116px)] bg-[#141414] p-1.5 sm:p-2"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.image}
                        alt={m.imageAlt}
                        className="max-h-full max-w-full w-auto h-full object-contain rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Stage 1 Intro Scroll Prompt */}
        <div
          ref={scrollHintRef}
          className="pointer-events-none absolute bottom-8 [@media(max-height:500px)]:bottom-3.5 inset-x-0 z-20 flex justify-center"
        >
          <span className="text-[11px] font-mono tracking-[0.18em] text-[#888888] uppercase">
            Scroll to follow the path
          </span>
        </div>

        {/* Stage 9–10 Closing Line Under Complete Heart */}
        <div
          ref={closingRef}
          data-heart-closing
          style={{ opacity: 0 }}
          className="pointer-events-none absolute bottom-5 sm:bottom-8 [@media(max-height:500px)]:bottom-2.5 inset-x-0 z-20 flex flex-col items-center text-center px-6"
        >
          <p className="text-xl sm:text-3xl [@media(max-height:500px)]:text-base font-serif italic text-[#1A1A1A]">
            Built with passion.
          </p>
          <div className="mt-1.5 [@media(max-height:500px)]:mt-0.5 flex items-center gap-3">
            <span className="w-8 sm:w-12 h-px bg-[#E6E6E6]" />
            <span className="text-[10px] sm:text-[11px] [@media(max-height:500px)]:text-[9px] font-mono font-semibold tracking-[0.22em] text-[#666666] uppercase">
              THE JOURNEY CONTINUES.
            </span>
            <span className="w-8 sm:w-12 h-px bg-[#E6E6E6]" />
          </div>
        </div>
      </div>
    </div>
  );
}
