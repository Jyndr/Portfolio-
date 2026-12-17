"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useEffect, useRef, useState } from "react";
import {
  STORY_CUBIE_CARD_INDEX,
  composeMatrix3d,
  invalidateHeroAboutLayoutCache,
  lerp,
  quatConj,
  quatFromAxisAngle,
  quatFromEulerXYZ,
  quatMul,
  quatSlerp,
  screenToClusterLocalInto,
  smootherstep,
  syncHeroAboutTransition,
} from "@/lib/hero-about-transition";

const DOM_CUBIE_SIZE = 92;
const BASE_FRONT_SHADOW =
  "inset 0 0 0 1px rgba(255,255,255,0.7), inset 0 2px 4px rgba(0,0,0,0.05)";

// Preallocated reusable math buffers so ticks produce zero GC allocations
const _qCluster: Float64Array = new Float64Array(4);
const _qFlat: Float64Array = new Float64Array(4);
const _qFloat: Float64Array = new Float64Array(4);
const _qBlended: Float64Array = new Float64Array(4);
const _qMove1: Float64Array = new Float64Array(4);
const _qMove2: Float64Array = new Float64Array(4);
const _qSlice: Float64Array = new Float64Array(4);
const _qPreFloat: Float64Array = new Float64Array(4);
const _targetLocal: Float64Array = new Float64Array(3);

interface FaceColors {
  front: string;
  back: string;
  right: string;
  left: string;
  top: string;
  bottom: string;
}

interface CubieConfig {
  id: number;
  x: number; // -1, 0, 1
  y: number; // -1, 0, 1
  z: number; // -1, 0, 1
  scatterX: number;
  scatterY: number;
  scatterZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  faces: FaceColors;
}

// Portfolio-native color palette:
// At First (Hero): ALL 6 exterior faces of the 3x3 Rubik's cube are 100% clean WHITE!
// Subtle lighting tones provide crisp 3D volume and depth perception without any green.
const COLOR_WHITE_TOP = "#FFFFFF";      // Brilliant overhead white
const COLOR_WHITE_FRONT = "#FAFAF8";    // Crisp white
const COLOR_WHITE_SIDE = "#F2F2EE";     // Subtle shaded white
const COLOR_WHITE_BOTTOM = "#EBEBE5";   // Shaded white

// Soft light green / pastel mint for tumbling accents (ONLY when broken/moving):
// NOT dark green! Soft, airy, delicate light mint!
const COLOR_LIGHT_MINT = "#A7F3D0";     // Soft pastel mint (Tailwind emerald-200)
const COLOR_PALE_MINT = "#D1FAE5";      // Pale mint cream (Tailwind emerald-100)

function createCubieConfigs(): CubieConfig[] {
  const configs: CubieConfig[] = [];
  let id = 0;

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        // Deterministic pseudo-random scatter trajectory (from prev approved movement)
        const scatterX = Math.sin(id * 3.7 + 1.2) * 75;
        const scatterY = Math.cos(id * 2.3 + 0.8) * 80;
        const scatterZ = Math.sin(id * 5.1 + 2.1) * 75;

        // Individual tumbling rates
        const spinX = (0.7 + (id % 4) * 0.3) * (id % 2 === 0 ? 1 : -1);
        const spinY = (0.8 + ((id * 3) % 5) * 0.25) * (id % 3 === 0 ? 1 : -1);
        const spinZ = (0.6 + ((id * 7) % 4) * 0.2) * (id % 2 !== 0 ? 1 : -1);

        // At First (Hero): All visible exterior faces are 100% clean white!
        // Inner faces reveal soft light mint ONLY when broken apart.
        configs.push({
          id,
          x,
          y,
          z,
          scatterX,
          scatterY,
          scatterZ,
          spinX,
          spinY,
          spinZ,
          faces: {
            top: COLOR_WHITE_TOP,
            front: COLOR_WHITE_FRONT,
            right: COLOR_WHITE_SIDE,
            left: COLOR_WHITE_SIDE,
            bottom: COLOR_WHITE_BOTTOM,
            back: z === -1 ? COLOR_WHITE_FRONT : (id % 2 === 0 ? COLOR_LIGHT_MINT : COLOR_PALE_MINT),
          },
        });
        id++;
      }
    }
  }

  return configs;
}

const CUBIES = createCubieConfigs();

