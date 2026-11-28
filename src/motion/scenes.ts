import { getReelImages } from './assets';
import {
  buildFibonacciParticles,
  buildIcosahedron,
  clamp01,
  easeInCubic,
  easeInExpo,
  easeInOutExpo,
  easeInOutQuart,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  getBeatInfo,
  lerp,
  project3D,
  REEL_DURATION,
  rotate3D,
  segmentProgress,
  springOut,
  type ReelConfig,
} from './timeline';

const BASE_W = 1920;
const BASE_H = 1080;

/* Pure High-Key Light Mode Palette — ZERO beige, ZERO muddy grey */
const PALETTE = {
  white: '#FFFFFF',
  ice: '#F5F7FB',
  surface: '#EEF2F8',
  ink: '#09090B',
  inkMid: '#3F4350',
  inkMuted: '#7B8190',
  hairline: 'rgba(9, 9, 11, 0.09)',
  cobalt: '#2563EB',
  electric: '#1D4ED8',
  emerald: '#10B981',
  lime: '#A3E635',
};

const FONT_DISPLAY = '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif';
const FONT_SERIF = '"Playfair Display", Georgia, serif';
const FONT_BODY = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';

const ICOSAHEDRON = buildIcosahedron();
const SPHERE_PARTICLES = buildFibonacciParticles(240, 2026);

/**
 * Exact 11-dot constellation coordinates from Gridwork's BrandMark SVG (viewBox 0 0 28 28),
 * normalized to center (0, 0) within radius 1.
 */
const GRIDWORK_MARK_DOTS: readonly { x: number; y: number; r: number; opacity: number }[] = [
  { x: (9.5 - 14) / 11.5, y: (9 - 14) / 11.5, r: 1.4 / 11.5, opacity: 0.88 },
  { x: (14 - 14) / 11.5, y: (7.5 - 14) / 11.5, r: 1.65 / 11.5, opacity: 1.0 },
  { x: (18.5 - 14) / 11.5, y: (9.5 - 14) / 11.5, r: 1.25 / 11.5, opacity: 0.74 },
  { x: (8 - 14) / 11.5, y: (14 - 14) / 11.5, r: 1.55 / 11.5, opacity: 0.92 },
  { x: (12.5 - 14) / 11.5, y: (13.5 - 14) / 11.5, r: 1.85 / 11.5, opacity: 1.0 },
  { x: (17 - 14) / 11.5, y: (13.5 - 14) / 11.5, r: 1.55 / 11.5, opacity: 0.84 },
  { x: (20.5 - 14) / 11.5, y: (14.5 - 14) / 11.5, r: 1.05 / 11.5, opacity: 0.52 },
  { x: (10 - 14) / 11.5, y: (18.5 - 14) / 11.5, r: 1.45 / 11.5, opacity: 0.8 },
  { x: (14.5 - 14) / 11.5, y: (18.5 - 14) / 11.5, r: 1.55 / 11.5, opacity: 0.9 },
  { x: (18.5 - 14) / 11.5, y: (18 - 14) / 11.5, r: 1.15 / 11.5, opacity: 0.62 },
  { x: (13.5 - 14) / 11.5, y: (21.5 - 14) / 11.5, r: 1.05 / 11.5, opacity: 0.52 },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, Math.max(0, w / 2), Math.max(0, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Draws an editorial photograph with aspect-fill (object-fit: cover), optional inner zoom,
 * crisp rounded frame, and clean studio fallback plate while loading.
 */
function drawEditorialPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  options?: {
    zoom?: number;
    panX?: number;
    panY?: number;
    borderColor?: string;
    shadow?: boolean;
    fallbackTint?: string;
  }
) {
  const zoom = options?.zoom ?? 1;
  const panX = options?.panX ?? 0;
  const panY = options?.panY ?? 0;

  ctx.save();
  if (options?.shadow) {
    ctx.shadowColor = 'rgba(9, 9, 11, 0.14)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 20;
  }
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = options?.fallbackTint ?? PALETTE.surface;
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let drawW = w;
    let drawH = h;
    if (imgRatio > boxRatio) {
      drawH = h;
      drawW = h * imgRatio;
    } else {
      drawW = w;
      drawH = w / imgRatio;
    }
    drawW *= zoom;
    drawH *= zoom;
    const dx = x + (w - drawW) / 2 + panX;
    const dy = y + (h - drawH) / 2 + panY;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    // Crisp architectural grid placeholder if image is still decoding on frame 0
    ctx.fillStyle = options?.fallbackTint ?? PALETTE.ice;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.12)';
    ctx.lineWidth = 1.5;
    for (let gx = x; gx <= x + w; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y; gy <= y + h; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
  }

  ctx.restore();

  if (options?.borderColor) {
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, radius);
    ctx.strokeStyle = options.borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Animated Gridwork SVG-style stipple mark with 4 distinct kinetic modes:
 * - 'bloom': dots explode from center dot into exact BrandMark coordinates while outer ring draws
 * - 'orbit': dots gently swirl into lock with beat pulse
 * - 'wave': radial scale wave sweeps diagonally across dots
 * - 'resolve': golden-angle staggered spring lockup for the final logo
 */
function drawGridworkMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  progress: number,
  mode: 'bloom' | 'orbit' | 'wave' | 'resolve',
  colors: { ring: string; dot: string; accent: string },
  time = 0
) {
  const p = clamp01(progress);
  ctx.save();
  ctx.translate(cx, cy);

  // Outer architectural ring sweeping 360°
  const ringSweep = easeOutExpo(segmentProgress(p, 0.08, 0.88));
  if (ringSweep > 0.005) {
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = Math.max(2, radius * 0.068);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI * 0.65, -Math.PI * 0.65 + Math.PI * 2 * ringSweep);
    ctx.stroke();
  }

  for (let i = 0; i < GRIDWORK_MARK_DOTS.length; i++) {
    const d = GRIDWORK_MARK_DOTS[i];
    const delay = i * 0.035;
    const localP = springOut(segmentProgress(p, delay, Math.min(1, delay + 0.56)), 6.2, 10.5);
    if (localP <= 0.01) continue;

    let dx = d.x * radius;
    let dy = d.y * radius;
    let dr = d.r * radius;

    if (mode === 'bloom') {
      const spread = easeOutBack(clamp01(localP), 1.5);
      dx *= spread;
      dy *= spread;
      dr *= lerp(0.2, 1.0, clamp01(localP));
    } else if (mode === 'orbit') {
      const twist = (1 - easeOutExpo(p)) * 2.2;
      const cos = Math.cos(twist);
      const sin = Math.sin(twist);
      const rx = dx * cos - dy * sin;
      const ry = dx * sin + dy * cos;
      dx = rx;
      dy = ry;
      dr *= 0.85 + Math.sin(time * 8 + i * 0.6) * 0.18;
    } else if (mode === 'wave') {
      const wave = 1 + Math.sin(time * 9 - (d.x + d.y) * 2.4) * 0.25;
      dr *= wave * clamp01(localP);
    } else {
      // 'resolve': crisp golden-angle entrance into exact BrandMark lockup
      const pop = easeOutBack(clamp01(localP), 1.35);
      dx *= lerp(0.55, 1.0, pop);
      dy *= lerp(0.55, 1.0, pop);
      dr *= clamp01(localP);
    }

    ctx.fillStyle = i === 4 ? colors.accent : colors.dot;
    ctx.globalAlpha = d.opacity * clamp01(localP * 1.4);
    ctx.beginPath();
    ctx.arc(dx, dy, Math.max(1.5, dr), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Painted editorial brush stroke drawn progressively along cubic/quadratic splines ON TOP of photos.
 */
function drawPaintedCurve(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  progress: number,
  color: string,
  width: number
) {
  const p = clamp01(progress);
  if (p <= 0.005 || points.length < 2) return;

  // Sample smooth polyline using Catmull-Rom-style midpoint smoothing
  const sampled: [number, number][] = [];
  const sub = 16;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < sub; s++) {
      const u = s / sub;
      const u2 = u * u;
      const u3 = u2 * u;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * u +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * u +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);
      sampled.push([x, y]);
    }
  }
  sampled.push(points[points.length - 1]);

  const count = Math.max(2, Math.floor(sampled.length * p));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sampled[0][0], sampled[0][1]);
  for (let i = 1; i < count; i++) {
    ctx.lineTo(sampled[i][0], sampled[i][1]);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws an expressive hand-painted editorial circle loop (slightly asymmetric like a designer's marker)
 * directly on top of a photograph or word.
 */
function drawPaintedCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  progress: number,
  color: string,
  width: number,
  rotation = -0.08
) {
  const p = clamp01(progress);
  if (p <= 0.01) return;
  const steps = 64;
  const maxStep = Math.floor(steps * p);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= maxStep; i++) {
    const u = i / steps;
    const angle = -Math.PI * 0.45 + u * Math.PI * 2.12;
    const wobble = 1 + Math.sin(angle * 2) * 0.035 + u * 0.04;
    const x = Math.cos(angle) * rx * wobble;
    const y = Math.sin(angle) * ry * wobble;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawMaskedLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  progress: number,
  clipHeight: number,
  fromTop = false
) {
  const p = easeOutExpo(progress);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y - clipHeight * 0.88, BASE_W, clipHeight * 1.15);
  ctx.clip();
  const offset = (1 - p) * clipHeight * (fromTop ? -1.05 : 1.05);
  ctx.fillText(text, x, y + offset);
  ctx.restore();
}

