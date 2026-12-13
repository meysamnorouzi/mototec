"use client";

import { useEffect, useRef, useState } from "react";

import { Motorcycle } from "@/components/motorcycle";
import type { Silhouette } from "@/lib/moto/models";
import type { RealAsset } from "@/lib/moto/real3d";

type Three = typeof import("three");
type Vec3 = [number, number, number];
type Pose = { p: Vec3; r?: Vec3; s: Vec3 };

const PARTS = [
  "wheelF",
  "wheelR",
  "fork",
  "frame",
  "downtube",
  "swingarm",
  "engine",
  "head",
  "tank",
  "seat",
  "tail",
  "taillight",
  "exhaust",
  "headlight",
  "cowl",
  "handlebar",
  "fairing",
  "screen",
  "body",
  "shield",
  "floor",
  "battery",
  "panniers",
  "bash",
] as const;

type Part = (typeof PARTS)[number];
type Layout = Record<Part, Pose>;

/* ───────────── Poses: every silhouette is the same parts in different places ───────────── */

/** A part whose unit geometry runs up +Y from its origin, stretched from a to b. */
function tube(a: [number, number], b: [number, number], radius = 1, z = 0): Pose {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return { p: [a[0], a[1], z], r: [0, 0, Math.atan2(-dx, dy)], s: [radius, Math.hypot(dx, dy), radius] };
}

/** A part whose unit geometry runs along X, centred. */
function pipe(center: Vec3, length: number, radius: number, angle: number): Pose {
  return { p: center, r: [0, 0, angle], s: [length, radius, radius] };
}

const at = (p: Vec3, s: Vec3, rz = 0): Pose => ({ p, r: [0, 0, rz], s });
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hidden = (pose: Pose): Pose => ({ ...pose, s: [0.0001, 0.0001, 0.0001] });

const NAKED: Layout = {
  wheelF: at([1.05, 0.6, 0], [0.6, 0.6, 0.6]),
  wheelR: at([-1.05, 0.62, 0], [0.62, 0.62, 0.82]),
  fork: tube([1.05, 0.6], [0.78, 1.36]),
  frame: tube([0.78, 1.34], [-0.32, 1.05], 0.055),
  downtube: tube([0.72, 1.25], [0.15, 0.42], 0.05),
  swingarm: tube([-0.32, 0.72], [-1.05, 0.62]),
  engine: at([0.08, 0.62, 0], [0.62, 0.48, 0.34]),
  head: at([0.3, 0.98, 0], [0.28, 0.26, 0.3], -0.35),
  tank: at([0.32, 1.34, 0], [0.46, 0.2, 0.27], -0.15),
  seat: at([-0.35, 1.24, 0], [0.42, 0.07, 0.2], 0.06),
  tail: at([-0.85, 1.33, 0], [0.32, 0.07, 0.12], 0.22),
  taillight: at([-1.14, 1.4, 0], [0.04, 0.035, 0.1]),
  exhaust: pipe([-0.62, 0.66, 0.2], 0.55, 0.075, 0.28),
  headlight: at([1.0, 1.3, 0], [0.09, 0.09, 0.09]),
  cowl: at([0.93, 1.33, 0], [0.13, 0.15, 0.17]),
  handlebar: at([0.74, 1.56, 0], [0.022, 0.022, 0.9]),
  fairing: hidden(at([0.72, 1.12, 0], [0.55, 0.4, 0.3], -0.45)),
  screen: hidden(at([0.86, 1.55, 0], [0.03, 0.22, 0.26], 0.6)),
  body: hidden(at([-0.5, 0.82, 0], [0.62, 0.3, 0.3])),
  shield: hidden(at([0.66, 0.92, 0], [0.13, 0.48, 0.3], 0.28)),
  floor: hidden(at([0.08, 0.5, 0], [0.75, 0.06, 0.36])),
  battery: hidden(at([0.05, 0.5, 0], [0.72, 0.22, 0.34])),
  panniers: hidden(at([-0.78, 1.05, 0], [0.45, 0.34, 1])),
  bash: hidden(at([0.12, 0.38, 0], [0.5, 0.05, 0.3])),
};

function layout(overrides: Partial<Layout>): Layout {
  return { ...NAKED, ...overrides };
}

/** Hide every part not listed as visible for this silhouette. */
function only(visible: Part[], base: Layout): Layout {
  const out = {} as Layout;
  for (const part of PARTS) out[part] = visible.includes(part) ? base[part] : hidden(base[part]);
  return out;
}

/** Every part folded away: used while a real bike stands on the turntable. */
const NONE: Layout = only([], NAKED);

const CORE: Part[] = ["wheelF", "wheelR", "fork", "handlebar", "seat", "headlight", "taillight"];

