import React, { useEffect, useRef } from 'react';
import {
  buildColorRamp,
  buildHorizonPoints,
  buildSpherePoints,
  parseHexRgb,
  smoothstep,
} from '../utils/runner';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" aria-hidden="true" className={className}>
    <circle cx="14" cy="14" r="11.5" fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="1" />
    <circle cx="9.5" cy="9" r="1.4" fill="currentColor" opacity=".85" />
    <circle cx="14" cy="7.5" r="1.6" fill="currentColor" />
    <circle cx="18.5" cy="9.5" r="1.2" fill="currentColor" opacity=".7" />
    <circle cx="8" cy="14" r="1.5" fill="currentColor" opacity=".9" />
    <circle cx="12.5" cy="13.5" r="1.8" fill="currentColor" />
    <circle cx="17" cy="13.5" r="1.5" fill="currentColor" opacity=".8" />
    <circle cx="20.5" cy="14.5" r="1" fill="currentColor" opacity=".45" />
    <circle cx="10" cy="18.5" r="1.4" fill="currentColor" opacity=".75" />
    <circle cx="14.5" cy="18.5" r="1.5" fill="currentColor" opacity=".85" />
    <circle cx="18.5" cy="18" r="1.1" fill="currentColor" opacity=".55" />
    <circle cx="13.5" cy="21.5" r="1" fill="currentColor" opacity=".45" />
  </svg>
);

interface Ripple {
  x: number;
  y: number;
  z: number;
  t: number;
}