/**
 * Elastic morphing word transition: smoothly stretches & swaps between sequential bold words.
 */
function drawMorphingWord(
  ctx: CanvasRenderingContext2D,
  words: string[],
  localT: number,
  stepDur: number,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  align: CanvasTextAlign = 'left'
) {
  const idx = Math.min(words.length - 1, Math.max(0, Math.floor(localT / stepDur)));
  const frac = clamp01((localT - idx * stepDur) / stepDur);

  const isMorphingOut = idx < words.length - 1 && frac > 0.72;
  const morphP = isMorphingOut ? segmentProgress(frac, 0.72, 1.0) : 0;
  const enterP = idx > 0 ? easeOutExpo(segmentProgress(frac, 0, 0.34)) : easeOutExpo(segmentProgress(frac, 0, 0.45));

  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 ${fontSize}px ${FONT_DISPLAY}`;
  ctx.fillStyle = color;

  if (isMorphingOut) {
    // Stretch & compress current word out while next word snaps cleanly into its footprint
    const m = easeInOutExpo(morphP);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(lerp(1, 1.24, m), lerp(1, 0.76, m));
    ctx.globalAlpha = 1 - m;
    ctx.fillText(words[idx], 0, lerp(0, -24, m));
    ctx.restore();

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(lerp(0.84, 1.0, m), lerp(1.22, 1.0, m));
    ctx.globalAlpha = m;
    ctx.fillText(words[idx + 1], 0, lerp(28, 0, m));
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(x, y);
    const sx = lerp(0.92, 1, enterP);
    const sy = lerp(1.08, 1, enterP);
    ctx.scale(sx, sy);
    ctx.globalAlpha = clamp01(enterP * 1.4);
    ctx.fillText(words[idx], 0, (1 - enterP) * 22);
    ctx.restore();
  }

  ctx.restore();
}

function drawSubtleStudioGrid(ctx: CanvasRenderingContext2D, alpha = 0.045, spacing = 80) {
  ctx.save();
  ctx.strokeStyle = `rgba(9, 9, 11, ${alpha})`;
  ctx.lineWidth = 1;
  for (let x = spacing; x < BASE_W; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, BASE_H);
    ctx.stroke();
  }
  for (let y = spacing; y < BASE_H; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(BASE_W, y);
    ctx.stroke();
  }
  ctx.restore();
}

/* ============================================================================
 * ACT I (0.00s – 2.50s): CRISP LIGHT-MODE BRAND BLOOM, MORPHING TYPE & PHOTO ZOOM
 * ============================================================================ */
function renderAct1(ctx: CanvasRenderingContext2D, t: number, config: ReelConfig) {
  const accent = config.accentColor;
  const imgs = getReelImages();
  const beat = getBeatInfo(t);

  // Stark Pure White Studio Canvas
  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(0, 0, BASE_W, BASE_H);
  drawSubtleStudioGrid(ctx, 0.04, 96);

  // Phase 1A (0.00 – 0.72s): Rapid Gridwork SVG Stipple Bloom -> Morphs left as headline enters
  const markSlide = easeInOutExpo(segmentProgress(t, 0.52, 0.96));
  const markFade = 1 - segmentProgress(t, 2.02, 2.24);
  const markX = lerp(BASE_W / 2, 200, markSlide);
  const markY = lerp(BASE_H / 2, 238, markSlide);
  const markR = lerp(155, 58, markSlide) * (1 + beat.impulse * 0.025);

  // Clean expanding cobalt pulse ring on opening beat
  const openRing = easeOutExpo(segmentProgress(t, 0.02, 0.56));
  if (openRing < 0.99) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = (1 - openRing) * 0.45;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(BASE_W / 2, BASE_H / 2, lerp(30, 560, openRing), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (markFade > 0.01) {
    ctx.save();
    ctx.globalAlpha = markFade;
    drawGridworkMark(
      ctx,
      markX,
      markY,
      markR,
      segmentProgress(t, 0.0, 0.54),
      'bloom',
      { ring: 'rgba(9, 9, 11, 0.24)', dot: PALETTE.ink, accent },
      t
    );
    ctx.restore();
  }

  // Phase 1B (0.58 – 2.50s): Bold Morphing Words + Small->Big Editorial Photo + Painted Strokes + Zoom Match Cut
  if (t >= 0.55) {
    const local = t - 0.55;
    const zoomCut = easeInExpo(segmentProgress(t, 1.98, 2.5));

    // Photo starts SMALL editorial crop, then pops BIGGER on the right, then morphs to 16:9 full-bleed on zoomCut
    const smallToBig = easeInOutExpo(segmentProgress(t, 1.15, 1.65));
    const photoEnter = springOut(segmentProgress(t, 0.62, 1.15), 6.2, 9.8);
    const baseW = lerp(lerp(390, 740, smallToBig), BASE_W, zoomCut);
    const baseH = lerp(lerp(490, 780, smallToBig), BASE_H, zoomCut);
    const photoX = lerp(lerp(1280, 1060, smallToBig), 0, zoomCut);
    const photoY = lerp(lerp(290, 150, smallToBig), 0, zoomCut);

    // Subtle zoom punch into the architectural grid as the card morphs seamlessly to full-bleed 16:9
    const camScale = lerp(1, 1.14, zoomCut);
    const focusX = photoX + baseW / 2;
    const focusY = photoY + baseH / 2;

    ctx.save();
    ctx.translate(BASE_W / 2, BASE_H / 2);
    ctx.scale(camScale, camScale);
    ctx.translate(-lerp(BASE_W / 2, focusX, zoomCut), -lerp(BASE_H / 2, focusY, zoomCut));

    // Morphing Headline on Left ("Think." -> "Code." -> "Master.")
    const wordAlpha = 1 - segmentProgress(t, 1.96, 2.18);
    if (wordAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = wordAlpha;
      drawMorphingWord(
        ctx,
        ['Think.', 'Code.', 'Master.'],
        local,
        0.52,
        136,
        596,
        214,
        PALETTE.ink,
        'left'
      );

      // Painted cobalt calligraphic underline sweeping beneath the morphing word
      drawPaintedCurve(
        ctx,
        [
          [142, 646],
          [340, 634],
          [560, 650],
          [790, 636],
        ],
        easeOutExpo(segmentProgress(t, 0.85, 1.48)),
        accent,
        16
      );
      ctx.restore();
    }

    // Editorial Photo Card (Overhead Hands on Aluminum Keyboard -> morphs to Architecture at zoom)
    ctx.save();
    const pScale = 0.82 + photoEnter * 0.18;
    ctx.translate(photoX + baseW / 2, photoY + baseH / 2);
    ctx.scale(pScale, pScale);
    ctx.translate(-baseW / 2, -baseH / 2);

    const swapToArch = segmentProgress(t, 2.12, 2.42);
    drawEditorialPhoto(ctx, imgs.keyboard, 0, 0, baseW, baseH, lerp(28, 0, zoomCut), {
      zoom: 1.06 + local * 0.05,
      shadow: true,
      borderColor: 'rgba(9, 9, 11, 0.08)',
    });

    if (swapToArch > 0.01) {
      ctx.save();
      ctx.globalAlpha = swapToArch;
      drawEditorialPhoto(ctx, imgs.architecture, 0, 0, baseW, baseH, lerp(28, 0, zoomCut), {
        zoom: 1.15 - swapToArch * 0.1,
      });
      ctx.restore();
    }

    // PAINTED ELEMENTS ON TOP OF PHOTO: Hand-drawn cobalt circle around hands + graphic code brackets
    const paintAlpha = 1 - swapToArch;
    if (paintAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = paintAlpha;
      drawPaintedCircle(
        ctx,
        baseW * 0.5,
        baseH * 0.54,
        baseW * 0.36,
        baseH * 0.21,
        easeOutExpo(segmentProgress(t, 0.95, 1.55)),
        accent,
        10,
        -0.06
      );

      // Painted crisp corner vector bracket on top of image
      const bP = easeOutExpo(segmentProgress(t, 1.28, 1.72));
      if (bP > 0.02) {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const arm = 48 * bP;
        ctx.beginPath();
        ctx.moveTo(42, 42 + arm);
        ctx.lineTo(42, 42);
        ctx.lineTo(42 + arm, 42);
        ctx.moveTo(baseW - 42, baseH - 42 - arm);
        ctx.lineTo(baseW - 42, baseH - 42);
        ctx.lineTo(baseW - 42 - arm, baseH - 42);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }
}

/* ============================================================================
 * ACT II (2.50s – 5.00s): IMAGES SMALL -> BIG -> SEVERAL AT ONCE + PAINTED OVERLAYS
 * ============================================================================ */
function renderAct2(ctx: CanvasRenderingContext2D, t: number, config: ReelConfig) {
  const local = t - 2.5; // 0..2.5s
  const accent = config.accentColor;
  const imgs = getReelImages();

  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Phase 2A (0.00 – 0.82s): Full-bleed sunlit white architectural facade with giant painted { } & spline
  if (local < 0.85) {
    const pullOut = easeInOutExpo(segmentProgress(local, 0.42, 0.84));
    const cardScale = lerp(1.0, 0.42, pullOut);
    const cardX = lerp(0, 110, pullOut);
    const cardY = lerp(0, 120, pullOut);

    ctx.save();
    ctx.translate(cardX, cardY);
    drawEditorialPhoto(
      ctx,
      imgs.architecture,
      0,
      0,
      BASE_W * cardScale,
      BASE_H * cardScale,
      lerp(0, 26, pullOut),
      {
        zoom: lerp(1.18, 1.02, easeOutExpo(segmentProgress(local, 0, 0.45))),
        shadow: pullOut > 0.1,
      }
    );

    // Bold painted white & cobalt calligraphic brace + sweep directly ON TOP of the architecture!
    const strokeP = easeOutExpo(segmentProgress(local, 0.06, 0.56));
    const paintA = 1 - segmentProgress(local, 0.56, 0.8);
    if (paintA > 0.01) {
      ctx.save();
      ctx.globalAlpha = paintA;
      drawPaintedCurve(
        ctx,
        [
          [140, 740],
          [520, 420],
          [980, 620],
          [1460, 250],
          [1790, 390],
        ],
        strokeP,
        accent,
        24
      );

      // Bold graphic word painted right across the grid facade
      ctx.fillStyle = PALETTE.white;
      ctx.font = `800 186px ${FONT_DISPLAY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(9, 9, 11, 0.24)';
      ctx.shadowBlur = 32;
      drawMaskedLine(ctx, 'BUILT ON STRUCTURE.', 110, 920, segmentProgress(local, 0.08, 0.46), 210);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Phase 2B (0.82 – 2.50s): SEVERAL IMAGES AT ONCE — Dynamic 5-Photo Editorial Collage + Painted Art + Prism Zoom!
  const collageT = local - 0.82; // 0..1.68s
  const prismZoom = easeInExpo(segmentProgress(local, 1.92, 2.5));

  drawSubtleStudioGrid(ctx, 0.04, 80);

  // Target hero photo (#3: Optical Glass Prism) to whip-zoom cleanly into Act III
  const prismBox = { x: 700, y: 244, w: 540, h: 420 };
  const focusX = prismBox.x + prismBox.w / 2;
  const focusY = prismBox.y + prismBox.h / 2;
  const camScale = lerp(1, 4.6, prismZoom);

  ctx.save();
  ctx.translate(BASE_W / 2, BASE_H / 2);
  ctx.scale(camScale, camScale);
  ctx.translate(-lerp(BASE_W / 2, focusX, prismZoom), -lerp(BASE_H / 2, focusY, prismZoom));

  // 5 staggered editorial photographs at varied sizes (small, tall, wide, square, hero)
  const shots = [
    {
      img: imgs.architecture,
      x: 96,
      y: 102,
      w: 520,
      h: 340,
      delay: 0.0,
      label: 'C',
      fromY: -40,
      r: 22,
    },
    {
      img: imgs.sculpture,
      x: 1356,
      y: 92,
      w: 468,
      h: 468,
      delay: 0.1,
      label: 'C++',
      fromY: 60,
      r: 24,
    },
    {
      img: imgs.keyboard,
      x: 96,
      y: 500,
      w: 452,
      h: 484,
      delay: 0.18,
      label: 'Java',
      fromY: 80,
      r: 22,
    },
    {
      img: imgs.hardware,
      x: 1372,
      y: 626,
      w: 452,
      h: 358,
      delay: 0.25,
      label: 'Python',
      fromY: 50,
      r: 22,
    },
    {
      img: imgs.prism,
      x: prismBox.x,
      y: prismBox.y,
      w: prismBox.w,
      h: prismBox.h,
      delay: 0.06,
      label: 'JS',
      fromY: -30,
      r: 26,
      isHero: true,
    },
  ];

  for (const s of shots) {
    const enter = springOut(segmentProgress(collageT, s.delay, s.delay + 0.5), 6.5, 9.6);
    if (enter <= 0.01) continue;
    const sc = lerp(0.84, 1.0, enter);
    const dy = (1 - enter) * s.fromY;

    ctx.save();
    ctx.translate(s.x + s.w / 2, s.y + s.h / 2 + dy);
    ctx.scale(sc, sc);
    ctx.translate(-s.w / 2, -s.h / 2);

    drawEditorialPhoto(ctx, s.img, 0, 0, s.w, s.h, s.isHero ? lerp(s.r, 0, prismZoom) : s.r, {
      zoom: 1.04 + collageT * 0.04,
      shadow: true,
      borderColor: s.isHero ? accent : 'rgba(9, 9, 11, 0.08)',
    });

    // Painted bold language stamp & minimalist graphic mark directly ON TOP of each photo!
    const labelA = easeOutCubic(segmentProgress(collageT, s.delay + 0.16, s.delay + 0.4)) * (s.isHero ? 1 - prismZoom * 2.2 : 1);
    if (labelA > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp01(labelA);
      ctx.fillStyle = PALETTE.white;
      drawRoundedRect(ctx, 22, s.h - 74, 126, 52, 12);
      ctx.fill();
      ctx.fillStyle = s.isHero ? accent : PALETTE.ink;
      ctx.font = `800 30px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, 85, s.h - 47);
      ctx.restore();
    }

    ctx.restore();
  }

  // Painted electric cobalt ribbon weaving across ALL 5 photos simultaneously!
  const ribbonA = 1 - prismZoom * 2.5;
  if (ribbonA > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp01(ribbonA);
    drawPaintedCurve(
      ctx,
      [
        [340, 272],
        [635, 400],
        [970, 454],
        [1410, 300],
        [1580, 740],
      ],
      easeOutExpo(segmentProgress(collageT, 0.24, 0.96)),
      accent,
      14
    );

    // Painted freehand circle around the central optical prism
    drawPaintedCircle(
      ctx,
      focusX,
      focusY,
      206,
      168,
      easeOutExpo(segmentProgress(collageT, 0.36, 0.92)),
      PALETTE.ink,
      8,
      0.12
    );

    // Bold minimalist lower-center title seated cleanly inside the 824px center gallery corridor
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 66px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    drawMaskedLine(
      ctx,
      'FIVE LANGUAGES.',
      BASE_W / 2,
      834,
      segmentProgress(collageT, 0.22, 0.65),
      84
    );
    ctx.restore();
  }

  ctx.restore();

  // Seamless Cobalt Flood at end of prism zoom -> Match-Cut into Act III
  if (local > 2.34) {
    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = segmentProgress(local, 2.34, 2.49);
    ctx.fillRect(0, 0, BASE_W, BASE_H);
    ctx.restore();
  }
}

/* ============================================================================
 * ACT III (5.00s – 7.50s): FAST-PACED MORPHING TYPE, PHOTO CUTS & BIG-O CURVE
 * ============================================================================ */
function renderAct3(ctx: CanvasRenderingContext2D, t: number, config: ReelConfig) {
  const local = t - 5.0; // 0..2.5s
  const accent = config.accentColor;
  const imgs = getReelImages();

  // Phase 3A (0.00 – 1.08s): 4 Rapid High-Contrast Kinetic Cuts (0.27s each)
  if (local < 1.08) {
    const stepDur = 0.27;
    const idx = Math.min(3, Math.floor(local / stepDur));
    const stepT = (local - idx * stepDur) / stepDur;
    const punch = lerp(1.16, 1.0, easeOutExpo(stepT));

    if (idx === 0) {
      // Cut 1: Bold Cobalt bg + Giant White "C · C++" + Orbiting Gridwork Mark
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      ctx.save();
      ctx.translate(BASE_W / 2, BASE_H / 2);
      ctx.scale(punch, punch);
      ctx.fillStyle = PALETTE.white;
      ctx.font = `800 280px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C  ·  C++', 0, 6);
      ctx.restore();

      drawGridworkMark(
        ctx,
        BASE_W - 210,
        210,
        66,
        1,
        'orbit',
        { ring: 'rgba(255,255,255,0.45)', dot: PALETTE.white, accent: PALETTE.white },
        t * 2
      );
    } else if (idx === 1) {
      // Cut 2: Pure White + Giant Black "Java." + Painted Cobalt Slash Across
      ctx.fillStyle = PALETTE.white;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      ctx.save();
      ctx.translate(BASE_W / 2, BASE_H / 2);
      ctx.scale(punch, punch);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `800 310px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Java.', 0, -10);
      ctx.restore();

      drawPaintedCurve(
        ctx,
        [
          [340, 690],
          [780, 650],
          [1180, 686],
          [1580, 646],
        ],
        easeOutExpo(stepT),
        accent,
        22
      );
    } else if (idx === 2) {
      // Cut 3: Pure White + "Py" [Inset Photo] "thon" Split + Painted Circle
      ctx.fillStyle = PALETTE.white;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      const splitGap = lerp(0, 210, easeOutExpo(stepT));
      ctx.save();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `800 240px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.fillText('Py', BASE_W / 2 - splitGap - 28, BASE_H / 2 + 8);
      ctx.textAlign = 'left';
      ctx.fillText('thon', BASE_W / 2 + splitGap + 28, BASE_H / 2 + 8);
      ctx.restore();

      const w = lerp(40, 380, easeOutExpo(stepT));
      drawEditorialPhoto(ctx, imgs.prism, BASE_W / 2 - w / 2, BASE_H / 2 - 190, w, 380, 28, {
        zoom: 1.25 - stepT * 0.15,
        shadow: true,
        borderColor: accent,
      });
    } else {
      // Cut 4: Crisp Stark Black Accent Flash + Italic Editorial "JavaScript."
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      ctx.save();
      ctx.translate(BASE_W / 2, BASE_H / 2);
      ctx.scale(punch, punch);
      ctx.fillStyle = PALETTE.white;
      ctx.font = `italic 600 256px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('JavaScript.', 0, 4);
      ctx.restore();
    }
    return;
  }

  // Phase 3B (1.08 – 2.50s): Crisp White Canvas + Morphing Text + Live Big-O Spline -> Morphs to Center Dot for 3D Act IV
  const phaseT = local - 1.08; // 0..1.42s
  const morphToOrb = easeInOutExpo(segmentProgress(local, 2.02, 2.5));

  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(0, 0, BASE_W, BASE_H);
  drawSubtleStudioGrid(ctx, 0.045, 96);

  // Smooth Morphing Headline at Top ("Learn fast." -> "Ace interviews.")
  const textFade = 1 - morphToOrb * 1.6;
  if (textFade > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp01(textFade);
    drawMorphingWord(
      ctx,
      ['Learn fast.', 'Ace interviews.'],
      phaseT,
      0.56,
      BASE_W / 2,
      270,
      142,
      PALETTE.ink,
      'center'
    );
    ctx.restore();
  }

  // Clean High-Key Light-Mode Big-O Velocity Card folding cleanly into center ignition orb
  const cardEnter = springOut(segmentProgress(local, 1.08, 1.56), 6.2, 9.6);
  const gW = 1040;
  const gH = 490;

  ctx.save();
  ctx.translate(BASE_W / 2, lerp(640, BASE_H / 2, morphToOrb));
  const sx = lerp(cardEnter, 0.04, morphToOrb);
  const sy = lerp(cardEnter, 0.04, morphToOrb);
  ctx.scale(sx, sy);
  ctx.globalAlpha = 1 - segmentProgress(morphToOrb, 0.72, 1.0);

  // Crisp pure white architectural card with light cobalt border
  ctx.save();
  ctx.shadowColor = 'rgba(9, 9, 11, 0.09)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = PALETTE.white;
  drawRoundedRect(ctx, -gW / 2, -gH / 2, gW, gH, 32);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(9, 9, 11, 0.1)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -gW / 2, -gH / 2, gW, gH, 32);
  ctx.stroke();

  const x0 = -gW / 2 + 88;
  const y0 = gH / 2 - 74;
  const x1 = gW / 2 - 88;
  const y1 = -gH / 2 + 78;
  const spanX = x1 - x0;
  const spanY = y0 - y1;

  // Crisp subtle gridlines inside card
  ctx.strokeStyle = 'rgba(9, 9, 11, 0.06)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 5; i++) {
    const gx = lerp(x0, x1, i / 5);
    const gy = lerp(y1, y0, i / 5);
    ctx.beginPath();
    ctx.moveTo(gx, y1);
    ctx.lineTo(gx, y0);
    ctx.moveTo(x0, gy);
    ctx.lineTo(x1, gy);
    ctx.stroke();
  }

  const drawU = easeOutExpo(segmentProgress(local, 1.14, 1.92));

  // Secondary curve: O(n^2) in subtle ink
  ctx.strokeStyle = 'rgba(9, 9, 11, 0.18)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const u = (i / 40) * drawU;
    const px = x0 + u * spanX;
    const py = y0 - Math.pow(u, 2.2) * spanY;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Hero curve: O(log n) in bold Gridwork Cobalt
  ctx.strokeStyle = accent;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const evalLog = (u: number) => ({
    x: x0 + u * spanX,
    y: y0 - (Math.log(1 + u * 18) / Math.log(19)) * spanY * 0.72,
  });
  for (let i = 0; i <= 48; i++) {
    const pt = evalLog((i / 48) * drawU);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();

  // Traveling velocity orb on O(log n)
  const orbU = easeInOutQuart(segmentProgress(local, 1.18, 2.0));
  const orbPt = evalLog(orbU);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(orbPt.x, orbPt.y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(orbPt.x, orbPt.y, 6, 0, Math.PI * 2);
  ctx.fill();

  // Direct inline curve annotations (clean, zero eyebrow headers)
  ctx.fillStyle = accent;
  ctx.font = `700 28px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('O(log n)', x1, y0 - spanY * 0.72 - 22);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 24px ${FONT_MONO}`;
  ctx.fillText('O(n²)', x1 - 44, y1 + 36);

  ctx.restore();

  // Center cobalt morph orb swelling smoothly to become the 3D crystal core of Act IV
  if (morphToOrb > 0.35) {
    const p = segmentProgress(morphToOrb, 0.35, 1.0);
    ctx.save();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(BASE_W / 2, BASE_H / 2, lerp(10, 48, easeOutExpo(p)), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* ============================================================================
 * ACT IV (7.50s – 10.00s): CLEAN HIGH-KEY LIGHT-MODE 3D + STIPPLE SPHERE MORPH
 * ============================================================================ */
function renderAct4(ctx: CanvasRenderingContext2D, t: number, config: ReelConfig) {
  const local = t - 7.5; // 0..2.5s
  const accent = config.accentColor;
  const beat = getBeatInfo(t);

  // Pure bright white studio cyclorama
  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Subtle architectural studio floor shadow beneath the 3D sculpture
  const floorAlpha = 1 - segmentProgress(local, 1.85, 2.35);
  if (floorAlpha > 0.01) {
    ctx.save();
    const shadowGrad = ctx.createRadialGradient(
      BASE_W / 2,
      860,
      20,
      BASE_W / 2,
      860,
      360
    );
    shadowGrad.addColorStop(0, `rgba(9, 9, 11, ${0.12 * floorAlpha})`);
    shadowGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(BASE_W / 2, 860, 360, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Phase 4A (0.00 – 1.18s): Crisp Light-Mode Architectural 3D Polyhedron + Orbital Rings
  const explodeT = easeOutExpo(segmentProgress(local, 1.04, 1.78));
  const snapToGridT = easeInOutExpo(segmentProgress(local, 1.84, 2.5));
  const polyAlpha = 1 - segmentProgress(local, 1.0, 1.18);

  const rx = local * 1.15 + 0.32;
  const ry = local * 1.72 + 0.45;
  const rz = local * 0.42;
  const cameraZ = 4.0;
  const focal = 920;

  if (polyAlpha > 0.01) {
    const enterScale =
      springOut(segmentProgress(local, 0, 0.56), 6.2, 9.6) * (1 + beat.impulse * 0.045);
    const scaleRadius = 1.2 * enterScale * (1 + explodeT * 0.52);

    // Clean twin orbital vector rings in Cobalt & Ink
    ctx.save();
    ctx.globalAlpha = polyAlpha * 0.72;
    for (let ring = 0; ring < 2; ring++) {
      ctx.strokeStyle = ring === 0 ? accent : 'rgba(9, 9, 11, 0.25)';
      ctx.lineWidth = ring === 0 ? 3.5 : 2;
      ctx.beginPath();
      const segs = 72;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const rawPt =
          ring === 0
            ? { x: Math.cos(a) * 1.64 * enterScale, y: Math.sin(a) * 1.64 * enterScale, z: 0 }
            : { x: Math.cos(a) * 1.78 * enterScale, y: 0, z: Math.sin(a) * 1.78 * enterScale };
        const rot = rotate3D(rawPt, rx * 0.55 + ring * 0.85, ry * 0.82, rz);
        const proj = project3D(rot, focal, cameraZ);
        const sx = BASE_W / 2 + proj.x;
        const sy = BASE_H / 2 + 8 + proj.y;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.restore();

    const transformed = ICOSAHEDRON.vertices.map((v) =>
      rotate3D({ x: v.x * scaleRadius, y: v.y * scaleRadius, z: v.z * scaleRadius }, rx, ry, rz)
    );
    const projected = transformed.map((p) => {
      const pr = project3D(p, focal, cameraZ);
      return { x: BASE_W / 2 + pr.x, y: BASE_H / 2 + 8 + pr.y, z: p.z };
    });

    const lightDir = { x: -0.45, y: -0.7, z: 0.56 };
    const sortedFaces = ICOSAHEDRON.faces
      .map((face, idx) => {
        const a = transformed[face[0]];
        const b = transformed[face[1]];
        const c = transformed[face[2]];
        const avgZ = (a.z + b.z + c.z) / 3;
        const ux = b.x - a.x;
        const uy = b.y - a.y;
        const uz = b.z - a.z;
        const vx = c.x - a.x;
        const vy = c.y - a.y;
        const vz = c.z - a.z;
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;
        const dot = clamp01(nx * lightDir.x + ny * lightDir.y + nz * lightDir.z);
        return { face, idx, avgZ, dot };
      })
      .sort((f1, f2) => f1.avgZ - f2.avgZ);

    // High-key ceramic white + electric cobalt architectural facets
    ctx.save();
    for (const f of sortedFaces) {
      const p0 = projected[f.face[0]];
      const p1 = projected[f.face[1]];
      const p2 = projected[f.face[2]];

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();

      if (f.idx % 5 === 0) {
        ctx.fillStyle = accent;
        ctx.globalAlpha = polyAlpha * (0.72 + f.dot * 0.28);
      } else {
        const luma = Math.round(224 + f.dot * 31);
        ctx.fillStyle = `rgb(${luma - 4}, ${luma - 2}, ${Math.min(255, luma + 4)})`;
        ctx.globalAlpha = polyAlpha * 0.94;
      }
      ctx.fill();

      ctx.globalAlpha = polyAlpha * 0.85;
      ctx.strokeStyle = f.idx % 5 === 0 ? PALETTE.white : 'rgba(9, 9, 11, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 4B (0.98 – 2.50s): 240 Fibonacci Stipple Sphere (echoing Gridwork's Hero Orb!) -> Snaps to Light Grid
  if (local >= 0.96) {
    const pAlpha = easeOutCubic(segmentProgress(local, 0.96, 1.12));
    const pts: { x: number; y: number; r: number; kind: number }[] = [];

    for (let i = 0; i < SPHERE_PARTICLES.length; i++) {
      const sp = SPHERE_PARTICLES[i];
      const burstScale = 0.8 + explodeT * 1.1;
      const rawPt = {
        x: lerp(sp.base.x * 0.8, sp.burstDir.x * burstScale, explodeT),
        y: lerp(sp.base.y * 0.8, sp.burstDir.y * burstScale, explodeT),
        z: lerp(sp.base.z * 0.8, sp.burstDir.z * burstScale, explodeT),
      };
      const rot = rotate3D(rawPt, rx * 0.85, ry * 1.15, rz * 0.55);
      const pr = project3D(rot, focal, cameraZ);
      const orbX = BASE_W / 2 + pr.x;
      const orbY = BASE_H / 2 - 20 + pr.y;

      const targetX = lerp(160, BASE_W - 160, sp.gridCol / 19);
      const targetY = lerp(140, BASE_H - 140, sp.gridRow);

      const x = lerp(orbX, targetX, snapToGridT);
      const y = lerp(orbY, targetY, snapToGridT);
      const r = lerp(sp.size * (pr.scale / 195), 3.6, snapToGridT);

      pts.push({ x, y, r, kind: sp.accentKind });
    }

    // Crisp hairline constellation edges between nearby stipple nodes during 3D spin
    const lineAlpha = (1 - snapToGridT) * pAlpha * 0.16;
    if (lineAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(37, 99, 235, ${lineAlpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) {
        const a = pts[i];
        const b = pts[(i + 7) % pts.length];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 170) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = pAlpha;
    for (const pt of pts) {
      ctx.fillStyle = pt.kind === 1 ? accent : PALETTE.ink;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(1.8, pt.r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Minimalist bold sculptural headline — bottom left, zero eyebrow clutter
  const titleA = easeOutCubic(segmentProgress(local, 0.22, 0.6)) * (1 - segmentProgress(local, 1.9, 2.2));
  if (titleA > 0.01) {
    ctx.save();
    ctx.globalAlpha = titleA;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 84px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('DEPTH, CLARIFIED.', 112, BASE_H - 96);
    ctx.restore();
  }
}

/* ============================================================================
 * ACT V (10.00s – 12.50s): LIVE LIGHT-MODE WORKSPACE + RAPID PHOTO/PAINT BURST
 * ============================================================================ */
function renderAct5(ctx: CanvasRenderingContext2D, t: number, config: ReelConfig) {
  const local = t - 10.0; // 0..2.5s
  const accent = config.accentColor;
  const imgs = getReelImages();

  // Phase 5A (0.00 – 1.36s): Crisp Pure-White Gridwork Workspace UI + Layered Photos + Live Click Morph
  if (local < 1.36) {
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(0, 0, BASE_W, BASE_H);
    drawSubtleStudioGrid(ctx, 0.045, 76);

    const fan = springOut(segmentProgress(local, 0.02, 0.56), 6.5, 9.6);

    // --- LEFT EDITORIAL PHOTO STACK (Macro Hardware + Painted Accent Loop) ---
    ctx.save();
    const pX = lerp(220, 108, fan);
    drawEditorialPhoto(ctx, imgs.hardware, pX, 174, 480, 350, 26, {
      zoom: 1.06 + local * 0.04,
      shadow: true,
      borderColor: 'rgba(9, 9, 11, 0.08)',
    });
    drawEditorialPhoto(ctx, imgs.sculpture, pX + 36, 562, 410, 360, 26, {
      zoom: 1.05,
      shadow: true,
      borderColor: 'rgba(9, 9, 11, 0.08)',
    });
    // Painted cobalt arrow connecting hardware chip into the live code editor
    drawPaintedCurve(
      ctx,
      [
        [pX + 410, 350],
        [pX + 510, 316],
        [pX + 568, 356],
      ],
      easeOutExpo(segmentProgress(local, 0.25, 0.72)),
      accent,
      10
    );
    ctx.restore();

    // --- CENTER HERO: CRISP LIGHT-MODE GRIDWORK CODE CANVAS ---
    ctx.save();
    const cX = 648;
    const cY = 148;
    const cW = 736;
    const cH = 784;
    ctx.save();
    ctx.shadowColor = 'rgba(9, 9, 11, 0.11)';
    ctx.shadowBlur = 52;
    ctx.shadowOffsetY = 22;
    ctx.fillStyle = PALETTE.white;
    drawRoundedRect(ctx, cX, cY, cW, cH, 30);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(9, 9, 11, 0.1)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cX, cY, cW, cH, 30);
    ctx.stroke();

    // Subtle internal notebook grid lines inside the editor
    ctx.save();
    drawRoundedRect(ctx, cX, cY, cW, cH, 30);
    ctx.clip();
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.05)';
    ctx.lineWidth = 1;
    for (let gy = cY + 96; gy < cY + cH; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(cX, gy);
      ctx.lineTo(cX + cW, gy);
      ctx.stroke();
    }
    ctx.restore();

    // Clean window top bar with Gridwork BrandMark
    drawGridworkMark(
      ctx,
      cX + 54,
      cY + 52,
      18,
      1,
      'wave',
      { ring: 'rgba(9, 9, 11, 0.22)', dot: PALETTE.ink, accent },
      t
    );
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 22px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('two_sum.ts', cX + 92, cY + 53);

    // Animated syntax-highlighted code lines revealing rapidly
    const codeLines = [
      { kw: 'function ', rest: 'twoSum(nums, target) {' },
      { kw: '  const ', rest: 'seen = new Map();' },
      { kw: '  for ', rest: '(let i = 0; i < nums.length; i++) {' },
      { kw: '    const ', rest: 'need = target - nums[i];' },
      { kw: '    if ', rest: '(seen.has(need)) {' },
      { kw: '      return ', rest: '[seen.get(need), i];' },
      { kw: '    }', rest: '' },
      { kw: '    seen.set', rest: '(nums[i], i);' },
      { kw: '  }', rest: '' },
      { kw: '}', rest: '' },
    ];

    const revealLines = easeOutExpo(segmentProgress(local, 0.06, 0.85)) * codeLines.length;
    ctx.font = `500 23px ${FONT_MONO}`;
    ctx.textBaseline = 'alphabetic';

    codeLines.forEach((line, idx) => {
      const lp = clamp01(revealLines - idx);
      if (lp <= 0.01) return;
      const ly = cY + 148 + idx * 46;
      ctx.save();
      ctx.globalAlpha = lp;
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.fillText(String(idx + 1).padStart(2, '0'), cX + 38, ly);

      ctx.fillStyle = accent;
      ctx.fillText(line.kw, cX + 86, ly);
      const kwW = ctx.measureText(line.kw).width;
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(line.rest, cX + 86 + kwW, ly);
      ctx.restore();
    });

    // Primary CTA Button clicked by animated cursor at local = 0.86s
    const btnX = cX + 46;
    const btnY = cY + cH - 114;
    const btnW = cW - 92;
    const btnH = 72;
    const clickRipple = segmentProgress(local, 0.86, 1.32);
    const btnPress = local >= 0.84 && local < 0.94 ? 0.96 : 1;

    ctx.save();
    ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
    ctx.scale(btnPress, btnPress);
    ctx.translate(-btnW / 2, -btnH / 2);
    ctx.fillStyle = clickRipple > 0.02 ? PALETTE.emerald : accent;
    drawRoundedRect(ctx, 0, 0, btnW, btnH, 16);
    ctx.fill();

    if (clickRipple > 0) {
      ctx.save();
      drawRoundedRect(ctx, 0, 0, btnW, btnH, 16);
      ctx.clip();
      ctx.strokeStyle = PALETTE.white;
      ctx.globalAlpha = (1 - clickRipple) * 0.7;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(btnW * 0.6, btnH / 2, clickRipple * 340, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = PALETTE.white;
    ctx.font = `700 25px ${FONT_BODY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      clickRipple > 0.04 ? 'All 12 checks passed  ✓' : 'Run & verify code',
      btnW / 2,
      btnH / 2
    );
    ctx.restore();

    // Animated sleek cursor gliding to button
    const curMove = easeInOutExpo(segmentProgress(local, 0.3, 0.84));
    const curX = lerp(cX + 180, btnX + btnW * 0.6, curMove);
    const curY = lerp(cY + 340, btnY + btnH / 2 + 6, curMove);
    ctx.save();
    ctx.translate(curX, curY);
    ctx.fillStyle = PALETTE.ink;
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 36);
    ctx.lineTo(11, 28);
    ctx.lineTo(20, 42);
    ctx.lineTo(27, 37);
    ctx.lineTo(17, 23);
    ctx.lineTo(29, 23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // --- RIGHT FLOATING METRIC & CHECKLIST CARD ---
    ctx.save();
    const rX = lerp(1280, 1436, fan);
    const rY = 200;
    const rW = 376;
    const rH = 680;
    ctx.fillStyle = PALETTE.ice;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.08)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, rX, rY, rW, rH, 28);
    ctx.fill();
    ctx.stroke();

    // Radial readiness ring
    const ringP = easeOutExpo(segmentProgress(local, 0.14, 0.92));
    const rCx = rX + rW / 2;
    const rCy = rY + 188;
    ctx.strokeStyle = 'rgba(9, 9, 11, 0.08)';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(rCx, rCy, 96, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(rCx, rCy, 96, -Math.PI / 2, -Math.PI / 2 + ringP * Math.PI * 1.94);
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 54px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(ringP * 100)}%`, rCx, rCy + 2);

    // 3 Crisp Checklist Rows snapping on
    const checks = ['Core DSA', 'Internals', 'Roadmap'];
    for (let i = 0; i < 3; i++) {
      const cy = rY + 356 + i * 92;
      const tog = easeOutBack(segmentProgress(local, 0.22 + i * 0.14, 0.5 + i * 0.14), 1.4);
      ctx.fillStyle = PALETTE.white;
      drawRoundedRect(ctx, rX + 28, cy, rW - 56, 68, 16);
      ctx.fill();

      ctx.fillStyle = tog > 0.5 ? accent : 'rgba(9, 9, 11, 0.12)';
      ctx.beginPath();
      ctx.arc(rX + 62, cy + 34, 15 * clamp01(tog), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.ink;
      ctx.font = `700 24px ${FONT_BODY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(checks[i], rX + 94, cy + 35);
    }

    ctx.restore();
    return;
  }

  // Phase 5B (1.36 – 2.16s): RAPID 4-SHOT EDITORIAL PHOTO + PAINTED VECTOR ZOOM BURST (0.20s each!)
  const burst = local - 1.36;
  const resolveShutter = easeInOutExpo(segmentProgress(local, 2.14, 2.5));

  if (burst < 0.2) {
    // Shot 1: Tight Kinetic Zoom on Cobalt Spheres + Painted White Stipple Ring
    const u = burst / 0.2;
    drawEditorialPhoto(ctx, imgs.sculpture, 0, 0, BASE_W, BASE_H, 0, {
      zoom: lerp(1.08, 1.32, u),
    });
    drawGridworkMark(
      ctx,
      BASE_W / 2,
      BASE_H / 2,
      lerp(240, 320, u),
      1,
      'orbit',
      { ring: PALETTE.white, dot: PALETTE.white, accent },
      t * 3
    );
  } else if (burst < 0.4) {
    // Shot 2: Full-Bleed Architectural Grid + Bold Painted Cobalt Slash + Giant "52"
    const u = (burst - 0.2) / 0.2;
    drawEditorialPhoto(ctx, imgs.architecture, 0, 0, BASE_W, BASE_H, 0, {
      zoom: lerp(1.22, 1.04, u),
    });
    drawPaintedCurve(
      ctx,
      [
        [260, 860],
        [960, 480],
        [1680, 220],
      ],
      easeOutExpo(u),
      accent,
      36
    );
    ctx.fillStyle = PALETTE.white;
    ctx.font = `800 380px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(9, 9, 11, 0.28)';
    ctx.shadowBlur = 40;
    ctx.fillText('52', BASE_W / 2, BASE_H / 2 + 16);
    ctx.shadowBlur = 0;
  } else if (burst < 0.6) {
    // Shot 3: Optical Glass Prism + Concentric Painted Cobalt Ripple Rings
    const u = (burst - 0.4) / 0.2;
    drawEditorialPhoto(ctx, imgs.prism, 0, 0, BASE_W, BASE_H, 0, {
      zoom: lerp(1.05, 1.28, u),
    });
    for (let i = 1; i <= 6; i++) {
      ctx.strokeStyle = i % 2 === 0 ? accent : PALETTE.ink;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = i % 2 === 0 ? 8 : 3;
      ctx.beginPath();
      ctx.arc(BASE_W / 2, BASE_H / 2, i * 115 + u * 80, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else {
    // Shot 4: Overhead Keyboard Zoom-Out into Stark Pure White Reveal
    const u = clamp01((burst - 0.6) / 0.5);
    drawEditorialPhoto(ctx, imgs.keyboard, 0, 0, BASE_W, BASE_H, 0, {
      zoom: lerp(1.32, 1.0, u),
    });
    drawPaintedCircle(ctx, BASE_W / 2, BASE_H / 2, 340, 220, easeOutExpo(u * 1.4), accent, 14, -0.05);
  }

  // Phase 5C (2.14 – 2.50s): Crisp Pure White Circular Iris Opening Outward -> Seamless Logo Finale
  if (resolveShutter > 0.001) {
    ctx.save();
    ctx.fillStyle = PALETTE.white;
    ctx.beginPath();
    ctx.arc(BASE_W / 2, BASE_H / 2, lerp(0, 1380, resolveShutter), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* ============================================================================
 * ACT VI (12.50s – 15.00s): PURE LIGHT-MODE GRIDWORK LOGO RESOLVE
 * ============================================================================ */
function renderAct6(ctx: CanvasRenderingContext2D, t: number, config: ReelConfig) {
  const local = t - 12.5; // 0..2.5s
  const accent = config.accentColor;

  // Stark Pure White Studio Canvas — zero beige, zero eyebrows, timeless restraint
  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Measure wordmark dynamically so Mark + Wordmark lockup centers optically for ANY custom title!
  const brandLabel = (config.designerName || 'Gridwork').trim();
  const displayTitle =
    brandLabel.toUpperCase() === 'GRIDWORK' ? 'Gridwork' : brandLabel;
  const wordSize = displayTitle.length > 14 ? 116 : displayTitle.length > 10 ? 136 : 156;

  ctx.font = `800 ${wordSize}px ${FONT_DISPLAY}`;
  const textWidth = ctx.measureText(displayTitle).width;

  const markRadius = 72;
  const gap = 46;
  const totalLockupW = markRadius * 2 + gap + textWidth;
  const lockupLeft = (BASE_W - totalLockupW) / 2;

  // Mark forms dead center first, then glides smoothly left as wordmark reveals beside it!
  const markFormP = segmentProgress(local, 0.04, 0.72);
  const shiftLeftP = easeInOutExpo(segmentProgress(local, 0.42, 0.96));
  const breathe = 1 + Math.sin(local * Math.PI * 1.3) * 0.015;

  const markX = lerp(BASE_W / 2, lockupLeft + markRadius, shiftLeftP);
  const markY = BASE_H / 2;

  drawGridworkMark(
    ctx,
    markX,
    markY,
    markRadius * breathe,
    markFormP,
    'resolve',
    { ring: 'rgba(9, 9, 11, 0.24)', dot: PALETTE.ink, accent },
    t
  );

  // Bold "Gridwork" Wordmark rising cleanly out of optical mask
  const wordP = segmentProgress(local, 0.56, 1.18);
  if (wordP > 0.005) {
    ctx.save();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 ${wordSize}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    drawMaskedLine(
      ctx,
      displayTitle,
      lockupLeft + markRadius * 2 + gap,
      markY + 6,
      wordP,
      wordSize * 1.3
    );
    ctx.restore();
  }

  // Expressive painted cobalt stroke sweeping cleanly beneath the logo lockup
  const underlineP = easeOutExpo(segmentProgress(local, 0.92, 1.56));
  if (underlineP > 0.01) {
    const uLeft = lockupLeft + markRadius * 2 + gap + 6;
    const uRight = lockupLeft + totalLockupW - 6;
    const uY = markY + wordSize * 0.52;
    drawPaintedCurve(
      ctx,
      [
        [uLeft, uY + 4],
        [lerp(uLeft, uRight, 0.35), uY - 5],
        [lerp(uLeft, uRight, 0.7), uY + 3],
        [uRight, uY - 2],
      ],
      underlineP,
      accent,
      10
    );
  }
}

/**
 * Renders any exact millisecond `timeSec` (0..15.0) of the 15-second Gridwork ad onto `ctx`.
 */
export function renderShowreelFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  config: ReelConfig
) {
  const t = Math.max(0, Math.min(REEL_DURATION, timeSec));

  ctx.save();
  ctx.scale(width / BASE_W, height / BASE_H);

  if (t < 2.5) {
    renderAct1(ctx, t, config);
  } else if (t < 5.0) {
    renderAct2(ctx, t, config);
  } else if (t < 7.5) {
    renderAct3(ctx, t, config);
  } else if (t < 10.0) {
    renderAct4(ctx, t, config);
  } else if (t < 12.5) {
    renderAct5(ctx, t, config);
  } else {
    renderAct6(ctx, t, config);
  }

  ctx.restore();
}