const LAYOUTS: Record<Silhouette, Layout> = {
  naked: NAKED,
  sport: only(
    [...CORE, "frame", "downtube", "swingarm", "engine", "head", "tank", "tail", "exhaust", "fairing", "screen"],
    layout({
      fork: tube([1.05, 0.6], [0.8, 1.3]),
      handlebar: at([0.72, 1.38, 0], [0.022, 0.022, 0.62]),
      fairing: at([0.72, 1.1, 0], [0.56, 0.4, 0.3], -0.45),
      screen: at([0.84, 1.5, 0], [0.03, 0.2, 0.25], 0.8),
      tank: at([0.25, 1.36, 0], [0.44, 0.2, 0.28], -0.18),
      seat: at([-0.4, 1.27, 0], [0.34, 0.06, 0.18], 0.1),
      tail: at([-0.86, 1.43, 0], [0.4, 0.09, 0.13], 0.32),
      taillight: at([-1.18, 1.56, 0], [0.04, 0.035, 0.1]),
      exhaust: pipe([-0.12, 0.36, 0.16], 0.42, 0.085, 0.05),
      headlight: at([1.1, 1.06, 0], [0.07, 0.05, 0.13]),
    }),
  ),
  cruiser: only(
    [...CORE, "frame", "downtube", "swingarm", "engine", "head", "tank", "tail", "exhaust"],
    layout({
      wheelF: at([1.3, 0.6, 0], [0.6, 0.6, 0.62]),
      wheelR: at([-1.15, 0.62, 0], [0.62, 0.62, 1.05]),
      fork: tube([1.3, 0.6], [0.72, 1.32]),
      frame: tube([0.72, 1.3], [-0.42, 0.95], 0.06),
      downtube: tube([0.68, 1.2], [0.25, 0.4], 0.055),
      swingarm: tube([-0.35, 0.62], [-1.15, 0.62]),
      engine: at([0.12, 0.58, 0], [0.55, 0.4, 0.34]),
      head: at([0.22, 0.95, 0], [0.22, 0.34, 0.28], -0.5),
      tank: at([0.3, 1.2, 0], [0.42, 0.17, 0.25], -0.1),
      seat: at([-0.25, 1.0, 0], [0.38, 0.08, 0.24]),
      tail: at([-1.0, 1.0, 0], [0.4, 0.08, 0.18], 0.5),
      taillight: at([-1.34, 0.86, 0], [0.04, 0.04, 0.12]),
      exhaust: pipe([-0.45, 0.42, 0.22], 1.35, 0.07, 0.02),
      headlight: at([0.98, 1.38, 0], [0.12, 0.12, 0.12]),
      handlebar: at([0.58, 1.72, 0], [0.022, 0.022, 1.05]),
    }),
  ),
  adventure: only(
    [...CORE, "frame", "downtube", "swingarm", "engine", "head", "tank", "tail", "exhaust", "cowl", "screen", "panniers", "bash"],
    layout({
      wheelF: at([1.15, 0.68, 0], [0.68, 0.68, 0.55]),
      wheelR: at([-1.08, 0.64, 0], [0.64, 0.64, 0.75]),
      fork: tube([1.15, 0.68], [0.8, 1.55]),
      frame: tube([0.8, 1.52], [-0.3, 1.25], 0.055),
      downtube: tube([0.75, 1.45], [0.2, 0.5], 0.05),
      swingarm: tube([-0.32, 0.8], [-1.08, 0.64]),
      engine: at([0.1, 0.76, 0], [0.6, 0.46, 0.34]),
      head: at([0.32, 1.1, 0], [0.28, 0.26, 0.3], -0.35),
      tank: at([0.32, 1.52, 0], [0.5, 0.24, 0.3], -0.18),
      seat: at([-0.35, 1.43, 0], [0.48, 0.08, 0.21]),
      tail: at([-0.86, 1.46, 0], [0.34, 0.05, 0.16]),
      taillight: at([-1.16, 1.5, 0], [0.04, 0.035, 0.1]),
      exhaust: pipe([-0.72, 1.06, 0.25], 0.5, 0.08, 0.3),
      headlight: at([1.03, 1.5, 0], [0.08, 0.08, 0.08]),
      cowl: at([0.96, 1.53, 0], [0.2, 0.16, 0.2], -0.4),
      screen: at([0.88, 1.86, 0], [0.03, 0.32, 0.3], 0.35),
      handlebar: at([0.72, 1.82, 0], [0.025, 0.025, 0.95]),
      panniers: at([-0.8, 1.06, 0], [0.45, 0.34, 1]),
      bash: at([0.12, 0.44, 0], [0.52, 0.05, 0.3]),
    }),
  ),
  commuter: only(
    [...CORE, "frame", "downtube", "swingarm", "engine", "head", "tank", "tail", "exhaust"],
    layout({
      wheelF: at([1.05, 0.6, 0], [0.6, 0.6, 0.45]),
      wheelR: at([-1.05, 0.6, 0], [0.6, 0.6, 0.5]),
      fork: tube([1.05, 0.6], [0.78, 1.38]),
      handlebar: at([0.68, 1.62, 0], [0.022, 0.022, 0.85]),
      tank: at([0.33, 1.3, 0], [0.42, 0.18, 0.24], -0.08),
      seat: at([-0.35, 1.22, 0], [0.55, 0.07, 0.2]),
      tail: at([-0.92, 1.25, 0], [0.3, 0.04, 0.14]),
      taillight: at([-1.12, 1.28, 0], [0.04, 0.035, 0.1]),
      exhaust: pipe([-0.45, 0.5, 0.2], 0.95, 0.065, 0.1),
      headlight: at([1.0, 1.32, 0], [0.1, 0.1, 0.1]),
      engine: at([0.1, 0.6, 0], [0.5, 0.42, 0.3]),
      head: at([0.34, 0.8, 0], [0.24, 0.24, 0.26], -1.1),
    }),
  ),
  scooter: only(
    [...CORE, "engine", "exhaust", "cowl", "screen", "body", "shield", "floor"],
    layout({
      wheelF: at([0.88, 0.4, 0], [0.4, 0.4, 0.42]),
      wheelR: at([-0.82, 0.4, 0], [0.4, 0.4, 0.5]),
      fork: tube([0.88, 0.4], [0.7, 1.2]),
      engine: at([-0.55, 0.42, 0], [0.6, 0.24, 0.26]),
      seat: at([-0.35, 1.08, 0], [0.55, 0.09, 0.22]),
      body: at([-0.5, 0.82, 0], [0.62, 0.3, 0.3]),
      shield: at([0.66, 0.92, 0], [0.13, 0.48, 0.3], 0.28),
      floor: at([0.08, 0.5, 0], [0.75, 0.06, 0.36]),
      taillight: at([-1.1, 0.95, 0], [0.04, 0.04, 0.14]),
      exhaust: pipe([-0.72, 0.36, 0.22], 0.36, 0.07, 0.15),
      headlight: at([0.82, 1.12, 0], [0.06, 0.08, 0.13]),
      handlebar: at([0.6, 1.45, 0], [0.025, 0.025, 0.75]),
      cowl: at([0.62, 1.43, 0], [0.12, 0.08, 0.2]),
      screen: at([0.72, 1.62, 0], [0.02, 0.15, 0.22], 0.3),
    }),
  ),
  retro: only(
    [...CORE, "engine", "exhaust", "cowl", "body", "shield", "floor"],
    layout({
      wheelF: at([0.8, 0.38, 0], [0.38, 0.38, 0.42]),
      wheelR: at([-0.78, 0.38, 0], [0.38, 0.38, 0.45]),
      fork: tube([0.8, 0.38], [0.62, 1.3]),
      engine: at([-0.5, 0.4, 0], [0.5, 0.22, 0.24]),
      body: at([-0.5, 0.76, 0], [0.62, 0.38, 0.36]),
      shield: at([0.6, 0.9, 0], [0.16, 0.55, 0.34], 0.18),
      floor: at([0.06, 0.48, 0], [0.7, 0.06, 0.34]),
      seat: at([-0.33, 1.13, 0], [0.5, 0.1, 0.2]),
      taillight: at([-1.06, 0.9, 0], [0.04, 0.05, 0.1]),
      exhaust: pipe([-0.72, 0.32, 0.22], 0.35, 0.07, 0.1),
      headlight: at([0.7, 1.52, 0], [0.1, 0.1, 0.1]),
      cowl: at([0.62, 1.49, 0], [0.14, 0.1, 0.2]),
      handlebar: at([0.6, 1.48, 0], [0.022, 0.022, 0.7]),
    }),
  ),
  electric: only(
    [...CORE, "engine", "cowl", "body", "shield", "floor", "battery"],
    layout({
      wheelF: at([0.92, 0.42, 0], [0.42, 0.42, 0.48]),
      wheelR: at([-0.84, 0.42, 0], [0.42, 0.42, 0.55]),
      fork: tube([0.92, 0.42], [0.7, 1.25]),
      battery: at([0.04, 0.5, 0], [0.72, 0.2, 0.32]),
      floor: at([0.08, 0.64, 0], [0.75, 0.05, 0.34]),
      body: at([-0.48, 0.9, 0], [0.55, 0.26, 0.28]),
      shield: at([0.68, 0.98, 0], [0.12, 0.45, 0.28], 0.32),
      seat: at([-0.33, 1.14, 0], [0.55, 0.08, 0.22]),
      headlight: at([0.86, 1.16, 0], [0.05, 0.06, 0.16]),
      handlebar: at([0.62, 1.46, 0], [0.025, 0.025, 0.72]),
      cowl: at([0.64, 1.44, 0], [0.12, 0.07, 0.2]),
      engine: at([-0.84, 0.42, 0], [0.2, 0.2, 0.16]),
      taillight: at([-1.05, 1.0, 0], [0.04, 0.04, 0.14]),
    }),
  ),
};

