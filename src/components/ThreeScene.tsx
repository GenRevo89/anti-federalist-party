"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo, Suspense, useEffect, useState, type RefObject } from "react";
import * as THREE from "three";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

export type SceneTheme =
  | "main"
  | "library"
  | "chapters"
  | "county"
  | "refutations"
  | "transparency"
  | "matrix"
  | "compare";

const N = 960;
const MAX_EDGES = 640;
const MAIN_ZONES = [0, 0.16, 0.34, 0.52, 0.72, 0.88];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

// Deterministic pseudo-random generator so formations are 100% consistent across renders
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface FormationData {
  positions: Float32Array; // length N * 3
  edges: Uint16Array; // length MAX_EDGES * 2 (pairs of particle indices)
  edgeCount: number;
}

function createFormation(
  fillPositions: (pos: Float32Array, rand: () => number) => void,
  fillEdges: (edges: Uint16Array, pos: Float32Array) => number,
  seed: number
): FormationData {
  const positions = new Float32Array(N * 3);
  const edges = new Uint16Array(MAX_EDGES * 2);
  const rand = mulberry32(seed);
  fillPositions(positions, rand);
  const edgeCount = Math.min(MAX_EDGES, fillEdges(edges, positions));
  return { positions, edges, edgeCount };
}

function setPt(arr: Float32Array, i: number, x: number, y: number, z: number) {
  const o = i * 3;
  arr[o] = x;
  arr[o + 1] = y;
  arr[o + 2] = z;
}

/* ---------- Civic Monument Formations ---------- */

// 1. Hero: The Sovereign Architectural Seal (fluted sphere + meridian compass rings)
function heroSealForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const phi = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        if (i < 660) {
          // Precision Fibonacci sovereign globe
          const y = 1 - (i / 659) * 2;
          const r = Math.sqrt(Math.max(0, 1 - y * y));
          const th = phi * i;
          const rad = 1.65 + Math.sin(th * 6) * 0.04;
          setPt(pos, i, r * Math.cos(th) * rad, y * rad, r * Math.sin(th) * rad);
        } else if (i < 840) {
          // Equatorial constitutional compass band
          const t = (i - 660) / 180;
          const ang = t * Math.PI * 2;
          const rad = 2.45 + (i % 2 === 0 ? 0.06 : -0.06);
          setPt(pos, i, Math.cos(ang) * rad, Math.sin(ang * 4) * 0.08, Math.sin(ang) * rad);
        } else {
          // Outer ambient starfield halo
          const u = rand() * Math.PI * 2;
          const v = Math.acos(2 * rand() - 1);
          const rad = 3.1 + rand() * 1.9;
          setPt(
            pos,
            i,
            rad * Math.sin(v) * Math.cos(u),
            rad * Math.cos(v) * 0.72,
            rad * Math.sin(v) * Math.sin(u)
          );
        }
      }
    },
    (edges) => {
      let e = 0;
      // Compass band ring edges
      for (let i = 660; i < 839 && e < MAX_EDGES; i++) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 1;
        e++;
      }
      // Meridian chords across the sphere
      for (let i = 0; i < 420 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = (i + 13) % 660;
        e++;
      }
      return e;
    },
    1787
  );
}

// 2. Prophecy: Centralization Fracture (dense core pushing fractured radial shards outward)
function fractureForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const phi = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const th = phi * i;
        if (i < 220) {
          // Dense bureaucratic core
          const rad = 0.55 + rand() * 0.35;
          setPt(pos, i, r * Math.cos(th) * rad, y * rad, r * Math.sin(th) * rad);
        } else {
          // Fractured radial explosion rays
          const ray = i % 16;
          const rayY = 1 - (ray / 15) * 2;
          const rayR = Math.sqrt(Math.max(0, 1 - rayY * rayY));
          const rayTh = phi * ray * 3.1;
          const dist = 1.4 + ((i - 220) / (N - 220)) * 3.2;
          const jitter = 0.22;
          setPt(
            pos,
            i,
            rayR * Math.cos(rayTh) * dist + (rand() - 0.5) * jitter,
            rayY * dist * 0.85 + (rand() - 0.5) * jitter,
            rayR * Math.sin(rayTh) * dist + (rand() - 0.5) * jitter
          );
        }
      }
    },
    (edges) => {
      let e = 0;
      // Radial stress fractures radiating from core outward
      for (let i = 220; i < N - 16 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 16;
        e++;
      }
      return e;
    },
    1788
  );
}

