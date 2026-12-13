"use client";

/**
 * LoadingAnimation — only the figure.
 * A pixel human drawn procedurally per frame in fixed side profile:
 * legs stride alternately, arms swing opposite the legs, knees bend and
 * the body bobs with the gait — walking in place, no turning.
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

/** Is grid point (x,y) inside the walking figure at gait phase `turn`? Fixed side profile, walking in place. */
function isOn(x: number, y: number, turn: number) {
  const facing = 1; // always profile, facing right
  const squeeze = 0.32; // constant profile width — no turning
  const gait = Math.sin(turn * Math.PI); // stride cycle
  const bob = Math.abs(Math.sin(turn * Math.PI)) * 0.35;
  const lean = facing * 1.05;

  const headCx = 9.5 + lean * 0.75;
  const headCy = 3.1 - bob * 0.4;
  const headRx = 2.7 * squeeze + 0.7;
  const headRy = 3.0;

  const shoulderY = 7.7 - bob * 0.3;
  const hipY = 15.2;
  const shoulderHalf = 3.1 * squeeze + 0.9;
  const hipHalf = 2.1 * squeeze + 0.8;
  const torsoCx = 9.5 + lean * 0.45;

  const swing = gait * (1.5 * squeeze + 0.8); // arm swing, opposite to same-side leg
  const shL: Pt = {x: torsoCx - shoulderHalf, y: shoulderY};
  const shR: Pt = {x: torsoCx + shoulderHalf, y: shoulderY};
  const handL: Pt = {x: shL.x + swing - facing * 0.3, y: 14.1 - bob * 0.3};
  const handR: Pt = {x: shR.x - swing - facing * 0.3, y: 14.1 - bob * 0.3};
  const elL: Pt = {x: (shL.x + handL.x) / 2 - 0.45 * squeeze - facing * 0.25, y: (shL.y + handL.y) / 2};
  const elR: Pt = {x: (shR.x + handR.x) / 2 + 0.45 * squeeze - facing * 0.25, y: (shR.y + handR.y) / 2};

  const stride = gait * (1.9 * squeeze + facing * 1.5);
  const hipL: Pt = {x: torsoCx - hipHalf * 0.55, y: hipY};
  const hipR: Pt = {x: torsoCx + hipHalf * 0.55, y: hipY};
  const footL: Pt = {x: hipL.x - stride, y: 28.3};
  const footR: Pt = {x: hipR.x + stride, y: 28.3};
  const kneeBend = Math.max(0.35, Math.abs(facing)) * 1.15;
  const kneeL: Pt = {x: (hipL.x + footL.x) / 2 + facing * kneeBend, y: (hipL.y + footL.y) / 2};
  const kneeR: Pt = {x: (hipR.x + footR.x) / 2 + facing * kneeBend, y: (hipR.y + footR.y) / 2};
  const toeDir = facing >= 0 ? 1 : -1;
  const toeL: Pt = {x: footL.x + toeDir * 1.7, y: 28.9};
  const toeR: Pt = {x: footR.x + toeDir * 1.7, y: 28.9};

  const px = x + 0.5, py = y + 0.5;

  // head
  const ex = (px - headCx) / headRx, ey = (py - headCy) / headRy;
  if (ex * ex + ey * ey <= 1) return true;
  // neck
  if (py > 5.6 && py < 8 && Math.abs(px - torsoCx) < 0.85) return true;
  // torso (shoulder-to-hip trapezoid, centre drifts with the lean)
  if (py >= shoulderY && py <= hipY) {
    const t = (py - shoulderY) / (hipY - shoulderY);
    const half = lerp(shoulderHalf, hipHalf, t);
    const cx = torsoCx + lean * 0.45 * t;
    if (Math.abs(px - cx) <= half) return true;
  }
  // hips block down to mid-thigh
  if (py > hipY && py < hipY + 2.2 && Math.abs(px - (torsoCx + lean * 0.45)) <= hipHalf + 0.15) return true;
  // arms (two segments each)
  if (segDist(px, py, shL.x, shL.y, elL.x, elL.y) < 0.85) return true;
  if (segDist(px, py, elL.x, elL.y, handL.x, handL.y) < 0.72) return true;
  if (segDist(px, py, shR.x, shR.y, elR.x, elR.y) < 0.85) return true;
  if (segDist(px, py, elR.x, elR.y, handR.x, handR.y) < 0.72) return true;
  // legs (thigh + shin) and feet
  if (segDist(px, py, hipL.x, hipL.y, kneeL.x, kneeL.y) < 1.0) return true;
  if (segDist(px, py, kneeL.x, kneeL.y, footL.x, footL.y) < 0.85) return true;
  if (segDist(px, py, hipR.x, hipR.y, kneeR.x, kneeR.y) < 1.0) return true;
  if (segDist(px, py, kneeR.x, kneeR.y, footR.x, footR.y) < 0.85) return true;
  if (segDist(px, py, footL.x, footL.y, toeL.x, toeL.y) < 0.8) return true;
  if (segDist(px, py, footR.x, footR.y, toeR.x, toeR.y) < 0.8) return true;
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
      const turn = p > 0.32 ? (elapsed - duration * 0.32) / 95 : 0;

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
          const size = cell * (1 - ease * 0.55);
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
