export const STORY_CUBIE_INDICES = [2, 20, 16] as const;

export const STORY_CUBIE_CARD_INDEX = new Map<number, 0 | 1 | 2>([
  [2, 0],
  [20, 1],
  [16, 2],
]);

export function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Quintic smootherstep gives zero velocity and zero acceleration at both ends. */
export function smootherstep(edge0: number, edge1: number, x: number): number {
  const span = Math.abs(edge1 - edge0) < 1e-6 ? 1e-6 : edge1 - edge0;
  const t = clamp01((x - edge0) / span);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export interface CubeMissionControl {
  weight: number;
  align: number;
  glow: number;
  opacity: number;
  expand: number;
  textIn: number;
  targetSx: number;
  targetSy: number;
  targetWz: number;
  targetSize: number;
}

export interface HeroAboutProgressState {
  p: number;
  pinned: boolean;
  heroOut: number;
  badgeOut: number;
  aboutLayerIn: number;
  aboutHeaderIn: number;
  bioIn: number;
  statementIns: [number, number, number];
  missions: [CubeMissionControl, CubeMissionControl, CubeMissionControl];
}

const HALF_DEG2RAD = (Math.PI / 180) * 0.5;

/** Writes unit quaternion matching CSS `rotateX(rx) rotateY(ry) rotateZ(rz)` into `out`. */
export function quatFromEulerXYZ(
  out: Float64Array,
  rxDeg: number,
  ryDeg: number,
  rzDeg: number
): Float64Array {
  const x = rxDeg * HALF_DEG2RAD;
  const y = ryDeg * HALF_DEG2RAD;
  const z = rzDeg * HALF_DEG2RAD;
  const cx = Math.cos(x);
  const sx = Math.sin(x);
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  const cz = Math.cos(z);
  const sz = Math.sin(z);

  out[0] = sx * cy * cz + cx * sy * sz;
  out[1] = cx * sy * cz - sx * cy * sz;
  out[2] = cx * cy * sz + sx * sy * cz;
  out[3] = cx * cy * cz - sx * sy * sz;
  return out;
}

export function quatConj(out: Float64Array, q: Float64Array): Float64Array {
  out[0] = -q[0];
  out[1] = -q[1];
  out[2] = -q[2];
  out[3] = q[3];
  return out;
}

/** Writes unit quaternion for rotation `deg` around unit axis (ax, ay, az) into `out`. */
export function quatFromAxisAngle(
  out: Float64Array,
  ax: number,
  ay: number,
  az: number,
  deg: number
): Float64Array {
  const half = deg * HALF_DEG2RAD;
  const s = Math.sin(half);
  out[0] = ax * s;
  out[1] = ay * s;
  out[2] = az * s;
  out[3] = Math.cos(half);
  return out;
}

/** Multiplies unit quaternions `a * b` into `out` (safe when `out` aliases `a` or `b`). */
export function quatMul(
  out: Float64Array,
  a: Float64Array,
  b: Float64Array
): Float64Array {
  const ax = a[0], ay = a[1], az = a[2], aw = a[3];
  const bx = b[0], by = b[1], bz = b[2], bw = b[3];
  out[0] = aw * bx + ax * bw + ay * bz - az * by;
  out[1] = aw * by - ax * bz + ay * bw + az * bx;
  out[2] = aw * bz + ax * by - ay * bx + az * bw;
  out[3] = aw * bw - ax * bx - ay * by - az * bz;
  return out;
}

/** Shortest-arc unit quaternion spherical linear interpolation writing into `out`. */
export function quatSlerp(
  out: Float64Array,
  a: Float64Array,
  b: Float64Array,
  t: number
): Float64Array {
  let bx = b[0];
  let by = b[1];
  let bz = b[2];
  let bw = b[3];
  let cos = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;

  if (cos < 0) {
    cos = -cos;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }

  if (cos > 0.9995) {
    const nx = a[0] + (bx - a[0]) * t;
    const ny = a[1] + (by - a[1]) * t;
    const nz = a[2] + (bz - a[2]) * t;
    const nw = a[3] + (bw - a[3]) * t;
    const inv = 1 / (Math.hypot(nx, ny, nz, nw) || 1);
    out[0] = nx * inv;
    out[1] = ny * inv;
    out[2] = nz * inv;
    out[3] = nw * inv;
    return out;
  }

  const theta0 = Math.acos(cos);
  const sin0 = Math.sin(theta0);
  const s0 = Math.sin((1 - t) * theta0) / sin0;
  const s1 = Math.sin(t * theta0) / sin0;
  out[0] = a[0] * s0 + bx * s1;
  out[1] = a[1] * s0 + by * s1;
  out[2] = a[2] * s0 + bz * s1;
  out[3] = a[3] * s0 + bw * s1;
  return out;
}

/**
 * Inverts stage/cluster transforms using the conjugate of qCluster directly,
 * writing local coordinates into `out` with zero heap allocation.
 */
export function screenToClusterLocalInto(
  out: Float64Array,
  sx: number,
  sy: number,
  targetWz: number,
  stageX: number,
  stageY: number,
  bobY: number,
  pushBackZ: number,
  qCluster: Float64Array,
  winW: number,
  winH: number,
  perspective = 1100
): Float64Array {
  const invScale = (perspective - targetWz) / perspective;
  const wx = winW * 0.5 + (sx - winW * 0.5) * invScale;
  const wy = winH * 0.5 + (sy - winH * 0.5) * invScale;

  const dx = wx - stageX;
  const dy = wy - (stageY + bobY);
  const dz = targetWz - pushBackZ;

  // Apply qCluster conjugate (-qx, -qy, -qz, qw) to (dx, dy, dz)
  const qx = -qCluster[0];
  const qy = -qCluster[1];
  const qz = -qCluster[2];
  const qw = qCluster[3];

  const ix = qw * dx + qy * dz - qz * dy;
  const iy = qw * dy + qz * dx - qx * dz;
  const iz = qw * dz + qx * dy - qy * dx;
  const iw = -qx * dx - qy * dy - qz * dz;

  out[0] = ix * qw + iw * -qx + iy * -qz - iz * -qy;
  out[1] = iy * qw + iw * -qy + iz * -qx - ix * -qz;
  out[2] = iz * qw + iw * -qz + ix * -qy - iy * -qx;
  return out;
}

export function composeMatrix3d(
  tx: number,
  ty: number,
  tz: number,
  q: Float64Array,
  s: number
): string {
  const x = q[0];
  const y = q[1];
  const z = q[2];
  const w = q[3];
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  const m0 = ((1 - (yy + zz)) * s).toFixed(5);
  const m1 = ((xy + wz) * s).toFixed(5);
  const m2 = ((xz - wy) * s).toFixed(5);
  const m4 = ((xy - wz) * s).toFixed(5);
  const m5 = ((1 - (xx + zz)) * s).toFixed(5);
  const m6 = ((yz + wx) * s).toFixed(5);
  const m8 = ((xz + wy) * s).toFixed(5);
  const m9 = ((yz - wx) * s).toFixed(5);
  const m10 = ((1 - (xx + yy)) * s).toFixed(5);

  return `matrix3d(${m0},${m1},${m2},0,${m4},${m5},${m6},0,${m8},${m9},${m10},0,${tx.toFixed(2)},${ty.toFixed(2)},${tz.toFixed(2)},1)`;
}

export interface PinRange {
  start: number;
  end: number;
}

let activePinRange: PinRange | null = null;

export function setHeroAboutPinRange(range: PinRange | null): void {
  activePinRange = range;
  layoutCacheDirty = true;
}

const CARD_PHASE_WINDOWS: ReadonlyArray<{
  travelStart: number;
  arriveEnd: number;
  morphStart: number;
  morphEnd: number;
  releaseStart: number;
  releaseEnd: number;
}> = [
  {
    travelStart: 0.3,
    arriveEnd: 0.48,
    morphStart: 0.52,
    morphEnd: 0.67,
    releaseStart: 0.72,
    releaseEnd: 0.89,
  },
  {
    travelStart: 0.32,
    arriveEnd: 0.5,
    morphStart: 0.56,
    morphEnd: 0.71,
    releaseStart: 0.75,
    releaseEnd: 0.91,
  },
  {
    travelStart: 0.34,
    arriveEnd: 0.52,
    morphStart: 0.6,
    morphEnd: 0.75,
    releaseStart: 0.78,
    releaseEnd: 0.94,
  },
];

interface CachedRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function computeCardMissionInto(
  out: CubeMissionControl,
  p: number,
  cardIndex: 0 | 1 | 2,
  rect: CachedRect | null,
  scrollYForUnpinned: number,
  winW: number,
  winH: number
): CubeMissionControl {
  const cfg = CARD_PHASE_WINDOWS[cardIndex];
  const cubeSize = winW < 768 ? 36 : 48;

  const arrive = smootherstep(cfg.travelStart, cfg.arriveEnd, p);
  const align = smootherstep(cfg.travelStart + 0.06, cfg.arriveEnd + 0.02, p);
  const expand = smootherstep(cfg.morphStart, cfg.morphEnd, p);
  const textIn = smootherstep(cfg.morphStart + 0.08, cfg.morphEnd + 0.03, p);
  const release = smootherstep(cfg.releaseStart, cfg.releaseEnd, p);

  const handoffOut = smootherstep(0.22, 0.56, expand);
  const releaseIn = smootherstep(0.08, 0.36, release);
  const opacity =
    expand < 0.005 ? 1 : release > 0.01 ? releaseIn : 1 - handoffOut;

  const glow =
    smootherstep(cfg.travelStart, cfg.travelStart + 0.08, p) *
    (1 - smootherstep(cfg.morphStart + 0.14, cfg.releaseStart + 0.1, p));

  const fallbackX = winW * 0.62;
  const fallbackY = winH * (0.36 + cardIndex * 0.16);
  const baseX = rect ? rect.left + cubeSize * 0.5 : fallbackX;
  const baseY = rect
    ? rect.top - scrollYForUnpinned + rect.height * 0.5
    : fallbackY;

  const driftOffsetX = winW >= 1024 ? -28 : -10;
  const driftOffsetY = (cardIndex - 1) * 14;
  const peelT = smootherstep(cfg.releaseStart - 0.04, cfg.releaseStart + 0.18, p);

  const rawSx = lerp(baseX, baseX + driftOffsetX, peelT);
  const rawSy = lerp(baseY, baseY + driftOffsetY, peelT);
  const pad = cubeSize * 0.5 + 8;

  out.weight = arrive * (1 - release);
  out.align = align * (1 - release);
  out.glow = glow;
  out.opacity = opacity;
  out.expand = expand;
  out.textIn = textIn;
  out.targetSx = Math.min(winW - pad, Math.max(pad, rawSx));
  out.targetSy = Math.min(winH - pad, Math.max(64, rawSy));
  out.targetWz = lerp(0, -110, release);
  out.targetSize = cubeSize;
  return out;
}

interface DomCache {
  heroLayer: HTMLElement | null;
  heroContent: HTMLElement | null;
  dragBadge: HTMLElement | null;
  aboutLayer: HTMLElement | null;
  aboutHeader: HTMLElement | null;
  bio: HTMLElement | null;
  statements: [HTMLElement | null, HTMLElement | null, HTMLElement | null];
  slots: [HTMLElement | null, HTMLElement | null, HTMLElement | null];
  blooms: [HTMLElement | null, HTMLElement | null, HTMLElement | null];
  cards: [HTMLElement | null, HTMLElement | null, HTMLElement | null];
  contents: [HTMLElement | null, HTMLElement | null, HTMLElement | null];
}

const domCache: DomCache = {
  heroLayer: null,
  heroContent: null,
  dragBadge: null,
  aboutLayer: null,
  aboutHeader: null,
  bio: null,
  statements: [null, null, null],
  slots: [null, null, null],
  blooms: [null, null, null],
  cards: [null, null, null],
  contents: [null, null, null],
};

function resolveEl(
  cached: HTMLElement | null,
  finder: () => HTMLElement | null
): HTMLElement | null {
  if (cached && cached.isConnected) return cached;
  return finder();
}

function getDomCache(): DomCache {
  domCache.heroLayer = resolveEl(domCache.heroLayer, () =>
    document.getElementById("hero-stage-layer")
  );
  domCache.heroContent = resolveEl(domCache.heroContent, () =>
    document.getElementById("hero-story-content")
  );
  domCache.dragBadge = resolveEl(domCache.dragBadge, () =>
    document.getElementById("hero-drag-badge")
  );
  domCache.aboutLayer = resolveEl(domCache.aboutLayer, () =>
    document.getElementById("about-stage-layer")
  );
  domCache.aboutHeader = resolveEl(domCache.aboutHeader, () =>
    document.querySelector<HTMLElement>("[data-about-header]")
  );
  domCache.bio = resolveEl(domCache.bio, () =>
    document.querySelector<HTMLElement>("[data-about-bio]")
  );

  for (const idx of [0, 1, 2] as const) {
    domCache.statements[idx] = resolveEl(domCache.statements[idx], () =>
      document.querySelector<HTMLElement>(`[data-story-statement="${idx}"]`)
    );
    domCache.slots[idx] = resolveEl(domCache.slots[idx], () =>
      document.querySelector<HTMLElement>(`[data-about-card-slot="${idx}"]`)
    );
    domCache.blooms[idx] = resolveEl(domCache.blooms[idx], () =>
      document.querySelector<HTMLElement>(`[data-about-card-bloom="${idx}"]`)
    );
    domCache.cards[idx] = resolveEl(domCache.cards[idx], () =>
      document.querySelector<HTMLElement>(`[data-about-card="${idx}"]`)
    );
    domCache.contents[idx] = resolveEl(domCache.contents[idx], () =>
      document.querySelector<HTMLElement>(`[data-about-card-content="${idx}"]`)
    );
  }

  return domCache;
}

// Cached document-level layout geometry refreshed only on mount/resize/ScrollTrigger refresh
let layoutCacheDirty = true;
let cachedWinW = 0;
let cachedWinH = 0;
let cachedAboutDocTop = 900;
let cachedLastSlotDocBottom = 1600;
const cachedSlotRects: [CachedRect | null, CachedRect | null, CachedRect | null] =
  [null, null, null];

export function invalidateHeroAboutLayoutCache(): void {
  layoutCacheDirty = true;
}

function refreshLayoutCacheIfNeeded(
  els: DomCache,
  winW: number,
  winH: number
): void {
  if (!layoutCacheDirty && winW === cachedWinW && winH === cachedWinH) {
    return;
  }

  const currentScrollY =
    window.scrollY || document.documentElement.scrollTop || 0;
  const aboutRef = els.aboutLayer ?? document.getElementById("about");
  const aboutLayerEl =
    els.aboutLayer ?? document.getElementById("about-stage-layer");
  const layerRect = aboutLayerEl ? aboutLayerEl.getBoundingClientRect() : null;

  cachedAboutDocTop = aboutRef
    ? aboutRef.getBoundingClientRect().top + currentScrollY
    : Math.max(520, winH);

  const isPinnedLayout =
    activePinRange !== null && winW >= 768 && winH >= 440;

  for (const idx of [0, 1, 2] as const) {
    const slot = els.slots[idx];
    if (!slot) {
      cachedSlotRects[idx] = null;
      continue;
    }
    const r = slot.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) {
      continue;
    }
    // Measure relative to #about-stage-layer when pinned so scroll/unpin offset never corrupts card Y
    cachedSlotRects[idx] =
      isPinnedLayout && layerRect && layerRect.height > 100
        ? {
            left: r.left - layerRect.left,
            top: r.top - layerRect.top,
            width: r.width,
            height: r.height,
          }
        : {
            left: r.left,
            top: r.top + currentScrollY,
            width: r.width,
            height: r.height,
          };
  }

  const lastSlot = els.slots[2];
  cachedLastSlotDocBottom = lastSlot
    ? lastSlot.getBoundingClientRect().bottom + currentScrollY
    : cachedAboutDocTop + winH * 0.7;

  cachedWinW = winW;
  cachedWinH = winH;
  layoutCacheDirty = false;
}