// 3. Pillars: Three Classical Fluted Ionic Columns (Access · Agency · Accountability)
function pillarsForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const cols = [-2.15, 0, 2.15];
      const perCol = 280;
      for (let c = 0; c < 3; c++) {
        const baseIdx = c * perCol;
        for (let i = 0; i < perCol; i++) {
          const idx = baseIdx + i;
          const t = i / (perCol - 1);
          const flute = i % 10;
          const angle = (flute / 10) * Math.PI * 2;
          // Capital & plinth flares at top and bottom of each column
          const isCapOrBase = t < 0.08 || t > 0.92;
          const rad = isCapOrBase ? 0.52 : 0.34;
          const y = t * 4.2 - 2.1;
          setPt(pos, idx, cols[c] + Math.cos(angle) * rad, y, Math.sin(angle) * rad);
        }
      }
      // Architrave lintel & plinth bar connecting all three pillars
      for (let i = 840; i < N; i++) {
        const t = (i - 840) / (N - 840 - 1);
        const top = i % 2 === 0;
        const x = (t - 0.5) * 5.4;
        const y = top ? 2.28 : -2.28;
        const z = (rand() - 0.5) * 0.45;
        setPt(pos, i, x, y, z);
      }
    },
    (edges) => {
      let e = 0;
      // Vertical flute lines along each column
      for (let c = 0; c < 3; c++) {
        const base = c * 280;
        for (let i = 0; i < 260 && e < MAX_EDGES; i += 2) {
          edges[e * 2] = base + i;
          edges[e * 2 + 1] = base + i + 10;
          e++;
        }
      }
      // Top and bottom architrave beams
      for (let i = 840; i < N - 2 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 2;
        e++;
      }
      return e;
    },
    1791
  );
}

// 4. Platform: Six-Node Decentralized Hexagonal Civic Lattice
function latticeForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const hubs: [number, number, number][] = [];
      for (let h = 0; h < 6; h++) {
        const ang = (h / 6) * Math.PI * 2;
        hubs.push([Math.cos(ang) * 2.15, Math.sin(ang) * 1.45, Math.sin(ang * 2) * 0.55]);
      }
      const perHub = 140;
      for (let h = 0; h < 6; h++) {
        const [hx, hy, hz] = hubs[h];
        for (let i = 0; i < perHub; i++) {
          const idx = h * perHub + i;
          const u = (i / perHub) * Math.PI * 2;
          const ring = (i % 5) + 1;
          const r = ring * 0.14;
          const zOff = (rand() - 0.5) * 0.25;
          setPt(pos, idx, hx + Math.cos(u * 3) * r, hy + Math.sin(u * 3) * r, hz + zOff);
        }
      }
      // Inter-hub bridges
      for (let i = 840; i < N; i++) {
        const seg = i % 6;
        const a = hubs[seg];
        const b = hubs[(seg + 1) % 6];
        const t = ((i - 840) / (N - 840)) % 1;
        setPt(pos, i, lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
      }
    },
    (edges) => {
      let e = 0;
      for (let h = 0; h < 6; h++) {
        const base = h * 140;
        for (let i = 0; i < 120 && e < MAX_EDGES; i += 2) {
          edges[e * 2] = base + i;
          edges[e * 2 + 1] = base + ((i + 5) % 140);
          e++;
        }
      }
      // Connect hub centers to neighboring hubs
      for (let h = 0; h < 6 && e < MAX_EDGES; h++) {
        edges[e * 2] = h * 140;
        edges[e * 2 + 1] = ((h + 1) % 6) * 140;
        e++;
        edges[e * 2] = h * 140;
        edges[e * 2 + 1] = ((h + 3) % 6) * 140;
        e++;
      }
      return e;
    },
    2026
  );
}

