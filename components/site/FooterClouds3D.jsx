"use client";
// Massive interactive 3D clouds for the footer (Three.js sprite puffs):
// - huge cumulus formation spanning the footer top, layered white tops over
//   shaded bases for volume; slow drift + bobbing per puff
// - follows the cursor with parallax tilt, and can be dragged (springs back)
// - tap/click the clouds 3 times -> storm mode (grey, heavier); 3 more -> clear
// Falls back to the previous SVG FooterCloud when WebGL is unavailable.
import {useEffect, useRef, useState} from "react";
import FooterCloud from "./FooterCloud";

// Billowy puff texture: fBm value noise shaped by an elliptical falloff, so
// edges are irregular like a real cloud instead of perfect soft circles.
function puffTexture(THREE, seedStart) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const img = g.createImageData(S, S);
  let seed = seedStart;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const octaves = [[4, 0.5], [8, 0.3], [16, 0.18], [32, 0.1]].map(([n, a]) => {
    const grid = Array.from({length: (n + 1) * (n + 1)}, rand);
    return {n, a, grid};
  });
  const sample = (o, u, v) => {
    const x = u * o.n, y = v * o.n;
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const w = o.n + 1;
    const v00 = o.grid[yi * w + xi], v10 = o.grid[yi * w + xi + 1];
    const v01 = o.grid[(yi + 1) * w + xi], v11 = o.grid[(yi + 1) * w + xi + 1];
    return (v00 + (v10 - v00) * sx) * (1 - sy) + (v01 + (v11 - v01) * sx) * sy;
  };
  for (let py = 0; py < S; py++) {
    for (let px = 0; px < S; px++) {
      const u = px / S, v = py / S;
      const dx = (u - 0.5) * 2, dy = (v - 0.52) * 2;
      const d = Math.sqrt(dx * dx * 0.72 + dy * dy * 1.25);
      let n = 0;
      for (const o of octaves) n += sample(o, u, v) * o.a;
      const edge = THREE.MathUtils.clamp((1 - d) / 0.55 + (n - 0.5) * 1.15, 0, 1);
      const border = THREE.MathUtils.clamp((1 - Math.max(Math.abs(dx), Math.abs(dy))) / 0.3, 0, 1);
      const a = edge * edge * (3 - 2 * edge) * border;
      const i = (py * S + px) * 4;
      img.data[i] = 255; img.data[i + 1] = 255; img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 235);
    }
  }
  g.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}