// Reusable scratch state returned cleanly each frame with zero heap allocation
function makeDefaultMission(): CubeMissionControl {
  return {
    weight: 0,
    align: 0,
    glow: 0,
    opacity: 1,
    expand: 0,
    textIn: 0,
    targetSx: 0,
    targetSy: 0,
    targetWz: 0,
    targetSize: 48,
  };
}

const sharedState: HeroAboutProgressState = {
  p: 0,
  pinned: false,
  heroOut: 0,
  badgeOut: 0,
  aboutLayerIn: 0,
  aboutHeaderIn: 0,
  bioIn: 0,
  statementIns: [0, 0, 0],
  missions: [
    makeDefaultMission(),
    makeDefaultMission(),
    makeDefaultMission(),
  ],
};

// Dirty-checking cache prevents redundant CSS style writes during steady frames
const lastDomState = {
  pHeader: -1,
  pCards: -1,
  pinned: false,
  settledDone: false,
};

/**
 * Pure computational evaluation usable in headless unit verification as well
 * as inside the live rAF pipeline.
 */
export function computeTimelineProgress(
  pHeader: number,
  pCards: number,
  pinned: boolean,
  slotRects: [CachedRect | null, CachedRect | null, CachedRect | null],
  winW: number,
  winH: number
): HeroAboutProgressState {
  sharedState.p = pHeader;
  sharedState.pinned = pinned;
  sharedState.heroOut = smootherstep(0.16, 0.34, pHeader);
  sharedState.badgeOut = smootherstep(0.05, 0.17, pHeader);
  sharedState.aboutLayerIn = pinned ? smootherstep(0.24, 0.38, pHeader) : 1;
  sharedState.aboutHeaderIn = smootherstep(0.24, 0.39, pHeader);
  sharedState.statementIns[0] = smootherstep(0.38, 0.5, pHeader);
  sharedState.statementIns[1] = smootherstep(0.5, 0.63, pHeader);
  sharedState.statementIns[2] = smootherstep(0.62, 0.75, pHeader);
  sharedState.bioIn = smootherstep(0.65, 0.81, pHeader);

  computeCardMissionInto(
    sharedState.missions[0],
    pCards,
    0,
    slotRects[0],
    0,
    winW,
    winH
  );
  computeCardMissionInto(
    sharedState.missions[1],
    pCards,
    1,
    slotRects[1],
    0,
    winW,
    winH
  );
  computeCardMissionInto(
    sharedState.missions[2],
    pCards,
    2,
    slotRects[2],
    0,
    winW,
    winH
  );

  return sharedState;
}