// 5. Transparency: EIP-2535 Diamond Proxy Crystal (octahedral gem + 5 orbiting facet planes)
function diamondForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const verts: [number, number, number][] = [
        [0, 2.15, 0],
        [0, -2.15, 0],
        [1.55, 0, 0],
        [-1.55, 0, 0],
        [0, 0, 1.55],
        [0, 0, -1.55],
      ];
      const octEdges: [number, number][] = [
        [0, 2], [0, 3], [0, 4], [0, 5],
        [1, 2], [1, 3], [1, 4], [1, 5],
        [2, 4], [4, 3], [3, 5], [5, 2],
      ];
      // 480 points along diamond wireframe edges
      for (let i = 0; i < 480; i++) {
        const edge = octEdges[i % octEdges.length];
        const t = Math.floor(i / octEdges.length) / 40;
        const a = verts[edge[0]];
        const b = verts[edge[1]];
        setPt(pos, i, lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));
      }
      // 5 orbiting facet clusters (Registry, Treasury, Governance, Endorsement, Audit)
      for (let f = 0; f < 5; f++) {
        const ang = (f / 5) * Math.PI * 2;
        const cx = Math.cos(ang) * 2.55;
        const cz = Math.sin(ang) * 2.55;
        const cy = Math.sin(ang * 2) * 0.45;
        for (let k = 0; k < 96; k++) {
          const idx = 480 + f * 96 + k;
          const a = (k / 96) * Math.PI * 2;
          const rad = 0.22 + (k % 3) * 0.12;
          setPt(
            pos,
            idx,
            cx + Math.cos(a) * rad,
            cy + Math.sin(a) * rad * 0.7,
            cz + (rand() - 0.5) * 0.18
          );
        }
      }
    },
    (edges) => {
      let e = 0;
      // Wireframe ribs of central octahedron
      for (let i = 0; i < 468 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 12;
        e++;
      }
      // Spokes from diamond core to each of the 5 facets
      for (let f = 0; f < 5 && e < MAX_EDGES; f++) {
        const fCenter = 480 + f * 96;
        edges[e * 2] = 0;
        edges[e * 2 + 1] = fCenter;
        e++;
        edges[e * 2] = 1;
        edges[e * 2 + 1] = fCenter;
        e++;
        // Facet ring links
        for (let k = 0; k < 60 && e < MAX_EDGES; k += 2) {
          edges[e * 2] = fCenter + k;
          edges[e * 2 + 1] = fCenter + ((k + 3) % 96);
          e++;
        }
      }
      return e;
    },
    2535
  );
}

// 6. Origin & Join: Rising National Horizon Constellation
function horizonNetworkForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const x = (t - 0.5) * 6.8;
        const ridge = Math.sin(x * 1.1) * 0.55 + Math.cos(x * 2.3) * 0.25;
        const layer = i % 6;
        const y = ridge + (layer - 2.5) * 0.55 + (rand() - 0.5) * 0.35;
        const z = (rand() - 0.5) * 2.4;
        setPt(pos, i, x, y, z);
      }
    },
    (edges) => {
      let e = 0;
      for (let i = 0; i < N - 12 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 6;
        e++;
      }
      return e;
    },
    1850
  );
}