/* ───────────── Shaders ───────────── */

const FLOOR_VERTEX = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const FLOOR_FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uScan;
uniform vec3 uColor;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x) / 6.2831853 + 0.5;
  float fade = smoothstep(1.0, 0.25, r);

  float ring = smoothstep(0.012, 0.0, abs(r - 0.62));
  float arc = pow(fract(a + uTime * 0.12), 8.0) + pow(fract(a - uTime * 0.07 + 0.5), 14.0) * 0.6;
  float inner = smoothstep(0.006, 0.0, abs(r - 0.5)) * 0.35;
  float ticks = step(0.86, fract(a * 96.0)) * smoothstep(0.025, 0.0, abs(r - 0.68)) * 0.55;
  vec2 g = abs(fract(p * 7.0) - 0.5);
  float grid = (smoothstep(0.03, 0.0, g.x) + smoothstep(0.03, 0.0, g.y)) * 0.07;
  float pulse = smoothstep(0.05, 0.0, abs(r - uScan * 1.1)) * (1.0 - uScan);
  float shadow = smoothstep(0.42, 0.0, length(p * vec2(0.62, 1.6)));

  vec3 col = uColor * (ring * (0.35 + 1.8 * arc) + inner + ticks + pulse * 1.6) + vec3(1.0, 0.85, 0.7) * grid;
  float alpha = clamp(ring * (0.5 + arc) + inner + ticks + grid + pulse, 0.0, 1.0) * fade;
  gl_FragColor = vec4(col * fade, max(alpha, shadow * 0.75));
}
`;

/**
 * Adds a "print" reveal to a standard material: fragments in front of uReveal (along the bike's length)
 * are cut away, with a fire-coloured band on the cut. uGlow lights the whole surface for the scan pulse.
 * The mesh geometry must be in the bike's own space (x = length).
 */
type RevealUniforms = { uReveal: { value: number }; uGlow: { value: number }; uEdge: { value: import("three").Color } };

function addReveal(material: import("three").Material, uniforms: RevealUniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vRevealX;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRevealX = transformed.x;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vRevealX;\nuniform float uReveal;\nuniform float uGlow;\nuniform vec3 uEdge;",
      )
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vRevealX < uReveal) discard;")
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\nfloat revealBand = 1.0 - smoothstep(0.0, 0.14, vRevealX - uReveal);\ntotalEmissiveRadiance += uEdge * (revealBand * 3.2 + uGlow);",
      );
  };
  material.customProgramCacheKey = () => "reveal";
}

/** A sheet of light: bright in the middle, fading to nothing at every edge. */
function sheetTexture(three: Three) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(64, 64);
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const fx = Math.sin(((x + 0.5) / 64) * Math.PI);
      const fy = Math.sin(((y + 0.5) / 64) * Math.PI);
      const value = Math.pow(fx, 1.6) * Math.pow(fy, 0.7);
      const i = (y * 64 + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = Math.round(value * 255);
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new three.CanvasTexture(canvas);
  texture.colorSpace = three.SRGBColorSpace;
  return texture;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

function glowTexture(three: Three, inner: string, outer: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.25, outer);
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new three.CanvasTexture(canvas);
  texture.colorSpace = three.SRGBColorSpace;
  return texture;
}

/* ───────────── Component ───────────── */

export type StageTarget = {
  silhouette: Silhouette;
  color: string;
  /** Increment to play the scan sweep and a fast spin. */
  scan: number;
  /** Headlight on: a result has been found. */
  lit: boolean;
  /** A real photo relief or 3D model to swap in for the procedural bike. */
  real?: { id: string; asset: RealAsset };
};

export function BikeStage({ target, className = "" }: { target: StageTarget; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(target);
  const [mode, setMode] = useState<"loading" | "3d" | "flat">("loading");

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const probe = document.createElement("canvas");
    const supported = !!(probe.getContext("webgl2") || probe.getContext("webgl"));
    if (reduced || !supported) {
      const raf = requestAnimationFrame(() => setMode("flat"));
      return () => cancelAnimationFrame(raf);
    }

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const three = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
      if (disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new three.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        setMode("flat");
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.outputColorSpace = three.SRGBColorSpace;
      renderer.toneMapping = three.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.className = "block h-full w-full";
      host.appendChild(renderer.domElement);

      const scene = new three.Scene();
      const pmrem = new three.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const envTexture = pmrem.fromScene(room, 0.04).texture;
      room.dispose();
      scene.environment = envTexture;
      scene.environmentIntensity = 0.55;

      const camera = new three.PerspectiveCamera(30, 1, 0.1, 60);
      const lookAt = new three.Vector3(0, 0.85, 0);

      /* Lights: warm key, fire rims behind, a glow from the floor. */
      scene.add(new three.HemisphereLight(0x3a3a48, 0x000000, 0.4));
      const key = new three.DirectionalLight(0xfff1e0, 1.7);
      key.position.set(3, 5, 4);
      scene.add(key);
      const rimA = new three.PointLight(0xff6b00, 22, 12, 2);
      rimA.position.set(-2.6, 1.9, -2.2);
      scene.add(rimA);
      const rimB = new three.PointLight(0xffb347, 12, 12, 2);
      rimB.position.set(2.6, 0.7, -2.4);
      scene.add(rimB);
      const under = new three.PointLight(0xff4d00, 5, 4, 2);
      under.position.set(0, 0.18, 0);
      scene.add(under);

      /* Materials. */
      const disposables: { dispose: () => void }[] = [renderer, pmrem, envTexture];
      const track = <T extends { dispose: () => void }>(item: T) => {
        disposables.push(item);
        return item;
      };
      const bodyMat = track(
        new three.MeshPhysicalMaterial({ color: target.color, metalness: 0.5, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
      );
      const darkMat = track(new three.MeshStandardMaterial({ color: 0x17171d, metalness: 0.65, roughness: 0.42 }));
      const chromeMat = track(new three.MeshStandardMaterial({ color: 0xdedee4, metalness: 1, roughness: 0.16 }));
      const rubberMat = track(new three.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.88 }));
      const seatMat = track(new three.MeshStandardMaterial({ color: 0x111114, roughness: 0.72 }));
      const lightMat = track(
        new three.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 0.3, roughness: 0.2 }),
      );
      const tailMat = track(new three.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a1a, emissiveIntensity: 1.2 }));
      const glassMat = track(
        new three.MeshPhysicalMaterial({ color: 0xa8c0d8, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.32 }),
      );
      const fireMat = track(new three.MeshStandardMaterial({ color: 0x220800, emissive: 0xff6b00, emissiveIntensity: 2.4 }));
      const cellMat = track(new three.MeshStandardMaterial({ color: 0x041a10, emissive: 0x22c55e, emissiveIntensity: 1.6 }));

      /* Geometries (unit sized; poses stretch them). */
      const geo = {
        tube: track(new three.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0)),
        pipe: track(new three.CylinderGeometry(1, 0.85, 1, 20).rotateZ(Math.PI / 2)),
        blob: track(new three.SphereGeometry(1, 40, 28)),
        box: track(new RoundedBoxGeometry(1, 1, 1, 4, 0.18)),
        bar: track(new three.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2)),
        leg: track(new three.CylinderGeometry(0.045, 0.05, 1, 14).translate(0, 0.5, 0)),
        arm: track(new three.BoxGeometry(0.07, 1, 0.06).translate(0, 0.5, 0)),
      };

      const bike = new three.Group();
      scene.add(bike);

      const mesh = (geometry: import("three").BufferGeometry, material: import("three").Material) => {
        const item = new three.Mesh(geometry, material);
        return item;
      };

      const wheels: import("three").Group[] = [];
      function makeWheel() {
        const group = new three.Group();
        const spin = new three.Group();
        group.add(spin);
        spin.add(mesh(track(new three.TorusGeometry(0.82, 0.18, 18, 64)), rubberMat));
        spin.add(mesh(track(new three.TorusGeometry(0.66, 0.035, 10, 64)), chromeMat));
        const spokeGeo = track(new three.BoxGeometry(0.62, 0.05, 0.05).translate(0.33, 0, 0));
        for (let i = 0; i < 5; i += 1) {
          const spoke = mesh(spokeGeo, darkMat);
          spoke.rotation.z = (i / 5) * Math.PI * 2;
          spin.add(spoke);
        }
        const hub = mesh(track(new three.CylinderGeometry(0.14, 0.14, 0.3, 20).rotateX(Math.PI / 2)), chromeMat);
        spin.add(hub);
        const disc = mesh(track(new three.CylinderGeometry(0.46, 0.46, 0.02, 40).rotateX(Math.PI / 2)), chromeMat);
        disc.position.z = 0.14;
        spin.add(disc);
        wheels.push(spin);
        return group;
      }

      function pair(geometry: import("three").BufferGeometry, material: import("three").Material, spread: number) {
        const group = new three.Group();
        for (const z of [-spread, spread]) {
          const item = mesh(geometry, material);
          item.position.z = z;
          group.add(item);
        }
        return group;
      }

      const exhaust = mesh(geo.pipe, chromeMat);
      const exhaustTip = mesh(track(new three.CylinderGeometry(0.9, 0.9, 0.04, 24).rotateZ(Math.PI / 2)), fireMat);
      exhaustTip.position.x = -0.5;
      exhaust.add(exhaustTip);
      const exhaustGlow = new three.Sprite(
        track(
          new three.SpriteMaterial({
            map: track(glowTexture(three, "rgba(255,200,120,1)", "rgba(255,107,0,0.55)")),
            blending: three.AdditiveBlending,
            depthWrite: false,
            transparent: true,
          }),
        ),
      );
      exhaustGlow.position.x = -0.55;
      exhaust.add(exhaustGlow);

      const headlight = mesh(geo.blob, lightMat);
      const headGlow = new three.Sprite(
        track(
          new three.SpriteMaterial({
            map: track(glowTexture(three, "rgba(255,255,255,1)", "rgba(255,230,190,0.5)")),
            blending: three.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.15,
          }),
        ),
      );
      headGlow.scale.setScalar(7);
      headlight.add(headGlow);
      const beam = new three.SpotLight(0xfff0d0, 0, 7, 0.5, 0.6, 1.4);
      beam.position.set(0, 0, 0);
      headlight.add(beam);
      const beamTarget = new three.Object3D();
      beamTarget.position.set(30, -6, 0);
      headlight.add(beamTarget);
      beam.target = beamTarget;

      const battery = mesh(geo.box, darkMat);
      const cells = mesh(track(new three.BoxGeometry(0.9, 0.12, 1.02)), cellMat);
      battery.add(cells);

      const objects: Record<Part, import("three").Object3D> = {
        wheelF: makeWheel(),
        wheelR: makeWheel(),
        fork: pair(geo.leg, chromeMat, 0.13),
        frame: mesh(geo.tube, darkMat),
        downtube: mesh(geo.tube, darkMat),
        swingarm: pair(geo.arm, darkMat, 0.15),
        engine: mesh(geo.box, darkMat),
        head: mesh(geo.box, chromeMat),
        tank: mesh(geo.blob, bodyMat),
        seat: mesh(geo.blob, seatMat),
        tail: mesh(geo.blob, bodyMat),
        taillight: mesh(geo.box, tailMat),
        exhaust,
        headlight,
        cowl: mesh(geo.blob, bodyMat),
        handlebar: mesh(geo.bar, darkMat),
        fairing: mesh(geo.blob, bodyMat),
        screen: mesh(geo.box, glassMat),
        body: mesh(geo.blob, bodyMat),
        shield: mesh(geo.blob, bodyMat),
        floor: mesh(geo.box, darkMat),
        battery,
        panniers: pair(geo.box, darkMat, 0.36),
        bash: mesh(geo.box, chromeMat),
      };
      // Pannier boxes: each half is a box 1 unit wide in z; squash them so the pair reads as two cases.
      objects.panniers.children.forEach((child) => child.scale.set(1, 1, 0.16));

      const start = LAYOUTS[target.silhouette];
      for (const part of PARTS) {
        const object = objects[part];
        const pose = start[part];
        object.position.set(...pose.p);
        object.rotation.set(...(pose.r ?? [0, 0, 0]));
        object.scale.set(...pose.s);
        bike.add(object);
      }

      /* Floor: turntable ring, grid and contact shadow in one shader. */
      const floorMat = track(
        new three.ShaderMaterial({
          vertexShader: FLOOR_VERTEX,
          fragmentShader: FLOOR_FRAGMENT,
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTime: { value: 0 },
            uScan: { value: 1 },
            uColor: { value: new three.Color(0xff6b00) },
          },
        }),
      );
      const floor = new three.Mesh(track(new three.PlaneGeometry(6.4, 6.4)), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.002;
      scene.add(floor);

      /* Scan bar that sweeps through the bike when a result lands. */
      const scanMat = track(
        new three.MeshBasicMaterial({
          color: 0xff8a2a,
          map: track(sheetTexture(three)),
          transparent: true,
          opacity: 0,
          blending: three.AdditiveBlending,
          depthWrite: false,
          side: three.DoubleSide,
        }),
      );
      const scanBar = new three.Mesh(track(new three.PlaneGeometry(1.5, 2.3).rotateY(Math.PI / 2)), scanMat);
      scanBar.position.y = 1.15;
      bike.add(scanBar);

      /* Real bikes: a photo relief or a GLB, printed in front to back while the procedural parts fold away. */
      type Real = {
        id: string;
        kind: RealAsset["kind"];
        group: import("three").Group;
        uniforms: RevealUniforms;
        half: number;
        head?: import("three").Vector3;
        exhaust?: import("three").Vector3;
        tail?: import("three").Vector3;
      };
      const realCache = new Map<string, Real | "loading" | "failed">();
      const realResources: { dispose: () => void }[] = [];
      const keep = <T extends { dispose: () => void }>(item: T) => {
        realResources.push(item);
        return item;
      };
      const realGroup = new three.Group();
      bike.add(realGroup);
      const realGlow = (inner: string, outer: string, scale: number, depthTest = true) => {
        const sprite = new three.Sprite(
          track(
            new three.SpriteMaterial({
              map: track(glowTexture(three, inner, outer)),
              blending: three.AdditiveBlending,
              depthWrite: false,
              depthTest,
              transparent: true,
              opacity: 0,
            }),
          ),
        );
        sprite.scale.setScalar(scale);
        realGroup.add(sprite);
        return sprite;
      };
      const realHeadGlow = realGlow("rgba(255,255,255,1)", "rgba(255,230,190,0.5)", 1.1, false);
      const realExhaustGlow = realGlow("rgba(255,200,120,1)", "rgba(255,107,0,0.55)", 0.55);
      const realTailGlow = realGlow("rgba(255,150,150,1)", "rgba(255,20,20,0.5)", 0.4);
      // Created up front: adding a light later would recompile every material.
      const realBeam = new three.SpotLight(0xfff0d0, 0, 7, 0.5, 0.6, 1.4);
      const realBeamTarget = new three.Object3D();
      realGroup.add(realBeam, realBeamTarget);
      realBeam.target = realBeamTarget;

      const revealUniforms = (): RevealUniforms => ({
        uReveal: { value: 99 },
        uGlow: { value: 0 },
        uEdge: { value: new three.Color(0xff6b00) },
      });

      async function buildRelief(id: string, asset: Extract<RealAsset, { kind: "relief" }>): Promise<Real> {
        const [photo, depthImage] = await Promise.all([loadImage(asset.photo), loadImage(asset.depth)]);
        const canvas = document.createElement("canvas");
        canvas.width = depthImage.naturalWidth;
        canvas.height = depthImage.naturalHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(depthImage, 0, 0);
        const { data, width: dw, height: dh } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const at = (x: number, y: number) => data[(y * dw + x) * 4]! / 255;
        /** Depth 0–1 at (u, v), v measured from the top, bilinear. */
        const sample = (u: number, v: number) => {
          const x = Math.min(dw - 1, Math.max(0, u * (dw - 1)));
          const y = Math.min(dh - 1, Math.max(0, v * (dh - 1)));
          const x0 = Math.floor(x);
          const y0 = Math.floor(y);
          const x1 = Math.min(dw - 1, x0 + 1);
          const y1 = Math.min(dh - 1, y0 + 1);
          const fx = x - x0;
          const fy = y - y0;
          return (at(x0, y0) * (1 - fx) + at(x1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x1, y1) * fx) * fy;
        };

        const length = asset.length;
        const height = length / asset.aspect;
        const segX = 280;
        const { rear, front: frontTyre } = asset.ground;
        /** Height above the floor of photo point (u, v): measured from the line through both tyre contacts. */
        const lift = (u: number, v: number) =>
          (rear[1] + ((frontTyre[1] - rear[1]) * (u - rear[0])) / (frontTyre[0] - rear[0]) - v) * height;
        const front = keep(new three.PlaneGeometry(length, height, segX, Math.round(segX / asset.aspect)));
        const position = front.attributes.position as import("three").BufferAttribute;
        const uv = front.attributes.uv as import("three").BufferAttribute;
        for (let i = 0; i < position.count; i += 1) {
          const u = uv.getX(i);
          const v = 1 - uv.getY(i);
          position.setY(i, lift(u, v));
          position.setZ(i, sample(u, v) * asset.thickness);
        }
        front.computeVertexNormals();

        // The far side: the same relief mirrored through the bike's centre plane, wound the other way.
        const back = keep(front.clone());
        const backPosition = back.attributes.position as import("three").BufferAttribute;
        for (let i = 0; i < backPosition.count; i += 1) backPosition.setZ(i, -backPosition.getZ(i));
        const index = back.index!;
        for (let i = 0; i < index.count; i += 3) {
          const b = index.getX(i + 1);
          index.setX(i + 1, index.getX(i + 2));
          index.setX(i + 2, b);
        }
        back.computeVertexNormals();

        const texture = keep(new three.Texture(photo));
        texture.colorSpace = three.SRGBColorSpace;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        texture.needsUpdate = true;
        // The photo already carries its own light: keep most of it as emission, let the stage add rims and sheen.
        const material = keep(
          new three.MeshStandardMaterial({
            map: texture,
            emissiveMap: texture,
            emissive: 0xffffff,
            emissiveIntensity: 0.66,
            color: 0x8a8a8a,
            roughness: 0.55,
            metalness: 0,
            envMapIntensity: 0.55,
            alphaTest: 0.5,
            alphaToCoverage: true,
          }),
        );
        const uniforms = revealUniforms();
        addReveal(material, uniforms);

        const group = new three.Group();
        group.add(new three.Mesh(front, material), new three.Mesh(back, material));
        const point = ([u, v]: [number, number], out = 0.04) =>
          new three.Vector3((u - 0.5) * length, lift(u, v), sample(u, v) * asset.thickness + out);
        return {
          id,
          kind: "relief",
          group,
          uniforms,
          half: length / 2,
          head: point(asset.anchors.headlight),
          exhaust: point(asset.anchors.exhaust, 0.08),
          tail: point(asset.anchors.taillight),
        };
      }

      async function buildGlb(id: string, asset: Extract<RealAsset, { kind: "glb" }>): Promise<Real> {
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const gltf = await new GLTFLoader().loadAsync(asset.src);
        const root = gltf.scene;
        root.updateMatrixWorld(true);
        const box = new three.Box3().setFromObject(root);
        const size = box.getSize(new three.Vector3());
        const center = box.getCenter(new three.Vector3());
        // Lay the longest side along x, scale to the stage length, stand it on the floor; bake it all in,
        // so the reveal can read x straight from the geometry.
        const turn = (size.z > size.x ? Math.PI / 2 : 0) + (asset.flip ? Math.PI : 0);
        const scale = asset.length / Math.max(size.x, size.z, 1e-6);
        const fix = new three.Matrix4()
          .makeRotationY(turn)
          .multiply(new three.Matrix4().makeScale(scale, scale, scale))
          .multiply(new three.Matrix4().makeTranslation(-center.x, -box.min.y, -center.z));
        const uniforms = revealUniforms();
        const group = new three.Group();
        const seen = new Set<unknown>();
        root.traverse((node) => {
          const source = node as import("three").Mesh;
          if (!source.isMesh) return;
          const geometry = keep(source.geometry.clone().applyMatrix4(new three.Matrix4().multiplyMatrices(fix, source.matrixWorld)));
          const list = (Array.isArray(source.material) ? source.material : [source.material]).map((original) => {
            for (const value of Object.values(original)) {
              if ((value as import("three").Texture | null)?.isTexture && !seen.has(value)) {
                seen.add(value);
                keep(value as import("three").Texture);
              }
            }
            const material = keep(original.clone());
            addReveal(material, uniforms);
            return material;
          });
          group.add(new three.Mesh(geometry, Array.isArray(source.material) ? list : list[0]));
        });
        return { id, kind: "glb", group, uniforms, half: asset.length / 2 };
      }

      function requestReal(real: StageTarget["real"]) {
        if (!real || realCache.has(real.id)) return;
        realCache.set(real.id, "loading");
        const build = real.asset.kind === "relief" ? buildRelief(real.id, real.asset) : buildGlb(real.id, real.asset);
        build
          .then((item) => {
            if (disposed) {
              for (const resource of realResources) resource.dispose();
              return;
            }
            item.group.visible = false;
            realGroup.add(item.group);
            realCache.set(real.id, item);
          })
          .catch(() => realCache.set(real.id, "failed"));
      }

      /* Embers. */
      const EMBERS = 170;
      const emberGeo = track(new three.BufferGeometry());
      const positions = new Float32Array(EMBERS * 3);
      const speeds = new Float32Array(EMBERS);
      for (let i = 0; i < EMBERS; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.6 + Math.random() * 2.4;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.random() * 2.8;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
        speeds[i] = 0.08 + Math.random() * 0.25;
      }
      emberGeo.setAttribute("position", new three.BufferAttribute(positions, 3));
      const embers = new three.Points(
        emberGeo,
        track(
          new three.PointsMaterial({
            color: 0xff8a2a,
            size: 0.035,
            transparent: true,
            opacity: 0.85,
            blending: three.AdditiveBlending,
            depthWrite: false,
            map: track(glowTexture(three, "rgba(255,220,160,1)", "rgba(255,107,0,0.6)")),
          }),
        ),
      );
      scene.add(embers);

      /* Size and camera fit. */
      const fit = () => {
        const width = host.clientWidth || 1;
        const height = host.clientHeight || 1;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        const half = Math.tan(((camera.fov / 2) * Math.PI) / 180);
        const distance = Math.max(5.6, 2.1 / (half * camera.aspect) + 0.9);
        camera.position.set(0, 1.45, distance);
        camera.lookAt(lookAt);
        camera.updateProjectionMatrix();
      };
      fit();
      const resize = new ResizeObserver(fit);
      resize.observe(host);

      /* Drag to rotate, with inertia. Vertical swipes still scroll the page. */
      let angle = 0.6;
      let velocity = 0;
      let dragging = false;
      let lastX = 0;
      let pointerX = 0;
      let pointerY = 0;
      const onDown = (event: PointerEvent) => {
        dragging = true;
        lastX = event.clientX;
        host.setPointerCapture(event.pointerId);
      };
      const onMove = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        if (!dragging) return;
        const dx = event.clientX - lastX;
        lastX = event.clientX;
        velocity = dx * 0.0065;
        angle += velocity;
      };
      const onUp = () => {
        dragging = false;
      };
      host.addEventListener("pointerdown", onDown);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerup", onUp);
      host.addEventListener("pointercancel", onUp);

      /* Only draw while visible. */
      let onScreen = true;
      const io = new IntersectionObserver(([entry]) => {
        onScreen = !!entry?.isIntersecting;
        if (onScreen) loop();
      });
      io.observe(host);
      const onVisibility = () => {
        if (!document.hidden) loop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      /* Animation. */
      let previous = performance.now();
      const targetColor = new three.Color(target.color);
      const quat = new three.Quaternion();
      const euler = new three.Euler();
      const tmp = new three.Vector3();
      let lastScan = target.scan;
      let shownReal: Real | null = null;
      let realBlend = 0;
      let realHeadLevel = 0;
      let scanT = 1;
      let spinBoost = 0;
      let raf = 0;
      let running = false;
      let elapsed = 0;

      function frame() {
        raf = 0;
        if (disposed || !onScreen || document.hidden) {
          running = false;
          return;
        }
        const now = performance.now();
        const dt = Math.min((now - previous) / 1000, 0.05);
        previous = now;
        elapsed += dt;
        const goal = targetRef.current;
        const k = 1 - Math.exp(-dt * 5);

        // Real bike: fold the old one away first, then print the new one.
        requestReal(goal.real);
        const cached = goal.real ? realCache.get(goal.real.id) : undefined;
        const wanted = cached && typeof cached === "object" ? cached : null;
        if (shownReal !== wanted) {
          if (shownReal && realBlend > 0) {
            realBlend = Math.max(0, realBlend - dt / 0.8);
          } else {
            if (shownReal) shownReal.group.visible = false;
            shownReal = wanted;
            realBlend = 0;
            if (shownReal) shownReal.group.visible = true;
          }
        } else if (shownReal && realBlend < 1) {
          realBlend = Math.min(1, realBlend + dt / 1.7);
        }
        const realOn = shownReal ? easeInOut(realBlend) : 0;
        const reveal = shownReal ? shownReal.half + 0.35 - realOn * (shownReal.half * 2 + 0.7) : 99;
        if (shownReal) shownReal.uniforms.uReveal.value = reveal;

        const pose = wanted || (shownReal && realBlend > 0.3) ? NONE : LAYOUTS[goal.silhouette];

        for (const part of PARTS) {
          const object = objects[part];
          const p = pose[part];
          object.position.lerp(tmp.set(...p.p), k);
          object.scale.lerp(tmp.set(...p.s), k);
          euler.set(...(p.r ?? [0, 0, 0]));
          quat.setFromEuler(euler);
          object.quaternion.slerp(quat, k);
          object.visible = object.scale.x > 0.002;
        }

        // Keep the glow sprites round although their parent is stretched.
        const ex = objects.exhaust.scale;
        exhaustGlow.scale.set(0.45 / Math.max(ex.x, 0.001), 0.45 / Math.max(ex.y, 0.001), 1);

        targetColor.set(goal.color);
        bodyMat.color.lerp(targetColor, k);

        if (goal.scan !== lastScan) {
          lastScan = goal.scan;
          scanT = 0;
          spinBoost = Math.PI * 2;
        }
        if (scanT < 1) {
          scanT = Math.min(1, scanT + dt / 1.4);
          scanBar.position.x = 1.7 - scanT * 3.4;
          scanMat.opacity = Math.sin(scanT * Math.PI) * 0.9;
          bodyMat.emissive.setRGB(1, 0.42, 0).multiplyScalar(Math.sin(scanT * Math.PI) * 0.35);
        } else {
          scanMat.opacity = 0;
          bodyMat.emissive.setRGB(0, 0, 0);
        }
        if (shownReal) shownReal.uniforms.uGlow.value = scanT < 1 ? Math.sin(scanT * Math.PI) * 0.1 : 0;
        // While a real bike is printing, the scan bar rides the cut.
        if (shownReal && realBlend > 0 && realBlend < 1) {
          scanBar.position.x = reveal;
          scanMat.opacity = Math.max(scanMat.opacity, Math.sin(realBlend * Math.PI) * 0.8);
        }
        floorMat.uniforms.uScan!.value = scanT;
        floorMat.uniforms.uTime!.value = elapsed;

        const lit = goal.lit ? 1 : 0;
        lightMat.emissiveIntensity += ((goal.lit ? 3 : 0.35) - lightMat.emissiveIntensity) * k;
        (headGlow.material as import("three").SpriteMaterial).opacity += ((lit ? 0.95 : 0.15) - headGlow.material.opacity) * k;
        beam.intensity += (lit * 14 - beam.intensity) * k;

        // Real bike lamps follow the print: each lights only once the cut has passed it.
        const shownAt = (point?: import("three").Vector3) =>
          shownReal && point ? Math.min(1, Math.max(0, (point.x - reveal) / 0.25)) * realOn : 0;
        const headOn = shownAt(shownReal?.head);
        if (shownReal?.head) {
          realHeadGlow.position.copy(shownReal.head);
          realBeam.position.copy(shownReal.head);
          realBeamTarget.position.set(shownReal.head.x + 30, -6, 0);
        }
        if (shownReal?.exhaust) realExhaustGlow.position.copy(shownReal.exhaust);
        if (shownReal?.tail) realTailGlow.position.copy(shownReal.tail);
        realHeadLevel += ((lit ? 0.95 : 0.14) - realHeadLevel) * k;
        realHeadGlow.material.opacity = realHeadLevel * headOn;
        realBeam.intensity = lit * 14 * headOn;
        realExhaustGlow.material.opacity = 0.55 * shownAt(shownReal?.exhaust);
        realTailGlow.material.opacity = 0.75 * shownAt(shownReal?.tail);

        // Turntable: slow drift, drag inertia, and a fast spin when a result arrives.
        const relief = (wanted ?? shownReal)?.kind === "relief";
        const TURN = Math.PI * 2;
        const side = Math.round((angle + 0.15) / TURN) * TURN - 0.15;
        // A relief never does the full spin: end-on it is only a sliver.
        if (relief) spinBoost = 0;
        if (relief && dragging && realBlend >= 1) angle = side + Math.min(1.05, Math.max(-1.05, angle - side));
        if (!dragging) {
          velocity *= Math.pow(0.04, dt);
          if (relief && shownReal) {
            // A relief reads best from the photo's own side (the far side is its mirror, lettering reversed):
            // sway around it, and let a drag turn it at most about 60° either way.
            // Clamp a fling only once it is fully printed, so the swap itself turns smoothly into view.
            angle += velocity;
            if (realBlend >= 1) angle = side + Math.min(1.05, Math.max(-1.05, angle - side));
            angle += (side + Math.sin(elapsed * 0.45) * 0.42 - angle) * (1 - Math.exp(-dt * 1.4));
          } else {
            angle += velocity + dt * 0.16;
          }
        }
        if (spinBoost > 0) {
          const step = Math.min(spinBoost, dt * 7 * Math.max(0.15, spinBoost / (Math.PI * 2)));
          angle += step;
          spinBoost -= step;
        }
        bike.rotation.y = angle;
        bike.position.y = Math.sin(elapsed * 1.3) * 0.012;

        for (const spin of wheels) spin.rotation.z -= dt * 1.2;

        const pos = emberGeo.attributes.position as import("three").BufferAttribute;
        for (let i = 0; i < EMBERS; i += 1) {
          let y = pos.getY(i) + speeds[i]! * dt;
          if (y > 2.8) y = 0;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
        embers.rotation.y += dt * 0.03;

        // Subtle parallax toward the pointer.
        camera.position.x += (pointerX * 0.35 - camera.position.x) * k * 0.6;
        lookAt.y = 0.85 - pointerY * 0.06;
        camera.lookAt(lookAt);

        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      }

      function loop() {
        if (running || disposed) return;
        running = true;
        previous = performance.now();
        raf = requestAnimationFrame(frame);
      }

      setMode("3d");
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf);
        resize.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        host.removeEventListener("pointerdown", onDown);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerup", onUp);
        host.removeEventListener("pointercancel", onUp);
        for (const item of realResources) item.dispose();
        for (const item of disposables) item.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => {
      if (!disposed) setMode("flat");
    });

    return () => {
      disposed = true;
      cleanup();
    };
    // The scene is built once; later target changes flow through targetRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={className || "relative h-full w-full"}>
      <div
        ref={hostRef}
        className={`absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing ${mode === "3d" ? "fade-in" : ""}`}
        aria-hidden
      />
      {mode === "flat" ? (
        <div className="absolute inset-0 flex items-center justify-center p-6" aria-hidden>
          {target.real?.asset.kind === "relief" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={target.real.asset.photo} alt="" className="lab-flat w-full max-w-lg object-contain" />
          ) : (
            <svg viewBox="0 0 640 400" className="lab-flat w-full max-w-lg">
              <Motorcycle />
            </svg>
          )}
        </div>
      ) : null}
      {mode === "loading" ? (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <span className="spin-ring h-10 w-10" />
        </div>
      ) : null}
    </div>
  );
}
