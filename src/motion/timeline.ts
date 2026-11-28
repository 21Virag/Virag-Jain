export const REEL_DURATION = 15.0; // seconds
export const REEL_FPS = 60;
export const REEL_TOTAL_FRAMES = REEL_DURATION * REEL_FPS; // 900 frames
export const REEL_BPM = 120;
export const REEL_BEAT_SEC = 60 / REEL_BPM; // 0.5s per beat, 30 beats total

export interface ReelScene {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  craftNotes: string;
  start: number;
  end: number;
}

export const REEL_SCENES: ReelScene[] = [
  {
    id: 'gridwork-open',
    index: 1,
    title: 'Cold Open & Gridwork Title',
    subtitle: 'Swiss frame countdown, grid shutter split & aperture match-cut',
    craftNotes: '120 BPM flash cuts · Spring overshoot · Stipple iris reveal',
    start: 0.0,
    end: 2.5,
  },
  {
    id: 'five-languages',
    index: 2,
    title: 'The 5-Language Stack',
    subtitle: 'C, C++, Java, Python & JavaScript internals + Universal Core DSA',
    craftNotes: 'Mitosis morph · 6 animated CS emblems · Cobalt whip zoom',
    start: 2.5,
    end: 5.0,
  },
  {
    id: 'bigo-velocity',
    index: 3,
    title: 'Core Concepts & Big-O Velocity',
    subtitle: 'Beat-synced CS stomps, concept marquees & live Big-O complexity curves',
    craftNotes: 'Micro-camera impact shake · O(1) to O(n²) curves · Horizon fold',
    start: 5.0,
    end: 7.5,
  },
  {
    id: 'stipple-graph',
    index: 4,
    title: 'Stipple Sphere & Knowledge Graph',
    subtitle: '3D shaded polyhedron bursting into 240 Fibonacci stipple nodes',
    craftNotes: '3D projection · Painter sorting · Magnetic blueprint grid snap',
    start: 7.5,
    end: 10.0,
  },
  {
    id: 'studio-montage',
    index: 5,
    title: 'Interactive Workspace & Montage',
    subtitle: 'Live code checks, 3-week study roadmap & 4-shot kinetic burst',
    craftNotes: 'Live test runner UI · Vector cursor click · Paper shutter close',
    start: 10.0,
    end: 12.5,
  },
  {
    id: 'gridwork-resolve',
    index: 6,
    title: 'Gridwork Signature Resolve',
    subtitle: 'Gallery paper reveal, drawn stipple mark & platform lockup',
    craftNotes: 'Stipple emblem draw · Optical baseline settle · Clean loop cue',
    start: 12.5,
    end: 15.0,
  },
];

export interface ReelConfig {
  designerName: string;
  roleTitle: string;
  disciplines: string;
  contactLine: string;
  accentColor: string;
}

export const DEFAULT_REEL_CONFIG: ReelConfig = {
  designerName: 'GRIDWORK',
  roleTitle: 'Learn to Code & Ace Technical Interviews',
  disciplines: 'C · C++ · Java · Python · JavaScript · 52 Interactive Lessons',
  contactLine: 'Interactive Blueprint · Checklists · Study Roadmaps',
  accentColor: '#2563EB',
};

export const ACCENT_PRESETS = [
  { id: 'cobalt', label: 'Gridwork Cobalt', hex: '#2563EB' },
  { id: 'vermilion', label: 'Vermilion', hex: '#FF3B1F' },
  { id: 'amber', label: 'Signal Amber', hex: '#F59E0B' },
  { id: 'emerald', label: 'Studio Emerald', hex: '#10B981' },
] as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function segmentProgress(time: number, start: number, end: number): number {
  if (end <= start) return time >= end ? 1 : 0;
  return clamp01((time - start) / (end - start));
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  if (x === 0) return 0;
  if (x === 1) return 1;
  return 1 - Math.pow(2, -10 * x);
}

export function easeInExpo(t: number): number {
  const x = clamp01(t);
  if (x === 0) return 0;
  if (x === 1) return 1;
  return Math.pow(2, 10 * x - 10);
}