export default function FooterClouds3D() {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // three.js (~350KB) is dynamically imported only when the footer is
    // near the viewport, keeping it out of the initial bundle entirely.
    let cancelled = false;
    let cleanup;
    const init = async () => {
    let THREE;
    try {
      THREE = await import("three");
    } catch {
      if (!cancelled) setFailed(true);
      return;
    }
    if (cancelled) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, powerPreference: "high-performance"});
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 120);
    camera.position.set(0, 0, 13);

    const texes = [puffTexture(THREE, 11), puffTexture(THREE, 733), puffTexture(THREE, 3911)];
    // White tops + shaded bases (the volume trick: darker layer sits lower).
    const whiteMats = [0.16, 0.22, 0.3].map((opacity, i) =>
      new THREE.SpriteMaterial({map: texes[i], transparent: true, opacity, depthWrite: false, color: 0xffffff}));
    const shadeMats = [0.2, 0.28].map((opacity, i) =>
      new THREE.SpriteMaterial({map: texes[i], transparent: true, opacity, depthWrite: false, color: 0xa9aeb6}));
    const group = new THREE.Group();
    scene.add(group);
    const puffs = [];
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const addPuff = (mat, bx, by, bz, s) => {
      const m = new THREE.Sprite(mat);
      m.scale.set(s * 1.22, s, 1);
      m.position.set(bx, by, bz);
      m.material = mat;
      group.add(m);
      puffs.push({m, bx, by, baseScaleY: s, phase: rand() * Math.PI * 2, speed: 0.16 + rand() * 0.3});
      return m;
    };
    // One readable cloud: wide bank, bumpy crest, lobes hanging below —
    // sized to sit fully inside the frame with margin around the silhouette.
    for (let i = 0; i < 26; i++) {
      const bx = ((rand() + rand() + rand()) / 3 - 0.5) * 11;
      const by = 1.1 - Math.abs(bx) * 0.14 + (rand() - 0.5) * 1.1;
      const bz = -3 + rand() * 5;
      const s = 2.4 + rand() * 1.8;
      addPuff(whiteMats[i % 3], bx, by, bz, s);
      if (i % 5 < 2) addPuff(shadeMats[i % 2], bx + (rand() - 0.5), by - s * 0.2, bz - 0.4, s * 1.1);
    }
    for (let i = 0; i < 10; i++) {
      const bx = ((rand() + rand()) / 2 - 0.5) * 16;
      const by = 2.0 - Math.abs(bx) * 0.14 + rand() * 0.5;
      addPuff(whiteMats[i % 3], bx, by, -1 + rand() * 3, 1.8 + rand() * 1.2);
    }
    // Hanging lobes: short columns descending from the underside, darker downward.
    const lobeCols = [-3.4, -1.2, 1.2, 3.4];
    lobeCols.forEach((colX, ci) => {
      for (let k = 0; k < 2; k++) {
        const bx = colX + (rand() - 0.5) * 0.9;
        const by = 0.2 - k * 1.15 + (rand() - 0.5) * 0.4;
        const s = 2.8 - k * 0.5;
        const mat = k === 1 ? shadeMats[(ci + k) % 2] : whiteMats[(ci + 1) % 3];
        addPuff(mat, bx, by, -1.5 + rand() * 3, s);
      }
    });

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const state = {
      nx: 0, ny: 0,
      dragX: 0, dragY: 0,
      dragging: false, startX: 0, startY: 0, downX: 0, downY: 0, downT: 0,
      taps: 0, storm: false, visible: true,
    };
    const onMove = (e) => {
      state.nx = (e.clientX / window.innerWidth) * 2 - 1;
      state.ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (state.dragging) {
        state.dragX = THREE.MathUtils.clamp(state.dragX + (e.clientX - state.startX) * 0.012, -1.6, 1.6);
        state.dragY = THREE.MathUtils.clamp(state.dragY - (e.clientY - state.startY) * 0.008, -0.6, 0.6);
        state.startX = e.clientX;
        state.startY = e.clientY;
      }
    };
    const onDown = (e) => {
      state.dragging = true;
      state.startX = state.downX = e.clientX;
      state.startY = state.downY = e.clientY;
      state.downT = performance.now();
      host.setPointerCapture?.(e.pointerId);
    };
    const onUp = (e) => {
      const moved = Math.hypot(e.clientX - state.downX, e.clientY - state.downY);
      state.dragging = false;
      if (moved < 6 && performance.now() - state.downT < 450) {
        state.taps += 1;
        if (state.taps >= 3) { state.taps = 0; state.storm = !state.storm; }
      }
    };
    window.addEventListener("pointermove", onMove, {passive: true});
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);

    const io = new IntersectionObserver(([entry]) => { state.visible = entry.isIntersecting; }, {threshold: 0.02});
    io.observe(host);

    const CLEAR_W = new THREE.Color(0xffffff), CLEAR_S = new THREE.Color(0xa9aeb6);
    const STORM_W = new THREE.Color(0x585d66), STORM_S = new THREE.Color(0x2f333a);
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      if (!state.visible || document.hidden) return;
      const t = clock.getElapsedTime();
      if (!reduced) {
        group.rotation.y += ((state.nx * 0.12) - group.rotation.y) * 0.045;
        group.rotation.x += ((-state.ny * 0.07) - group.rotation.x) * 0.045;
        const drift = state.storm ? 0.5 : 1;
        for (const p of puffs) {
          p.m.position.y = p.by + Math.sin(t * p.speed * drift + p.phase) * 0.22;
          p.m.position.x = p.bx + Math.sin(t * p.speed * 0.55 * drift + p.phase) * 0.3;
        }
      }
      if (!state.dragging) { state.dragX *= 0.95; state.dragY *= 0.95; }
      group.position.x = 0.4 + state.dragX;
      group.position.y = state.dragY;
      whiteMats.forEach((mat, i) => {
        mat.color.lerp(state.storm ? STORM_W : CLEAR_W, 0.045);
        const base = [0.16, 0.22, 0.3][i] + (state.storm ? 0.14 : 0);
        mat.opacity += (base - mat.opacity) * 0.05;
      });
      shadeMats.forEach((mat, i) => {
        mat.color.lerp(state.storm ? STORM_S : CLEAR_S, 0.045);
        const base = [0.2, 0.28][i] + (state.storm ? 0.16 : 0);
        mat.opacity += (base - mat.opacity) * 0.05;
      });
      renderer.render(scene, camera);
    });

    cleanup = () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
      ro.disconnect();
      io.disconnect();
      [...whiteMats, ...shadeMats].forEach((m) => m.dispose());
      texes.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    };
    const gate = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { gate.disconnect(); init(); }
    }, {rootMargin: "600px"});
    gate.observe(host);
    return () => { cancelled = true; gate.disconnect(); cleanup?.(); };
  }, []);

  if (failed) return <FooterCloud />;
  return <div ref={hostRef} className="cloud3d" role="img" aria-label="Clouds — drag to move them, tap three times for stormy weather" />;
}