// 7. Library: Unfurling Constitutional Parchment Scroll
function scrollArchiveForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const row = i % 16;
        const col = Math.floor(i / 16) / (N / 16);
        const angle = col * Math.PI * 3.2;
        const radius = 0.75 + col * 1.75;
        const y = (row / 15 - 0.5) * 3.4 + Math.sin(angle) * 0.15;
        setPt(
          pos,
          i,
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius * 0.55 + (rand() - 0.5) * 0.08
        );
      }
    },
    (edges) => {
      let e = 0;
      for (let i = 0; i < N - 16 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 16;
        e++;
      }
      return e;
    },
    17870
  );
}

// 8. Chapters: Connected 50-State Civic Shield Mesh
function chaptersShieldForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const clusters = 12;
      const per = Math.floor(N / clusters);
      for (let c = 0; c < clusters; c++) {
        const ang = (c / clusters) * Math.PI * 2;
        const rad = c % 2 === 0 ? 2.4 : 1.35;
        const cx = Math.cos(ang) * rad;
        const cy = Math.sin(ang) * rad * 0.75;
        const cz = Math.sin(c * 1.9) * 0.8;
        for (let k = 0; k < per; k++) {
          const idx = c * per + k;
          if (idx >= N) break;
          const a = (k / per) * Math.PI * 2;
          const r = 0.15 + rand() * 0.42;
          setPt(pos, idx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz + (rand() - 0.5) * 0.35);
        }
      }
    },
    (edges) => {
      let e = 0;
      const per = Math.floor(N / 12);
      // Inter-cluster mesh links
      for (let c = 0; c < 12 && e < MAX_EDGES; c++) {
        const next = (c + 1) % 12;
        const opp = (c + 5) % 12;
        for (let k = 0; k < 24 && e < MAX_EDGES; k += 2) {
          edges[e * 2] = c * per + k;
          edges[e * 2 + 1] = next * per + k;
          e++;
        }
        edges[e * 2] = c * per;
        edges[e * 2 + 1] = opp * per;
        e++;
      }
      return e;
    },
    5050
  );
}

// 9. County: Town Hall Rotunda & Concentric Assembly
function countyRotundaForm(): FormationData {
  return createFormation(
    (pos, rand) => {
      const phi = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        if (i < 540) {
          // Classical dome hemisphere
          const y = 0.05 + (i / 539) * 0.95;
          const r = Math.sqrt(Math.max(0, 1 - y * y)) * 2.15;
          const th = phi * i;
          setPt(pos, i, r * Math.cos(th), y * 2.0 - 0.25, r * Math.sin(th));
        } else {
          // 12 rotunda columns below
          const k = i - 540;
          const col = k % 12;
          const t = Math.floor(k / 12) / Math.ceil((N - 540) / 12);
          const ang = (col / 12) * Math.PI * 2;
          setPt(
            pos,
            i,
            Math.cos(ang) * 2.05 + (rand() - 0.5) * 0.05,
            -0.25 - t * 1.95,
            Math.sin(ang) * 2.05 + (rand() - 0.5) * 0.05
          );
        }
      }
    },
    (edges) => {
      let e = 0;
      for (let i = 540; i < N - 12 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 12;
        e++;
      }
      for (let i = 0; i < 240 && e < MAX_EDGES; i += 2) {
        edges[e * 2] = i;
        edges[e * 2 + 1] = i + 8;
        e++;
      }
      return e;
    },
    3216
  );
}

/* ---------- Theme Palette Registry ---------- */
const THEME_PALETTES: Record<
  SceneTheme,
  { primary: string; secondary: string; ring1: string; ring2: string; ring3: string; opacity: number }