// The hand-picked 7 cubies that persist after the 1st slide (Hero):
// Symmetrically distributed across corners, edges, and center faces
const SURVIVOR_INDICES = [2, 6, 10, 12, 16, 20, 24];
const SURVIVOR_SET = new Set(SURVIVOR_INDICES);

export function RubiksMotionSystem() {
  const [mounted, setMounted] = useState(false);

  // References
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const clusterRef = useRef<HTMLDivElement>(null);
  const cubieRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sphereRef = useRef<HTMLDivElement>(null);
  const hitboxRef = useRef<HTMLDivElement>(null);

  // Drag rotation angles for Hero interaction (default viewing angle)
  const rotX = useRef(-24);
  const rotY = useRef(32);
  const targetRotX = useRef(-24);
  const targetRotY = useRef(32);
  const velX = useRef(0);
  const velY = useRef(0);
  const isDragging = useRef(false);
  const startPointer = useRef({ x: 0, y: 0 });
  const lastPointer = useRef({ x: 0, y: 0 });
  const lastPointerTime = useRef(0);

  // Current interpolated state
  const smoothBreakRef = useRef(0);
  const currentPosRef = useRef({ x: 0, y: 0 });
  const isHeroStateRef = useRef(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Main 60-240fps Delta-Time Animation & Scroll Tracking Loop
  useEffect(() => {
    if (!mounted) return;

    let animId = 0;
    let time = 0;
    let lastNow = performance.now();

    const initialScrollY =
      window.scrollY || document.documentElement.scrollTop || 0;
    let smoothScrollY = initialScrollY;

    let winW = window.innerWidth;
    let winH = window.innerHeight;
    let docH = Math.max(document.documentElement.scrollHeight - winH, 1);
    let anchorSize = Number.POSITIVE_INFINITY;
    let cachedHeroX = winW * 0.8;
    let cachedHeroDocY = winH * 0.65;
    let lastHitboxX = Number.NaN;
    let lastHitboxY = Number.NaN;
    let lastSphereVisible = -1;

    // Per-cubie DOM write caches to avoid redundant style recalculations
    const prevDisplayBlock = new Uint8Array(CUBIES.length);
    const prevVisible = new Uint8Array(CUBIES.length);
    const prevOpacity = new Float32Array(CUBIES.length).fill(-1);
    const prevGlowActive = new Uint8Array(CUBIES.length);
    for (let k = 0; k < CUBIES.length; k++) {
      prevDisplayBlock[k] = 1;
      prevVisible[k] = 1;
    }

    const measureAnchorAndViewport = () => {
      winW = window.innerWidth;
      winH = window.innerHeight;
      docH = Math.max(document.documentElement.scrollHeight - winH, 1);
      invalidateHeroAboutLayoutCache();

      const heroAnchor = document.getElementById("hero-cube-anchor");
      const heroLayer = document.getElementById("hero-stage-layer");
      if (heroAnchor && heroLayer) {
        const aRect = heroAnchor.getBoundingClientRect();
        anchorSize = Math.min(aRect.width, aRect.height);
        const lRect = heroLayer.getBoundingClientRect();
        cachedHeroX = aRect.left - lRect.left + aRect.width * 0.5;
        // Anchor Y relative to heroLayer stays invariant regardless of scroll or unpin state
        cachedHeroDocY = aRect.top - lRect.top + aRect.height * 0.5;
      } else if (heroAnchor) {
        const rect = heroAnchor.getBoundingClientRect();
        cachedHeroX = rect.left + rect.width * 0.5;
        cachedHeroDocY = rect.top + rect.height * 0.5;
      } else {
        cachedHeroX = winW < 768 ? winW * 0.5 : winW * 0.78;
        cachedHeroDocY = winW < 768 ? winH * 0.58 : winH * 0.52;
      }
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    motionQuery.addEventListener("change", onMotionChange);

    measureAnchorAndViewport();
    const ro = new ResizeObserver(measureAnchorAndViewport);
    ro.observe(document.documentElement);
    const anchor = document.getElementById("hero-cube-anchor");
    if (anchor) ro.observe(anchor);
    ScrollTrigger.addEventListener("refresh", measureAnchorAndViewport);
    window.addEventListener("resize", measureAnchorAndViewport, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      time += dt;

      const rawScrollY =
        window.scrollY || document.documentElement.scrollTop || 0;
      const scrollDiff = rawScrollY - smoothScrollY;
      if (Math.abs(scrollDiff) < 0.15) {
        smoothScrollY = rawScrollY;
      } else {
        smoothScrollY += scrollDiff * (1 - Math.exp(-28 * dt));
      }

      const scrollFraction = Math.min(1, Math.max(0, smoothScrollY / docH));
      const isMobile = winW < 768;

      const storyState = syncHeroAboutTransition(
        smoothScrollY,
        rawScrollY,
        winW,
        winH,
        reducedMotion
      );

      // Responsive cubie sizing: scales smoothly across all zoom levels & devices
      const viewportFitScale = isMobile
        ? Math.max(54, Math.min(72, Math.min(winW, winH) * 0.145)) / DOM_CUBIE_SIZE
        : Math.min(1, Math.max(0.56, Math.min(winH / 760, winW / 1220)));
      const heroFitScale = Math.min(viewportFitScale, anchorSize / (DOM_CUBIE_SIZE * 3.8));
      const cubieSize = DOM_CUBIE_SIZE * heroFitScale;
      const baseStep = cubieSize + (heroFitScale < 0.85 ? 3 : 4);

      // --- LOGICAL RUBIK'S SLICE TURNS -> SLOW DISASSEMBLY ---
      // Drive from normalized pin progress when pinned so short/zoomed viewports stay in exact sync
      const move1T = storyState.pinned
        ? smootherstep(0.01, 0.09, storyState.p)
        : smootherstep(10, 140, smoothScrollY);
      const move2T = storyState.pinned
        ? smootherstep(0.09, 0.17, storyState.p)
        : smootherstep(140, 270, smoothScrollY);
      const deg1 = move1T * 90;
      const deg2 = move2T * 90;
      const rad1 = (deg1 * Math.PI) / 180;
      const rad2 = (deg2 * Math.PI) / 180;
      const cos1 = Math.cos(rad1);
      const sin1 = Math.sin(rad1);
      const cos2 = Math.cos(rad2);
      const sin2 = Math.sin(rad2);

      // Smooth disassembly completes before story cubies launch toward the 3 About cards (p=0.30+)
      const rawBreak = storyState.pinned
        ? Math.min(1, Math.max(0, (storyState.p - 0.17) / 0.21))
        : Math.min(1, Math.max(0, (smoothScrollY - 270) / 420));
      const targetBreak = smootherstep(0, 1, rawBreak);
      smoothBreakRef.current +=
        (targetBreak - smoothBreakRef.current) * (1 - Math.exp(-16 * dt));
      const bProgress = smoothBreakRef.current;

      // Update Hero interactivity directly via DOM refs (zero React re-renders)
      const nextIsHero = bProgress < 0.15;
      if (nextIsHero !== isHeroStateRef.current) {
        isHeroStateRef.current = nextIsHero;
        if (wrapperRef.current) {
          wrapperRef.current.style.zIndex = nextIsHero ? "20" : "0";
        }
        if (hitboxRef.current) {
          hitboxRef.current.style.display = nextIsHero ? "block" : "none";
          hitboxRef.current.style.pointerEvents = nextIsHero ? "auto" : "none";
        }
        for (let idx = 0; idx < CUBIES.length; idx++) {
          const cubieEl = cubieRefs.current[idx];
          if (!cubieEl) continue;
          cubieEl.style.pointerEvents = nextIsHero ? "auto" : "none";
          cubieEl.style.cursor = nextIsHero ? "pointer" : "default";
        }
      }

      // Frame-rate independent drag inertia & gentle orbit
      if (isDragging.current) {
        const dragFollow = 1 - Math.exp(-28 * dt);
        rotX.current += (targetRotX.current - rotX.current) * dragFollow;
        rotY.current += (targetRotY.current - rotY.current) * dragFollow;
      } else {
        if (Math.abs(velX.current) > 0.01 || Math.abs(velY.current) > 0.01) {
          const step60 = dt * 60;
          rotX.current += velX.current * step60;
          rotY.current += velY.current * step60;
          const decay = Math.exp(-5.0 * dt);
          velX.current *= decay;
          velY.current *= decay;
          targetRotX.current = rotX.current;
          targetRotY.current = rotY.current;
        } else {
          rotY.current += 6.0 * dt;
          targetRotY.current = rotY.current;
        }
      }
      rotX.current = Math.max(-65, Math.min(65, rotX.current));

      // Compute Hero Anchor Screen Coordinates cleanly from cached layout bounds
      const heroX = cachedHeroX;
      const heroY = storyState.pinned
        ? cachedHeroDocY
        : cachedHeroDocY - rawScrollY;

      if (hitboxRef.current && nextIsHero) {
        const hX = Math.round(heroX);
        const hY = Math.round(heroY);
        if (hX !== lastHitboxX || hY !== lastHitboxY) {
          lastHitboxX = hX;
          lastHitboxY = hY;
          hitboxRef.current.style.transform = `translate3d(${hX}px,${hY}px,0) translate(-50%,-50%)`;
        }
      } else {
        lastHitboxX = Number.NaN;
        lastHitboxY = Number.NaN;
      }

      // --- PREVIOUS REVOLVING MOVEMENT LOGIC (Delta-time synchronized) ---
      const sunX = winW * 0.5;
      const sunY = winH * 0.5;
      const rx = isMobile ? winW * 0.4 : winW * 0.44;
      const ry = isMobile ? winH * 0.38 : winH * 0.42;

      const heroAngle = Math.atan2(heroY - sunY, heroX - sunX);
      const scrollOrbit = scrollFraction * (Math.PI * 2 * 0.45);
      const timeOrbit = time * 0.1;
      const currentOrbitAngle =
        heroAngle + (scrollOrbit + timeOrbit) * bProgress;

      let targetX = heroX;
      let targetY = heroY;
      const sectionExplosionMult = 0.8;

      if (bProgress > 0.01) {
        const orbitX = sunX + Math.cos(currentOrbitAngle) * rx;
        const orbitY = sunY + Math.sin(currentOrbitAngle) * ry;
        targetX = heroX + (orbitX - heroX) * bProgress;
        targetY = heroY + (orbitY - heroY) * bProgress;
      }

      if (currentPosRef.current.x === 0 && currentPosRef.current.y === 0) {
        currentPosRef.current.x = heroX;
        currentPosRef.current.y = heroY;
      } else {
        const posRate = bProgress > 0.08 ? 7 : 22;
        const posFollow = 1 - Math.exp(-posRate * dt);
        currentPosRef.current.x += (targetX - currentPosRef.current.x) * posFollow;
        currentPosRef.current.y += (targetY - currentPosRef.current.y) * posFollow;
      }

      if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(${currentPosRef.current.x.toFixed(2)}px,${currentPosRef.current.y.toFixed(2)}px,0)`;
      }

      // 3D Revolution Angles of the Whole Cluster (slow, weightless orbital drift)
      const clusterPitch =
        rotX.current +
        Math.sin(smoothScrollY * 0.0007 + time * 0.22) * 12 * bProgress;
      const clusterYaw =
        rotY.current + (smoothScrollY * 0.05 + time * 4.5) * bProgress;
      const clusterRoll =
        (smoothScrollY * 0.02 + Math.cos(time * 0.18) * 7) * bProgress;
      const bobY = Math.sin(time * 1.1) * (bProgress > 0.5 ? 8 : 5);

      const orbitalZ = Math.sin(currentOrbitAngle) * 50;
      const pushBackZ = (-170 + orbitalZ) * bProgress;

      quatFromEulerXYZ(_qCluster, clusterPitch, clusterYaw, clusterRoll);

      if (clusterRef.current) {
        clusterRef.current.style.transform = composeMatrix3d(
          0,
          bobY,
          pushBackZ,
          _qCluster,
          1
        );
      }

      // --- CUBIE EXPLOSION & TANGENTIAL ARC STREAM ---
      const maxExplosion = (isMobile ? 65 : 100) * sectionExplosionMult;
      const currentExplosion = bProgress * maxExplosion;
      const tangentAngle = currentOrbitAngle + Math.PI / 2;
      const tumbleMix = smootherstep(0, 0.55, bProgress);

      const cubieScale = heroFitScale * (1 - bProgress * 0.5);

      for (let i = 0; i < CUBIES.length; i++) {
        const c = CUBIES[i];
        const el = cubieRefs.current[i];
        if (!el) continue;

        const isSurvivor = SURVIVOR_SET.has(i);
        let opacity = 1;
        let currentScale = cubieScale;

        if (!isSurvivor) {
          if (bProgress <= 0.1) {
            opacity = 1;
            currentScale = cubieScale;
          } else {
            const fade = Math.max(0, 1 - (bProgress - 0.1) / 0.45);
            opacity = fade;
            currentScale = cubieScale * fade;
            if (fade <= 0.001) {
              if (prevDisplayBlock[i] !== 0) {
                el.style.display = "none";
                prevDisplayBlock[i] = 0;
              }
              continue;
            }
          }
        }
        if (prevDisplayBlock[i] !== 1) {
          el.style.display = "block";
          prevDisplayBlock[i] = 1;
        }

        // Sequential Rubik's slice positions in grid units (no clipping or overlap):
        // Move 1: Top face (y === -1) rotates +90deg around +Y
        let gx = c.x;
        let gy = c.y;
        let gz = c.z;
        let rotYDeg = 0;
        if (c.y === -1 && move1T > 0.0005) {
          gx = c.x * cos1 + c.z * sin1;
          gz = -c.x * sin1 + c.z * cos1;
          rotYDeg = deg1;
        }

        // Move 2: Post-Move-1 Right face (gx1 === 1) rotates +90deg around +X
        const gx1 = c.y === -1 ? c.z : c.x;
        let rotXDeg = 0;
        if (gx1 === 1 && move2T > 0.0005) {
          const yRot = gy * cos2 - gz * sin2;
          const zRot = gy * sin2 + gz * cos2;
          gy = yRot;
          gz = zRot;
          rotXDeg = deg2;
        }

        // Expand outward smoothly from the true post-turn cubie positions
        const step = baseStep + currentExplosion;
        const bx = gx * step;
        const by = gy * step;
        const bz = gz * step;

        let arcX = 0;
        let arcY = 0;

        if (isSurvivor) {
          const survivorOrder = SURVIVOR_INDICES.indexOf(i);
          const arcSpread =
            (survivorOrder - 3) * (isMobile ? 55 : 85) * bProgress;
          arcX = Math.cos(tangentAngle) * arcSpread;
          arcY = Math.sin(tangentAngle) * arcSpread;
        } else {
          const cubieArcOffset = ((i - 13) / 27) * 40 * bProgress;
          arcX = Math.cos(tangentAngle) * cubieArcOffset;
          arcY = Math.sin(tangentAngle) * cubieArcOffset;
        }

        const posX = bx + c.scatterX * bProgress + arcX;
        const posY = by + c.scatterY * bProgress + arcY;
        const posZ = bz + c.scatterZ * bProgress;

        // Compose logical slice orientation qSlice = qMove2 * qMove1
        quatFromAxisAngle(_qMove1, 0, 1, 0, rotYDeg);
        quatFromAxisAngle(_qMove2, 1, 0, 0, rotXDeg);
        quatMul(_qSlice, _qMove2, _qMove1);

        const floatRx = c.spinX * (smoothScrollY * 0.06 + time * 6) * bProgress;
        const floatRy = c.spinY * (smoothScrollY * 0.08 + time * 8) * bProgress;
        const floatRz = c.spinZ * (smoothScrollY * 0.05 + time * 5) * bProgress;

        let finalX = posX;
        let finalY = posY;
        let finalZ = posZ;
        let finalScale = currentScale;
        let cubieGlow = 0;
        let storyOpacity = 1;

        quatFromEulerXYZ(_qFloat, floatRx, floatRy, floatRz);
        quatSlerp(_qPreFloat, _qSlice, _qFloat, tumbleMix);
        let activeQuat = _qPreFloat;

        // Guide 3 selected survivor cubies to card origins with Quaternion SLERP
        const storyCardIdx = STORY_CUBIE_CARD_INDEX.get(i);
        if (storyCardIdx !== undefined) {
          const mission = storyState.missions[storyCardIdx];
          cubieGlow = reducedMotion ? 0 : mission.glow;
          storyOpacity = mission.opacity;

          if (mission.weight > 0.0005) {
            screenToClusterLocalInto(
              _targetLocal,
              mission.targetSx,
              mission.targetSy,
              mission.targetWz,
              currentPosRef.current.x,
              currentPosRef.current.y,
              bobY,
              pushBackZ,
              _qCluster,
              winW,
              winH,
              1100
            );

            finalX = lerp(posX, _targetLocal[0], mission.weight);
            finalY = lerp(posY, _targetLocal[1], mission.weight);
            finalZ = lerp(posZ, _targetLocal[2], mission.weight);
            finalScale = lerp(
              currentScale,
              mission.targetSize / DOM_CUBIE_SIZE,
              mission.weight
            );

            if (mission.align > 0.001) {
              quatConj(_qFlat, _qCluster);
              activeQuat = quatSlerp(_qBlended, _qPreFloat, _qFlat, mission.align);
            }
          }
        }

        const effectiveOpacity =
          Math.round(opacity * storyOpacity * 1000) / 1000;
        if (effectiveOpacity !== prevOpacity[i]) {
          el.style.opacity = `${effectiveOpacity}`;
          prevOpacity[i] = effectiveOpacity;
        }
        const nextVis = effectiveOpacity <= 0.002 ? 0 : 1;
        if (nextVis !== prevVisible[i]) {
          el.style.visibility = nextVis ? "visible" : "hidden";
          prevVisible[i] = nextVis;
        }

        const frontFace = el.firstElementChild as HTMLElement | null;
        if (frontFace) {
          if (cubieGlow > 0.02) {
            frontFace.style.borderColor = `rgba(16,185,129,${(0.35 + 0.6 * cubieGlow).toFixed(3)})`;
            frontFace.style.boxShadow = `0 0 ${Math.round(22 * cubieGlow)}px rgba(16,185,129,${(0.65 * cubieGlow).toFixed(3)}), inset 0 0 0 1px rgba(167,243,208,${(0.75 * cubieGlow).toFixed(3)})`;
            prevGlowActive[i] = 1;
          } else if (prevGlowActive[i] === 1) {
            frontFace.style.borderColor = "";
            frontFace.style.boxShadow = BASE_FRONT_SHADOW;
            prevGlowActive[i] = 0;
          }
        }

        el.style.transform = composeMatrix3d(
          finalX,
          finalY,
          finalZ,
          activeQuat,
          finalScale
        );
      }

      // Update Floating Soft-Mint Accent Sphere (Moon orbiting the cluster)
      if (sphereRef.current) {
        if (bProgress < 0.05) {
          if (lastSphereVisible !== 0) {
            sphereRef.current.style.opacity = "0";
            lastSphereVisible = 0;
          }
        } else {
          const spOp = Math.min(1, (bProgress - 0.05) * 4);
          if (Math.abs(spOp - lastSphereVisible) > 0.002) {
            sphereRef.current.style.opacity = `${spOp.toFixed(3)}`;
            lastSphereVisible = spOp;
          }
          const sphereOrbitAngle = time * 0.75 + smoothScrollY * 0.002;
          const sphereRadius = 85 + bProgress * 55;
          const sphereX = Math.cos(sphereOrbitAngle) * sphereRadius;
          const sphereY =
            Math.sin(sphereOrbitAngle * 0.7) * (sphereRadius * 0.6) - 30;
          const sphereZ = Math.sin(sphereOrbitAngle) * (sphereRadius * 0.8);
          sphereRef.current.style.transform = `translate3d(${sphereX.toFixed(2)}px,${sphereY.toFixed(2)}px,${sphereZ.toFixed(2)}px)`;
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      ScrollTrigger.removeEventListener("refresh", measureAnchorAndViewport);
      window.removeEventListener("resize", measureAnchorAndViewport);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [mounted]);

  // Pointer Drag Handlers (Active at Hero)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isHeroStateRef.current) return;
    isDragging.current = true;
    startPointer.current = { x: e.clientX, y: e.clientY };
    lastPointer.current = { x: e.clientX, y: e.clientY };
    lastPointerTime.current = performance.now();
    velX.current = 0;
    velY.current = 0;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !isHeroStateRef.current) return;
    const now = performance.now();
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    const frameScale = 16.67 / Math.max(6, Math.min(48, now - lastPointerTime.current));
    lastPointer.current = { x: e.clientX, y: e.clientY };
    lastPointerTime.current = now;

    targetRotY.current += dx * 0.55;
    targetRotX.current -= dy * 0.55;
    velY.current = velY.current * 0.35 + dx * 0.35 * frameScale * 0.65;
    velX.current = velX.current * 0.35 - dy * 0.35 * frameScale * 0.65;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignored
    }
  };

  if (!mounted) return null;

  const cubieSize = DOM_CUBIE_SIZE;
  const halfSize = cubieSize / 2;

  return (
    <div
      ref={wrapperRef}
      className="fixed inset-0 overflow-hidden pointer-events-none select-none z-20"
      style={{ perspective: "1100px", contain: "layout style" }}
    >
      {/* Invisible hit-box at Hero positioned via GPU transform */}
      <div
        ref={hitboxRef}
        className="fixed top-0 left-0 w-[440px] h-[440px] rounded-full cursor-grab active:cursor-grabbing pointer-events-auto"
        style={{
          willChange: "transform",
          zIndex: 9999,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      {/* Dynamic 3D Stage Anchor */}
      <div
        ref={stageRef}
        className="absolute pointer-events-none"
        style={{
          left: 0,
          top: 0,
          width: "0px",
          height: "0px",
          transformStyle: "preserve-3d",
          willChange: "transform",
          contain: "layout style",
        }}
      >
        {/* Revolving 3D Cluster */}
        <div
          ref={clusterRef}
          className="relative pointer-events-none"
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
            contain: "layout style",
          }}
        >
          {/* 27 Cubies */}
          {CUBIES.map((c, i) => (
            <div
              key={c.id}
              ref={(el) => {
                cubieRefs.current[i] = el;
              }}
              className="absolute pointer-events-auto cursor-pointer"
              style={{
                width: `${cubieSize}px`,
                height: `${cubieSize}px`,
                left: `-${halfSize}px`,
                top: `-${halfSize}px`,
                transformStyle: "preserve-3d",
                transformOrigin: "50% 50% 0px",
                willChange: "transform",
                contain: "layout style",
              }}
            >
              {/* Front Face (Z+) - 100% White at first */}
              <div
                className="absolute inset-0 rounded-[12px] border-[2px] border-[#1A1A1A]"
                style={{
                  backgroundColor: c.faces.front,
                  transform: `translateZ(${halfSize}px)`,
                  backfaceVisibility: "hidden",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.7), inset 0 2px 4px rgba(0,0,0,0.05)",
                }}
              />
              {/* Back Face (Z-) - Soft Light Mint (revealed when broken) */}
              <div
                className="absolute inset-0 rounded-[12px] border-[2px] border-[#1A1A1A]"
                style={{
                  backgroundColor: c.faces.back,
                  transform: `rotateY(180deg) translateZ(${halfSize}px)`,
                  backfaceVisibility: "hidden",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.5), inset 0 2px 4px rgba(0,0,0,0.05)",
                }}
              />
              {/* Right Face (X+) - 100% White (subtle shaded tone) */}
              <div
                className="absolute inset-0 rounded-[12px] border-[2px] border-[#1A1A1A]"
                style={{
                  backgroundColor: c.faces.right,
                  transform: `rotateY(90deg) translateZ(${halfSize}px)`,
                  backfaceVisibility: "hidden",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.6), inset 0 2px 4px rgba(0,0,0,0.05)",
                }}
              />
              {/* Left Face (X-) - 100% White (subtle shaded tone) */}
              <div
                className="absolute inset-0 rounded-[12px] border-[2px] border-[#1A1A1A]"
                style={{
                  backgroundColor: c.faces.left,
                  transform: `rotateY(-90deg) translateZ(${halfSize}px)`,
                  backfaceVisibility: "hidden",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.6), inset 0 2px 4px rgba(0,0,0,0.05)",
                }}
              />
              {/* Top Face (Y-) - 100% Brilliant White */}
              <div
                className="absolute inset-0 rounded-[12px] border-[2px] border-[#1A1A1A]"
                style={{
                  backgroundColor: c.faces.top,
                  transform: `rotateX(90deg) translateZ(${halfSize}px)`,
                  backfaceVisibility: "hidden",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.8), inset 0 2px 4px rgba(0,0,0,0.04)",
                }}
              />
              {/* Bottom Face (Y+) - 100% White (subtle shaded tone) */}
              <div
                className="absolute inset-0 rounded-[12px] border-[2px] border-[#1A1A1A]"
                style={{
                  backgroundColor: c.faces.bottom,
                  transform: `rotateX(-90deg) translateZ(${halfSize}px)`,
                  backfaceVisibility: "hidden",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.5), inset 0 2px 4px rgba(0,0,0,0.06)",
                }}
              />
            </div>
          ))}

          {/* Floating Soft-Mint Accent Sphere (Moon) */}
          <div
            ref={sphereRef}
            className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-[#A7F3D0] shadow-[0_0_15px_rgba(167,243,208,0.7)] pointer-events-none transition-opacity duration-300"
            style={{
              transformStyle: "preserve-3d",
            }}
          />
        </div>
      </div>
    </div>
  );
}