export const StippleOrb: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    ry: 0.3,
    rx: -0.22,
    vy: 0.0022,
    vx: 0,
    drag: false,
    lx: 0,
    ly: 0,
    downT: 0,
    downX: 0,
    downY: 0,
    hover: false,
    mx: 0,
    my: 0,
    ripples: [] as Ripple[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const points = buildSpherePoints(3200, 17);
    const pointCount = points.length / 5;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const getRamp = () => {
      const style = getComputedStyle(document.documentElement);
      const paper = parseHexRgb(style.getPropertyValue('--gw-paper') || (isDark ? '#111111' : '#efefed'));
      const ink = parseHexRgb(style.getPropertyValue('--gw-ink') || (isDark ? '#f1f1ee' : '#141414'));
      return buildColorRamp(paper, ink, 32);
    };

    let ramp = getRamp();
    let width = 320;
    let height = 320;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ramp = getRamp();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now: number) => {
      const st = stateRef.current;
      if (!st.drag) {
        if (!reducedMotion) {
          st.ry += st.vy;
          st.rx += st.vx;
        }
        st.vy += (0.0022 - st.vy) * 0.04;
        st.vx *= 0.94;
        st.rx += (-0.22 - st.rx) * 0.015;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.52;
      const radius = Math.min(width, height) * 0.44;
      const cyR = Math.cos(st.ry);
      const syR = Math.sin(st.ry);
      const cxR = Math.cos(st.rx);
      const sxR = Math.sin(st.rx);
      const lx = -0.58;
      const ly = -0.52;
      const lz = 0.62;
      const tSec = now * 0.001;

      st.ripples = st.ripples.filter((r) => now - r.t < 1500);

      for (let i = 0; i < pointCount; i++) {
        const px = points[i * 5];
        const py = points[i * 5 + 1];
        const pz = points[i * 5 + 2];
        let rad = points[i * 5 + 3];
        const jitter = points[i * 5 + 4];

        const x1 = px * cyR + pz * syR;
        const z1 = -px * syR + pz * cyR;
        const y2 = py * cxR - z1 * sxR;
        const z2 = py * sxR + z1 * cxR;

        if (z2 < -0.25) continue;

        let wave = 0;
        for (let k = 0; k < st.ripples.length; k++) {
          const rp = st.ripples[k];
          const age = (now - rp.t) / 1000;
          const dot = Math.max(-1, Math.min(1, px * rp.x + py * rp.y + pz * rp.z));
          const angle = Math.acos(dot);
          const dist = angle - age * 2.5;
          if (Math.abs(dist) < 0.45) {
            wave += Math.sin((dist / 0.45) * Math.PI) * 0.095 * (1 - age / 1.5);
          }
        }

        if (!reducedMotion) {
          rad += Math.sin(tSec * 1.1 + px * 2.8 + py * 2.4) * 0.012;
        }
        rad += wave;

        const sx = cx + x1 * radius * rad;
        const sy = cy + y2 * radius * rad;

        let push = 0;
        if (st.hover && !st.drag) {
          const dx = sx - st.mx;
          const dy = sy - st.my;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 6800) {
            push = (1 - Math.sqrt(dist2) / 82) * 0.45;
          }
        }

        const light = Math.max(0, x1 * lx + y2 * ly + z2 * lz);
        const depth = smoothstep(-0.22, 0.9, z2);
        let density = (0.14 + 0.86 * Math.pow(light, 0.72)) * depth;
        if (z2 < 0.06 && jitter > 0.35) {
          density *= 0.25;
        }
        density = Math.min(1, density + push * 0.5 + Math.abs(wave) * 3.5);
        if (density < 0.07) continue;

        const size = 0.65 + density * 1.45 + (jitter > 0.88 ? 0.55 : 0);
        const colorIdx = Math.min(31, Math.max(0, Math.round(density * 31)));
        ctx.fillStyle = ramp[colorIdx];
        ctx.fillRect(sx - size * 0.5, sy - size * 0.5, size, size);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    const onPointerDown = (e: PointerEvent) => {
      const st = stateRef.current;
      st.drag = true;
      st.lx = e.clientX;
      st.ly = e.clientY;
      st.downX = e.clientX;
      st.downY = e.clientY;
      st.downT = performance.now();
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic pointer events without active pointerId
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      const rect = canvas.getBoundingClientRect();
      st.mx = e.clientX - rect.left;
      st.my = e.clientY - rect.top;
      st.hover = true;
      if (st.drag) {
        const dx = e.clientX - st.lx;
        const dy = e.clientY - st.ly;
        st.lx = e.clientX;
        st.ly = e.clientY;
        st.ry += dx * 0.008;
        st.rx = Math.max(-1.2, Math.min(1.2, st.rx + dy * 0.008));
        st.vy = dx * 0.004;
        st.vx = dy * 0.004;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const st = stateRef.current;
      if (!st.drag) return;
      st.drag = false;
      if (performance.now() - st.downT < 280 && Math.hypot(e.clientX - st.downX, e.clientY - st.downY) < 8) {
        const rect = canvas.getBoundingClientRect();
        const rad = Math.min(rect.width, rect.height) * 0.44;
        const nx = (e.clientX - rect.left - rect.width * 0.5) / rad;
        const ny = (e.clientY - rect.top - rect.height * 0.52) / rad;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.05) {
          const nz = Math.sqrt(Math.max(0, 1 - r2));
          const cyR = Math.cos(-st.ry);
          const syR = Math.sin(-st.ry);
          const cxR = Math.cos(-st.rx);
          const sxR = Math.sin(-st.rx);
          const y1 = ny * cxR - nz * sxR;
          const z1 = ny * sxR + nz * cxR;
          const x2 = nx * cyR + z1 * syR;
          const z2 = -nx * syR + z1 * cyR;
          st.ripples.push({ x: x2, y: y1, z: z2, t: performance.now() });
        }
      }
    };

    const onPointerLeave = () => {
      stateRef.current.hover = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const st = stateRef.current;
      if (e.key === 'ArrowLeft') {
        st.vy = -0.06;
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        st.vy = 0.06;
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        st.vx = -0.04;
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        st.vx = 0.04;
        e.preventDefault();
      } else if (e.key === ' ' || e.key === 'Enter') {
        st.ripples.push({ x: 0, y: 0, z: 1, t: performance.now() });
        e.preventDefault();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('keydown', onKeyDown);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      role="img"
      aria-label="Interactive stippled sphere. Drag to spin, click or press Enter to send a ripple."
      className="block w-full aspect-square max-w-[440px] mx-auto cursor-grab active:cursor-grabbing touch-none rounded-full focus-visible:outline-2 focus-visible:outline-[var(--gw-accent)]"
    />
  );
};

export const HorizonCanvas: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const points = buildHorizonPoints(2400, 99);
    const pointCount = points.length / 5;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const getRamp = () => {
      const style = getComputedStyle(document.documentElement);
      const paper = parseHexRgb(style.getPropertyValue('--gw-paper') || (isDark ? '#111111' : '#efefed'));
      const ink = parseHexRgb(style.getPropertyValue('--gw-ink') || (isDark ? '#f1f1ee' : '#141414'));
      return buildColorRamp(paper, ink, 24);
    };

    let ramp = getRamp();
    let width = 800;
    let height = 220;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ramp = getRamp();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = reducedMotion ? 0 : now * 0.00025;
      const cx = width * 0.5;
      const cy = height * 1.06;
      const rx = Math.min(width * 0.46, 520);
      const ry = height * 1.15;

      for (let i = 0; i < pointCount; i++) {
        const px = points[i * 5];
        const py = points[i * 5 + 1];
        const phase = points[i * 5 + 2];
        const speed = points[i * 5 + 3];
        const sizeJitter = points[i * 5 + 4];
        const drift = (t * speed + phase) % 1;
        const sx = cx + px * rx * (1 + drift * 0.14);
        const sy = cy + py * ry - drift * 22;
        if (sy < 0 || sy > height) continue;

        const radialFade = Math.max(0, 1 - Math.hypot(px, py) * 0.92);
        const density = radialFade * (1 - Math.abs(drift - 0.5) * 0.7) * 0.85;
        if (density < 0.06) continue;

        const size = 0.8 + sizeJitter * 1.3;
        const idx = Math.min(23, Math.max(0, Math.round(density * 23)));
        ctx.fillStyle = ramp[idx];
        ctx.fillRect(sx, sy, size, size);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isDark]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-44 sm:h-52 pointer-events-none" />;
};