> = {
  main: { primary: "#2EC4B6", secondary: "#C9A94E", ring1: "#2EC4B6", ring2: "#C9A94E", ring3: "#0D7377", opacity: 0.92 },
  library: { primary: "#C9A94E", secondary: "#E8D48B", ring1: "#C9A94E", ring2: "#E8D48B", ring3: "#8B6E24", opacity: 0.85 },
  chapters: { primary: "#2EC4B6", secondary: "#4DD8CC", ring1: "#2EC4B6", ring2: "#0D7377", ring3: "#C9A94E", opacity: 0.85 },
  county: { primary: "#C9A94E", secondary: "#2EC4B6", ring1: "#C9A94E", ring2: "#2EC4B6", ring3: "#E8D48B", opacity: 0.85 },
  refutations: { primary: "#EF4444", secondary: "#2EC4B6", ring1: "#EF4444", ring2: "#C9A94E", ring3: "#2EC4B6", opacity: 0.78 },
  transparency: { primary: "#8B5CF6", secondary: "#2EC4B6", ring1: "#8B5CF6", ring2: "#2EC4B6", ring3: "#C9A94E", opacity: 0.85 },
  compare: { primary: "#2EC4B6", secondary: "#F59E0B", ring1: "#2EC4B6", ring2: "#F59E0B", ring3: "#0D7377", opacity: 0.72 },
  matrix: { primary: "#2EC4B6", secondary: "#C9A94E", ring1: "#0D7377", ring2: "#2EC4B6", ring3: "#C9A94E", opacity: 0.22 },
};

/* ---------- Custom Bokeh Glow Point Cloud Shader ---------- */
const PARTICLE_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aMix;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float pulse = 0.82 + 0.18 * sin(uTime * 1.8 + aPhase);
    gl_PointSize = aSize * pulse * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
    vColor = mix(uColorA, uColorB, aMix);
    vAlpha = clamp(1.25 - (-mvPosition.z * 0.085), 0.25, 1.0);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    float hot = smoothstep(0.22, 0.0, d);
    vec3 col = vColor + vec3(hot * 0.35);
    gl_FragColor = vec4(col, core * vAlpha * uOpacity);
  }