export function easeInOutExpo(t: number): number {
  const x = clamp01(t);
  if (x === 0) return 0;
  if (x === 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
}

export function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t);
  if (x === 0) return 0;
  if (x === 1) return 1;
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function springOut(t: number, damping = 6.2, freq = 10.5): number {
  const x = clamp01(t);
  if (x === 0) return 0;
  if (x === 1) return 1;
  const decay = Math.exp(-damping * x);
  return 1 - decay * Math.cos(freq * x);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = segmentProgress(x, edge0, edge1);
  return t * t * (3 - 2 * t);
}

export function getSceneAtTime(time: number): ReelScene {
  const clamped = clamp(time, 0, REEL_DURATION);
  for (let i = REEL_SCENES.length - 1; i >= 0; i--) {
    if (clamped >= REEL_SCENES[i].start) {
      return REEL_SCENES[i];
    }
  }
  return REEL_SCENES[0];
}

export interface BeatInfo {
  beatIndex: number;
  beatPhase: number; // 0..1 inside current beat
  impulse: number; // fast decaying hit right on each beat
}

export function getBeatInfo(time: number): BeatInfo {
  const safeTime = Math.max(0, time);
  const exactBeat = safeTime / REEL_BEAT_SEC;
  const beatIndex = Math.floor(exactBeat);
  const beatPhase = exactBeat - beatIndex;
  const impulse = Math.exp(-beatPhase * 9);
  return { beatIndex, beatPhase, impulse };
}

export function formatTimecode(timeSec: number): string {
  const clamped = clamp(timeSec, 0, REEL_DURATION);
  const totalHundredths = Math.round(clamped * 100);
  const secs = Math.floor(totalHundredths / 100);
  const hundredths = totalHundredths % 100;
  return `00:${String(secs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

export function getFrameNumber(timeSec: number): number {
  return clamp(Math.round(timeSec * REEL_FPS), 0, REEL_TOTAL_FRAMES);
}

/* Deterministic PRNG for procedural particles & textures */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Pure 3D Geometry & Projection Math for Act IV */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export function rotate3D(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate around X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = p.y * cx - p.z * sx;
  const z1 = p.y * sx + p.z * cx;

  // Rotate around Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = p.x * cy + z1 * sy;
  const z2 = -p.x * sy + z1 * cy;

  // Rotate around Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return {
    x: x2 * cz - y1 * sz,
    y: x2 * sz + y1 * cz,
    z: z2,
  };
}

export function project3D(
  p: Vec3,
  focalLength: number,
  cameraZ: number
): { x: number; y: number; scale: number; depth: number } {
  const depth = Math.max(0.2, cameraZ - p.z);
  const scale = focalLength / depth;
  return {
    x: p.x * scale,
    y: p.y * scale,
    scale,
    depth,
  };
}

export interface PolyhedronData {
  vertices: Vec3[];
  faces: [number, number, number][];
}

export function buildIcosahedron(): PolyhedronData {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: [number, number, number][] = [
    [-1, phi, 0],
    [1, phi, 0],
    [-1, -phi, 0],
    [1, -phi, 0],
    [0, -1, phi],
    [0, 1, phi],
    [0, -1, -phi],
    [0, 1, -phi],
    [phi, 0, -1],
    [phi, 0, 1],
    [-phi, 0, -1],
    [-phi, 0, 1],
  ];

  const vertices: Vec3[] = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });

  const faces: [number, number, number][] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];

  return { vertices, faces };
}

export interface SphereParticle {
  base: Vec3;
  burstDir: Vec3;
  size: number;
  accentKind: 0 | 1 | 2;
  gridCol: number;
  gridRow: number;
}

export function buildFibonacciParticles(count: number, seed = 2026): SphereParticle[] {
  const rng = mulberry32(seed);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const cols = 20;
  const rows = Math.ceil(count / cols);
  const particles: SphereParticle[] = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;

    const jitterScale = 1.2 + rng() * 1.4;
    const rChoice = rng();
    const accentKind: 0 | 1 | 2 = rChoice > 0.84 ? 1 : rChoice > 0.72 ? 2 : 0;

    particles.push({
      base: { x, y, z },
      burstDir: {
        x: x * jitterScale + (rng() - 0.5) * 0.4,
        y: y * jitterScale + (rng() - 0.5) * 0.4,
        z: z * jitterScale + (rng() - 0.5) * 0.4,
      },
      size: 1.6 + rng() * 2.8,
      accentKind,
      gridCol: i % cols,
      gridRow: Math.floor(i / cols) / Math.max(1, rows - 1),
    });
  }

  return particles;
}