/**
 * Applies scroll-synchronized Hero/About & card FLIP styles using cached DOM
 * bounds and dirty checks (zero per-frame getBoundingClientRect calls).
 */
export function syncHeroAboutTransition(
  scrollY: number,
  rawScrollY: number,
  winW: number,
  winH: number,
  reducedMotion: boolean,
  force = false
): HeroAboutProgressState {
  const els = getDomCache();
  const layoutChanged = layoutCacheDirty || winW !== cachedWinW || winH !== cachedWinH;
  refreshLayoutCacheIfNeeded(els, winW, winH);

  const usePinned = activePinRange !== null && winW >= 768 && winH >= 440;

  let pHeader = 0;
  let pCards = 0;

  if (usePinned && activePinRange) {
    const span = Math.max(1, activePinRange.end - activePinRange.start);
    pHeader = clamp01((scrollY - activePinRange.start) / span);
    pCards = pHeader;
  } else {
    const headerEnd = Math.max(420, cachedAboutDocTop - Math.round(winH * 0.04));
    const cardsEnd = Math.max(
      headerEnd,
      cachedLastSlotDocBottom - Math.round(winH * 0.8)
    );
    pHeader = clamp01(scrollY / headerEnd);
    pCards = clamp01(scrollY / cardsEnd);
  }

  sharedState.p = pHeader;
  sharedState.pinned = usePinned;
  sharedState.heroOut = smootherstep(0.16, 0.34, pHeader);
  sharedState.badgeOut = smootherstep(0.05, 0.17, pHeader);
  sharedState.aboutLayerIn = usePinned ? smootherstep(0.24, 0.38, pHeader) : 1;
  sharedState.aboutHeaderIn = smootherstep(0.24, 0.39, pHeader);
  sharedState.statementIns[0] = smootherstep(0.38, 0.5, pHeader);
  sharedState.statementIns[1] = smootherstep(0.5, 0.63, pHeader);
  sharedState.statementIns[2] = smootherstep(0.62, 0.75, pHeader);
  sharedState.bioIn = smootherstep(0.65, 0.81, pHeader);

  const unpinnedOffset = usePinned ? 0 : rawScrollY;
  computeCardMissionInto(
    sharedState.missions[0],
    pCards,
    0,
    cachedSlotRects[0],
    unpinnedOffset,
    winW,
    winH
  );
  computeCardMissionInto(
    sharedState.missions[1],
    pCards,
    1,
    cachedSlotRects[1],
    unpinnedOffset,
    winW,
    winH
  );
  computeCardMissionInto(
    sharedState.missions[2],
    pCards,
    2,
    cachedSlotRects[2],
    unpinnedOffset,
    winW,
    winH
  );

  // Skip DOM writes when progress hasn't moved and section is settled
  const isSettled = pHeader >= 0.995 && pCards >= 0.995;
  if (
    !force && !layoutChanged &&
    ((isSettled && lastDomState.settledDone) ||
      (Math.abs(pHeader - lastDomState.pHeader) < 1e-4 &&
        Math.abs(pCards - lastDomState.pCards) < 1e-4 &&
        usePinned === lastDomState.pinned))
  ) {
    return sharedState;
  }

  lastDomState.pHeader = pHeader;
  lastDomState.pCards = pCards;
  lastDomState.pinned = usePinned;
  lastDomState.settledDone = isSettled;

  const slidePx = reducedMotion ? 6 : 18;
  const heroLiftPx = reducedMotion ? 6 : 22;

  if (els.heroLayer && usePinned) {
    const heroOpacity = 1 - sharedState.heroOut;
    els.heroLayer.style.opacity = heroOpacity.toFixed(3);
    els.heroLayer.style.pointerEvents =
      sharedState.heroOut < 0.7 ? "auto" : "none";
  } else if (els.heroLayer) {
    els.heroLayer.style.opacity = "";
    els.heroLayer.style.pointerEvents = "";
  }

  if (els.heroContent) {
    if (usePinned) {
      els.heroContent.style.opacity = "1";
      els.heroContent.style.transform = `translate3d(0,${(-heroLiftPx * sharedState.heroOut).toFixed(1)}px,0)`;
      els.heroContent.style.pointerEvents =
        sharedState.heroOut < 0.7 ? "auto" : "none";
    } else {
      const heroOpacity = 1 - sharedState.heroOut;
      els.heroContent.style.opacity = heroOpacity.toFixed(3);
      els.heroContent.style.transform = `translate3d(0,${(-heroLiftPx * sharedState.heroOut).toFixed(1)}px,0)`;
      els.heroContent.style.pointerEvents =
        sharedState.heroOut < 0.7 ? "auto" : "none";
    }
  }

  if (els.dragBadge) {
    const badgeOpacity = 1 - sharedState.badgeOut;
    els.dragBadge.style.opacity = badgeOpacity.toFixed(3);
    els.dragBadge.style.transform = `translate3d(0,${(-8 * sharedState.badgeOut).toFixed(1)}px,0)`;
  }

  if (els.aboutLayer) {
    if (usePinned) {
      els.aboutLayer.style.opacity = sharedState.aboutLayerIn.toFixed(3);
      els.aboutLayer.style.pointerEvents =
        sharedState.aboutLayerIn > 0.35 ? "auto" : "none";
    } else {
      els.aboutLayer.style.opacity = "1";
      els.aboutLayer.style.pointerEvents = "auto";
    }
  }

  if (els.aboutHeader) {
    els.aboutHeader.style.opacity = sharedState.aboutHeaderIn.toFixed(3);
    els.aboutHeader.style.transform = `translate3d(0,${(slidePx * 0.7 * (1 - sharedState.aboutHeaderIn)).toFixed(1)}px,0)`;
  }

  for (const idx of [0, 1, 2] as const) {
    const el = els.statements[idx];
    if (!el) continue;
    const progress = sharedState.statementIns[idx];
    el.style.opacity = progress.toFixed(3);
    el.style.transform = `translate3d(0,${(slidePx * (1 - progress)).toFixed(1)}px,0)`;
  }

  if (els.bio) {
    els.bio.style.opacity = sharedState.bioIn.toFixed(3);
    els.bio.style.transform = `translate3d(0,${(slidePx * 0.8 * (1 - sharedState.bioIn)).toFixed(1)}px,0)`;
    els.bio.style.pointerEvents = sharedState.bioIn > 0.15 ? "auto" : "none";
  }

  for (const idx of [0, 1, 2] as const) {
    const mission = sharedState.missions[idx];
    const cardEl = els.cards[idx];
    const bloomEl = els.blooms[idx];
    const contentEl = els.contents[idx];
    const rect = cachedSlotRects[idx];
    if (!cardEl) continue;

    const e = mission.expand;
    const txt = mission.textIn;
    const boxSize = mission.targetSize;

    if (e <= 0.002) {
      cardEl.style.opacity = "0";
      cardEl.style.pointerEvents = "none";
      cardEl.style.clipPath = "";
      if (bloomEl) bloomEl.style.display = "none";
      if (contentEl) {
        contentEl.style.opacity = "0";
        contentEl.style.transform = "translate3d(0,4px,0)";
      }
      continue;
    }

    if (e >= 0.998 || !rect) {
      cardEl.style.opacity = e >= 0.998 ? "1" : e.toFixed(3);
      cardEl.style.backgroundColor = "";
      cardEl.style.borderColor = "";
      cardEl.style.boxShadow = "";
      cardEl.style.clipPath = "";
      cardEl.style.pointerEvents = e > 0.4 ? "auto" : "none";
      if (bloomEl) bloomEl.style.display = "none";
      if (contentEl) {
        contentEl.style.opacity = e >= 0.998 ? "1" : txt.toFixed(3);
        contentEl.style.transform = "";
      }
      continue;
    }

    const curW = lerp(boxSize, rect.width, e);
    const curH = lerp(boxSize, rect.height, e);
    const insetRightPct = clamp01(1 - curW / Math.max(rect.width, 1)) * 100;
    const insetVertPct = clamp01((1 - curH / Math.max(rect.height, 1)) * 0.5) * 100;
    const radius = lerp(12, 16, e);
    const handoffAlpha = smootherstep(0, 0.16, e);
    const mintMix = 1 - smootherstep(0.55, 0.96, e);

    cardEl.style.opacity = "1";
    cardEl.style.backgroundColor = "transparent";
    cardEl.style.borderColor = "transparent";
    cardEl.style.boxShadow = "none";
    cardEl.style.clipPath = `inset(${insetVertPct.toFixed(2)}% ${insetRightPct.toFixed(2)}% ${insetVertPct.toFixed(2)}% 0% round ${radius.toFixed(1)}px)`;
    cardEl.style.pointerEvents = e > 0.5 ? "auto" : "none";

    if (bloomEl) {
      bloomEl.style.display = "block";
      bloomEl.style.opacity = handoffAlpha.toFixed(3);
      bloomEl.style.width = `${curW.toFixed(1)}px`;
      bloomEl.style.height = `${curH.toFixed(1)}px`;
      bloomEl.style.borderRadius = `${radius.toFixed(1)}px`;
      bloomEl.style.borderWidth = `${lerp(2, 1, e).toFixed(2)}px`;
      bloomEl.style.backgroundColor = "#FFFFFF";
      bloomEl.style.borderColor =
        mintMix > 0.08
          ? `rgba(16, 185, 129, ${(0.28 + 0.52 * mintMix).toFixed(3)})`
          : "#E6E6E6";
      bloomEl.style.boxShadow =
        mintMix > 0.08
          ? `0 12px 32px rgba(16, 185, 129, ${(0.14 * mintMix).toFixed(3)})`
          : "none";
    }

    if (contentEl) {
      contentEl.style.opacity = txt.toFixed(3);
      contentEl.style.transform = `translate3d(${lerp(-8, 0, txt).toFixed(1)}px,0,0)`;
    }
  }

  return sharedState;
}