`;

/* ---------- Monument Particle + Constellation Lattice ---------- */
function MonumentSystem({
  scrollRef,
  theme,
  reducedMotion,
}: {
  scrollRef: RefObject<number>;
  theme: SceneTheme;
  reducedMotion: boolean;
}) {
  const formations = useMemo(
    () => ({
      hero: heroSealForm(),
      fracture: fractureForm(),
      pillars: pillarsForm(),
      lattice: latticeForm(),
      diamond: diamondForm(),
      horizon: horizonNetworkForm(),
      scroll: scrollArchiveForm(),
      shield: chaptersShieldForm(),
      rotunda: countyRotundaForm(),
    }),
    []
  );

  const curPos = useMemo(() => new Float32Array(formations.hero.positions), [formations]);
  const linePos = useMemo(() => new Float32Array(MAX_EDGES * 2 * 3), []);

  const { sizes, mixes, phases } = useMemo(() => {
    const rand = mulberry32(9991);
    const s = new Float32Array(N);
    const m = new Float32Array(N);
    const p = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      s[i] = 1.6 + rand() * 2.4;
      m[i] = rand();
      p[i] = rand() * Math.PI * 2;
    }
    return { sizes: s, mixes: m, phases: p };
  }, []);

  const pointsGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(curPos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return g;
  }, [curPos, sizes, mixes, phases]);

  const linesGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    return g;
  }, [linePos]);

  const colorA = useRef(new THREE.Color(THEME_PALETTES.main.primary));
  const colorB = useRef(new THREE.Color(THEME_PALETTES.main.secondary));
  const targetA = useMemo(() => new THREE.Color(), []);
  const targetB = useMemo(() => new THREE.Color(), []);

  const shaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX,
        fragmentShader: PARTICLE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 1.75) : 1 },
          uColorA: { value: colorA.current },
          uColorB: { value: colorB.current },
          uOpacity: { value: 0.9 },
        },
      }),
    []
  );

  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#2EC4B6"),
        transparent: true,
        opacity: 0.13,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      pointsGeom.dispose();
      linesGeom.dispose();
      shaderMat.dispose();
      lineMat.dispose();
    };
  }, [pointsGeom, linesGeom, shaderMat, lineMat]);

  useFrame(({ clock }, rawDelta) => {
    if (typeof document !== "undefined" && document.hidden) return;
    const delta = Math.min(rawDelta, 0.05);
    const time = reducedMotion ? 0 : clock.getElapsedTime();
    const scroll = scrollRef.current ?? 0;

    // Pick active theme sequence & palette
    const palette = THEME_PALETTES[theme] || THEME_PALETTES.main;
    let seq: FormationData[];
    let zones: number[];

    switch (theme) {
      case "library":
        seq = [formations.scroll, formations.pillars, formations.horizon];
        zones = [0, 0.45, 0.85];
        break;
      case "chapters":
        seq = [formations.shield, formations.lattice, formations.horizon];
        zones = [0, 0.45, 0.85];
        break;
      case "county":
        seq = [formations.rotunda, formations.shield];
        zones = [0, 0.55];
        break;
      case "refutations":
        seq = [formations.fracture, formations.pillars, formations.hero];
        zones = [0, 0.5, 0.9];
        break;
      case "transparency":
        seq = [formations.diamond, formations.lattice, formations.hero];
        zones = [0, 0.48, 0.88];
        break;
      case "compare":
        seq = [formations.lattice, formations.pillars];
        zones = [0, 0.55];
        break;
      case "matrix":
        seq = [formations.horizon];
        zones = [0];
        break;
      default:
        seq = [
          formations.hero,
          formations.fracture,
          formations.pillars,
          formations.lattice,
          formations.diamond,
          formations.horizon,
        ];
        zones = MAIN_ZONES;
        break;
    }

    let zi = 0;
    while (zi < zones.length - 1 && zones[zi + 1] <= scroll) zi++;
    const fromForm = seq[Math.min(zi, seq.length - 1)];
    const toForm = seq[Math.min(zi + 1, seq.length - 1)];
    const zStart = zones[zi];
    const zEnd = zones[Math.min(zi + 1, zones.length - 1)];
    const blend = zStart === zEnd ? 0 : smoothstep((scroll - zStart) / (zEnd - zStart));

    // Dynamic color shift on homepage sections (Prophecy shifts subtle crimson, Transparency shifts subtle violet)
    if (theme === "main" && scroll > 0.12 && scroll < 0.30) {
      targetA.set("#EF4444");
      targetB.set("#C9A94E");
    } else if (theme === "main" && scroll > 0.64 && scroll < 0.84) {
      targetA.set("#8B5CF6");
      targetB.set("#2EC4B6");
    } else {
      targetA.set(palette.primary);
      targetB.set(palette.secondary);
    }

    const colorAlpha = 1 - Math.exp(-3.2 * delta);
    colorA.current.lerp(targetA, colorAlpha);
    colorB.current.lerp(targetB, colorAlpha);
    lineMat.color.lerp(colorA.current, colorAlpha);
    lineMat.opacity = lerp(lineMat.opacity, palette.opacity * 0.15, colorAlpha);

    shaderMat.uniforms.uTime.value = time;
    shaderMat.uniforms.uOpacity.value = lerp(shaderMat.uniforms.uOpacity.value, palette.opacity, colorAlpha);

    // Morph particle buffer in-place — ZERO heap allocations
    const fromArr = fromForm.positions;
    const toArr = toForm.positions;
    const posAttr = pointsGeom.getAttribute("position") as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const posSmooth = reducedMotion ? 1 : 1 - Math.exp(-4.8 * delta);

    for (let i = 0; i < N; i++) {
      const o = i * 3;
      const tx = lerp(fromArr[o], toArr[o], blend);
      const ty = lerp(fromArr[o + 1], toArr[o + 1], blend);
      const tz = lerp(fromArr[o + 2], toArr[o + 2], blend);

      const driftX = reducedMotion ? 0 : Math.sin(time * 0.45 + i * 0.17) * 0.025;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.38 + i * 0.13) * 0.025;
      const driftZ = reducedMotion ? 0 : Math.sin(time * 0.31 + i * 0.21) * 0.02;

      posArr[o] = lerp(posArr[o], tx + driftX, posSmooth);
      posArr[o + 1] = lerp(posArr[o + 1], ty + driftY, posSmooth);
      posArr[o + 2] = lerp(posArr[o + 2], tz + driftZ, posSmooth);
    }
    posAttr.needsUpdate = true;

    // Update constellation filament buffer using active formation's edge list
    const activeEdges = blend > 0.5 ? toForm : fromForm;
    const edgeIdx = activeEdges.edges;
    const edgeCount = activeEdges.edgeCount;
    const lAttr = linesGeom.getAttribute("position") as THREE.BufferAttribute;
    const lArr = lAttr.array as Float32Array;

    for (let e = 0; e < edgeCount; e++) {
      const a = edgeIdx[e * 2] * 3;
      const b = edgeIdx[e * 2 + 1] * 3;
      const lo = e * 6;
      lArr[lo] = posArr[a];
      lArr[lo + 1] = posArr[a + 1];
      lArr[lo + 2] = posArr[a + 2];
      lArr[lo + 3] = posArr[b];
      lArr[lo + 4] = posArr[b + 1];
      lArr[lo + 5] = posArr[b + 2];
    }
    linesGeom.setDrawRange(0, edgeCount * 2);
    lAttr.needsUpdate = true;
  });

  return (
    <group>
      <points geometry={pointsGeom} material={shaderMat} />
      <lineSegments geometry={linesGeom} material={lineMat} />
    </group>
  );
}

/* ---------- Calibrated Monument Astrolabe Rings ---------- */
function AstrolabeRings({
  scrollRef,
  theme,
  reducedMotion,
}: {
  scrollRef: RefObject<number>;
  theme: SceneTheme;
  reducedMotion: boolean;
}) {
  const r1 = useRef<THREE.Mesh>(null);
  const r2 = useRef<THREE.Mesh>(null);
  const r3 = useRef<THREE.Mesh>(null);
  const m1 = useRef<THREE.MeshBasicMaterial>(null);
  const m2 = useRef<THREE.MeshBasicMaterial>(null);
  const m3 = useRef<THREE.MeshBasicMaterial>(null);

  const c1 = useMemo(() => new THREE.Color(), []);
  const c2 = useMemo(() => new THREE.Color(), []);
  const c3 = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }, rawDelta) => {
    if (typeof document !== "undefined" && document.hidden) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const scroll = scrollRef.current ?? 0;
    const pal = THEME_PALETTES[theme] || THEME_PALETTES.main;
    const ease = 1 - Math.exp(-3.5 * delta);

    c1.set(pal.ring1);
    c2.set(pal.ring2);
    c3.set(pal.ring3);

    if (m1.current) {
      m1.current.color.lerp(c1, ease);
      m1.current.opacity = lerp(m1.current.opacity, 0.36 * pal.opacity, ease);
    }
    if (m2.current) {
      m2.current.color.lerp(c2, ease);
      m2.current.opacity = lerp(m2.current.opacity, 0.26 * pal.opacity, ease);
    }
    if (m3.current) {
      m3.current.color.lerp(c3, ease);
      m3.current.opacity = lerp(m3.current.opacity, 0.18 * pal.opacity, ease);
    }

    const expand = 1 + Math.sin(scroll * Math.PI) * 0.35;
    if (r1.current) {
      const s = lerp(r1.current.scale.x, expand, ease);
      r1.current.scale.setScalar(s);
      r1.current.rotation.x = t * 0.14 + scroll * Math.PI * 0.9;
      r1.current.rotation.y = t * 0.07;
    }
    if (r2.current) {
      const s = lerp(r2.current.scale.x, expand * 1.08, ease);
      r2.current.scale.setScalar(s);
      r2.current.rotation.y = t * 0.11 + scroll * Math.PI * 1.2;
      r2.current.rotation.x = Math.PI / 3 + scroll * 0.4;
    }
    if (r3.current) {
      const s = lerp(r3.current.scale.x, expand * 1.16, ease);
      r3.current.scale.setScalar(s);
      r3.current.rotation.z = t * 0.08 + scroll * Math.PI * 0.6;
    }
  });

  return (
    <group>
      <mesh ref={r1}>
        <torusGeometry args={[2.15, 0.0045, 12, 128]} />
        <meshBasicMaterial ref={m1} color="#2EC4B6" transparent opacity={0.36} />
      </mesh>
      <mesh ref={r2} rotation={[Math.PI / 3, Math.PI / 6, 0]}>
        <torusGeometry args={[2.55, 0.004, 12, 128]} />
        <meshBasicMaterial ref={m2} color="#C9A94E" transparent opacity={0.26} />
      </mesh>
      <mesh ref={r3} rotation={[-Math.PI / 4, 0, Math.PI / 5]}>
        <torusGeometry args={[2.95, 0.0035, 12, 128]} />
        <meshBasicMaterial ref={m3} color="#0D7377" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

/* ---------- Root Camera & Parallax Rig ---------- */
function SceneContent({
  scrollRef,
  theme,
  reducedMotion,
}: {
  scrollRef: RefObject<number>;
  theme: SceneTheme;
  reducedMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const pointerSmooth = useRef({ x: 0, y: 0 });

  useFrame(({ clock, pointer, camera }, rawDelta) => {
    if (typeof document !== "undefined" && document.hidden) return;
    if (!group.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const scroll = scrollRef.current ?? 0;

    const ease = 1 - Math.exp(-3.0 * delta);
    pointerSmooth.current.x = lerp(pointerSmooth.current.x, pointer.x, ease);
    pointerSmooth.current.y = lerp(pointerSmooth.current.y, pointer.y, ease);

    const rotSpeed = theme === "library" ? 0.035 : theme === "matrix" ? 0.015 : 0.055;
    group.current.rotation.y = t * rotSpeed + pointerSmooth.current.x * 0.16;
    group.current.rotation.x = pointerSmooth.current.y * 0.11;
    group.current.rotation.z = pointerSmooth.current.x * 0.04;

    // Subtle camera depth breath tied to scroll
    const targetZ = 6.3 - Math.sin(scroll * Math.PI) * 0.55;
    camera.position.z = lerp(camera.position.z, targetZ, ease);
  });

  return (
    <group ref={group}>
      <MonumentSystem scrollRef={scrollRef} theme={theme} reducedMotion={reducedMotion} />
      <AstrolabeRings scrollRef={scrollRef} theme={theme} reducedMotion={reducedMotion} />
    </group>
  );
}

export default function ThreeScene({
  scrollRef,
  theme = "main",
}: {
  scrollRef: RefObject<number>;
  theme?: SceneTheme;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [enableBloom, setEnableBloom] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    // Disable bloom postprocessing on low-core mobile devices for locked 60fps
    const cores = navigator.hardwareConcurrency || 4;
    const isNarrow = window.innerWidth < 768;
    setEnableBloom(!mq.matches && !(isNarrow && cores <= 4));

    return () => mq.removeEventListener("change", onChange);
  }, []);

  const bloomIntensity = theme === "matrix" ? 0.2 : theme === "library" ? 0.72 : 0.62;

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.3], fov: 45 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <SceneContent scrollRef={scrollRef} theme={theme} reducedMotion={reducedMotion} />
      {enableBloom && theme !== "matrix" && (
        <Suspense fallback={null}>
          <EffectComposer multisampling={0}>
            <Bloom
              luminanceThreshold={0.12}
              luminanceSmoothing={0.85}
              intensity={bloomIntensity}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      )}
    </Canvas>
  );
}
