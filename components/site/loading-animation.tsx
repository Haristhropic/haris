"use client";

/**
 * LoadingAnimation — only the figure.
 * A pixel human drawn procedurally per frame in fixed side profile,
 * following the classic walk cycle (Contact -> Down -> Passing -> Up):
 * pendulum thighs, knees that bend only during swing-through, feet that
 * plant flat then roll to toe-off, counter-rotating hips/shoulders, arm
 * swing opposite the same-side leg, and hip bob lowest at contact and
 * highest at passing. One full cycle takes ~1s (two steps per second).
 * Pixels start scattered, assemble into the figure, then it walks until
 * `duration` elapses and `onComplete` fires.
 */
import * as React from "react";

export interface LoadingAnimationProps {
  /** Total animation time in ms (assemble + turn). Default 1600. */
  duration?: number;
  /** Pixel fill colour. Default #171717 (site ink). */
  color?: string;
  /** Fired once when the animation completes. */
  onComplete?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const W = 20;
const H = 30;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function segDist(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1e-6;
  const t = clamp01(((px - x1) * dx + (py - y1) * dy) / len2);
  const cx = x1 + dx * t, cy = y1 + dy * t;
  return Math.hypot(px - cx, py - cy);
}
type Pt = {x: number; y: number};

/** Joint at angle `ang` (radians from straight down, + = forward) and length `len` from (cx, cy). */
function joint(cx: number, cy: number, len: number, ang: number): Pt {
  return {x: cx + len * Math.sin(ang), y: cy + len * Math.cos(ang)};
}

function limb(x: number, y: number, x1: number, y1: number, x2: number, y2: number, w: number) {
  return segDist(x + 0.5, y + 0.5, x1, y1, x2, y2) < w;
}

/** Is grid point (x,y) inside the walking figure at gait phase `turn`
 *  (turn advances 1 per half-cycle; phi = turn * PI, 0 = left contact). */
function isOn(x: number, y: number, turn: number) {
  const ph = turn * Math.PI;
  const px = x + 0.5, py = y + 0.5;

  // Vertical bob: lowest at double support (contact), highest at passing.
  const bob = 0.8 * Math.abs(Math.sin(ph));
  const hipCx = 9.8 + 0.4 * Math.sin(ph);
  const hipY = 15.5 - bob;
  // Shoulders counter-rotate against the hips, with a slight forward lean.
  const shCx = 10.9 + 0.7 * Math.sin(ph + Math.PI);
  const shY = hipY - 7.5;
  const hipHalf = 1.9, shHalf = 2.4;

  // Head + neck (slight counter-bob against the hips).
  const headCx = shCx + 0.5, headCy = shY - 4.6 + 0.25 * Math.sin(2 * ph + 1);
  const ex = (px - headCx) / 1.9, ey = (py - headCy) / 2.5;
  if (ex * ex + ey * ey <= 1) return true;
  if (limb(x, y, headCx - 0.2, headCy + 1.6, shCx, shY + 0.4, 1.0)) return true;

  // Torso: tapered quad hip->shoulder with a waist pinch mid-way.
  if (py >= shY && py <= hipY + 1) {
    const t = Math.min(1, Math.max(0, (py - shY) / (hipY - shY)));
    const cxx = lerp(shCx, hipCx, t);
    const half = lerp(shHalf, hipHalf, t) - 0.3 * Math.sin(Math.PI * t);
    if (Math.abs(px - cxx) <= half) return true;
  }

  // Pelvis bar between the hip joints.
  if (limb(x, y, hipCx - 1.6, hipY + 0.2, hipCx + 1.6, hipY + 0.2, 1.35)) return true;

  // Legs: thigh swings as a pendulum; knee bends only during swing-through
  // (peaking at passing); foot plants flat, then rolls to toe-off.
  for (const side of [0, Math.PI]) {
    const a = ph + side;
    const thigh = 0.52 * Math.cos(a);
    const bend = 1.05 * Math.pow(Math.max(0, Math.sin(a - Math.PI)), 1.3);
    const shin = thigh - bend;
    const hipJ = {x: hipCx + (side === 0 ? -0.8 : 0.8), y: hipY + 0.4};
    const knee = joint(hipJ.x, hipJ.y, 7, thigh);
    const ankle = joint(knee.x, knee.y, 6.5, shin);
    const toeOff = Math.pow(Math.max(0, -Math.cos(a)), 2);
    const toe = {x: ankle.x + 2 * (1 - 0.45 * toeOff), y: ankle.y + 1.1 * toeOff};
    if (limb(x, y, hipJ.x, hipJ.y, knee.x, knee.y, 1.2)) return true;
    if (limb(x, y, knee.x, knee.y, ankle.x, ankle.y, 0.95)) return true;
    if (limb(x, y, ankle.x, ankle.y, toe.x, toe.y, 0.75)) return true;
  }

  // Arms: swing opposite the same-side leg, elbow held in a soft bend.
  for (const side of [0, Math.PI]) {
    const a = ph + side;
    const upper = -0.45 * Math.cos(a);
    const fore = upper + 0.55 + 0.25 * Math.sin(a);
    const shJ = {x: shCx + (side === 0 ? -0.9 : 0.9), y: shY + 0.6};
    const elbow = joint(shJ.x, shJ.y, 5.5, upper);
    const hand = joint(elbow.x, elbow.y, 5, fore);
    if (limb(x, y, shJ.x, shJ.y, elbow.x, elbow.y, 0.9)) return true;
    if (limb(x, y, elbow.x, elbow.y, hand.x, hand.y, 0.8)) return true;
  }

  return false;
}

export function LoadingAnimation({duration = 1600, color = "#171717", onComplete, className, style}: LoadingAnimationProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const doneRef = React.useRef(onComplete);
  doneRef.current = onComplete;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let alive = true;
    let fired = false;
    let cell = 12;
    let drawW = 0;
    let drawH = 0;

    const fit = () => {
      const cssW = wrap.clientWidth || 240;
      cell = Math.max(4, Math.floor(cssW / W));
      drawW = cell * W;
      drawH = cell * H;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(drawW * dpr);
      canvas.height = Math.round(drawH * dpr);
      canvas.style.width = `${drawW}px`;
      canvas.style.height = `${drawH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(fit) : null;
    ro?.observe(wrap);

    const start = performance.now();
    const frame = (now: number) => {
      if (!alive) return;
      const elapsed = now - start;
      const p = clamp01(elapsed / duration);
      const assemble = clamp01(p / 0.4);
      const turn = p > 0.32 ? (elapsed - duration * 0.32) / 500 : 0;

      ctx.clearRect(0, 0, drawW, drawH);
      ctx.fillStyle = color;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (!isOn(x, y, turn)) continue;
          const h = hash(x, y);
          const local = clamp01(assemble * 1.35 - h * 0.35);
          const ease = local * local * (3 - 2 * local);
          const ang = h * Math.PI * 2;
          const dist = (1 - ease) * cell * (2 + h * 7);
          const px = x * cell + Math.cos(ang) * dist;
          const py = y * cell + Math.sin(ang) * dist;
          const size = cell * (1 - ease * 0.3);
          ctx.globalAlpha = 0.15 + 0.85 * ease;
          ctx.fillRect(px + (cell - size) / 2, py + (cell - size) / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;

      if (p < 1) {
        raf = requestAnimationFrame(frame);
      } else if (!fired) {
        fired = true;
        doneRef.current?.();
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [duration, color]);

  return (
    <div ref={wrapRef} className={className} style={{width: "min(240px, 62vw)", ...style}}>
      <canvas ref={canvasRef} role="img" aria-label="Loading" style={{display: "block", margin: "0 auto"}} />
    </div>
  );
}

export default LoadingAnimation;
