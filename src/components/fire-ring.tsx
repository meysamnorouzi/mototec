"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// The ring from the logo, drawn on a plane that tilts in 3D toward the pointer.
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uTime;
uniform vec2 uTilt;
uniform float uIntro;
uniform float uFade;
uniform float uGrid;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

const float PI = 3.14159265;
const float TAU = 6.2831853;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 suv = frag / uRes;
  float aspect = uRes.x / uRes.y;

  vec3 fire = vec3(1.0, 0.40, 0.04);
  vec3 hot = vec3(1.0, 0.72, 0.36);
  vec3 white = vec3(1.0, 0.95, 0.88);
  vec3 col = vec3(0.0);

  // Ring plane, projected with a real perspective camera.
  vec2 p = (frag - uCenter) / uRadius;
  p /= 1.0 + uFade * 0.5;
  mat3 R = rotY(uTilt.y) * rotX(uTilt.x);
  vec3 ro = vec3(0.0, 0.0, -3.2);
  vec3 rd = normalize(vec3(p, 3.2));
  vec3 n = R * vec3(0.0, 0.0, 1.0);
  float t = -dot(ro, n) / dot(rd, n);
  vec3 hit = ro + rd * t;
  vec2 q = (rotX(-uTilt.x) * rotY(-uTilt.y) * hit).xy;

  float len = length(q);
  float ang = atan(q.y, q.x);
  float d = len - 1.0;

  // Ignition: the ring lights up in a sweep from the top.
  float a01 = mod(PI * 0.5 - ang + TAU, TAU);
  // Overshoot a full turn so the fade edge leaves the ring entirely once lit (no seam at 12 o'clock).
  float sweep = uIntro * (TAU + 0.8);
  float reveal = 1.0 - smoothstep(sweep - 0.7, sweep, a01);
  float ignite = exp(-abs(a01 - sweep) * 6.0) * (1.0 - smoothstep(0.85, 1.0, uIntro));

  if (abs(d) < 1.2) {
    vec2 dir = len > 0.001 ? q / len : vec2(0.0);
    vec2 qr = rot2(uTime * 0.12) * q;
    float n1 = fbm(qr * 3.2 - dir * uTime * 0.9);
    float n2 = fbm(qr * 7.0 + vec2(uTime * 0.35, -uTime * 0.55));

    float core = exp(-pow(abs(d) / (0.014 + 0.01 * n2), 2.0));
    float glow = exp(-abs(d) * 7.5) * 0.6;
    float outer = smoothstep(-0.01, 0.03, d) * exp(-max(d, 0.0) * 6.0) * pow(n1, 2.2) * 2.6;
    float inner = smoothstep(0.02, -0.03, d) * exp(min(d, 0.0) * 10.0) * n2 * 0.55;

    // Light streak orbiting the ring, like the flare on the logo.
    float fa = uTime * 0.5 + 0.8;
    float sd = mod(ang - fa + PI, TAU) - PI;
    float trail = (sd < 0.0 ? exp(sd * 1.4) : exp(-sd * 14.0)) * exp(-pow(abs(d) / 0.045, 2.0));
    vec2 head = vec2(cos(fa), sin(fa));
    float hd = length(q - head);
    float flare = exp(-hd * 16.0) * 1.6 + exp(-hd * 4.0) * 0.25;
    vec2 hq = q - head;
    flare += exp(-abs(hq.y) * 140.0) * exp(-abs(hq.x) * 5.0) * 0.5;
    flare += exp(-abs(hq.x) * 140.0) * exp(-abs(hq.y) * 9.0) * 0.25;

    float fb = fa + PI;
    float sd2 = mod(ang - fb + PI, TAU) - PI;
    float trail2 = (sd2 < 0.0 ? exp(sd2 * 2.2) : exp(-sd2 * 16.0)) * exp(-pow(abs(d) / 0.035, 2.0)) * 0.45;

    vec3 ring = fire * (glow + outer + inner) + hot * core * (0.9 + 0.7 * n2);
    ring += mix(fire, hot, 0.65) * (trail + trail2) * 1.3;
    ring += white * flare;
    col += ring * reveal;
    col += white * ignite * exp(-abs(d) * 18.0) * 2.0;
  }

  // Warm bloom behind the ring.
  col += fire * 0.05 * exp(-len * 0.9) * reveal;

  // Embers drifting up.
  vec2 eu = vec2(suv.x * aspect, suv.y);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float scale = 9.0 + fi * 7.0;
    vec2 g = eu * scale;
    g.y -= uTime * (0.35 + fi * 0.22);
    g.x += sin(g.y * 0.6 + fi * 3.0 + uTime * 0.3) * 0.35;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash(id + fi * 17.3);
    if (h > 0.88) {
      vec2 off = vec2(hash(id + 3.1) - 0.5, hash(id + 7.7) - 0.5) * 0.6;
      float s = length(f - off);
      float tw = 0.5 + 0.5 * sin(uTime * (2.0 + h * 6.0) + h * 40.0);
      float near = exp(-max(len - 1.0, 0.0) * 0.7);
      col += mix(fire, hot, h) * smoothstep(0.08 - fi * 0.015, 0.0, s) * tw * (0.55 - fi * 0.12) * near;
    }
  }

  // Road grid receding to a horizon.
  float horizon = 0.3;
  if (suv.y < horizon && uGrid > 0.0) {
    float yy = horizon - suv.y;
    float z = 0.09 / yy;
    float gx = (suv.x - 0.5) * aspect * z * 3.0;
    float lz = abs(fract(z * 1.2 - uTime * 0.7) - 0.5);
    float lx = abs(fract(gx) - 0.5);
    float wz = min(0.5, 0.02 * z);
    float wx = min(0.5, 0.012 * z + 0.01);
    float line = smoothstep(0.5 - wz, 0.5, lz) + smoothstep(0.5 - wx, 0.5, lx);
    float fade = smoothstep(0.0, 0.08, yy) * exp(-z * 0.25);
    col += fire * line * fade * 0.22 * uGrid;
  }
  col += fire * exp(-abs(suv.y - horizon) * 40.0) * 0.08 * uGrid;

  col *= 1.0 - uFade * 0.65;
  col = 1.0 - exp(-col * 1.25);
  vec3 base = vec3(0.023, 0.023, 0.027);
  col = base + col;
  col += (hash(frag + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export type RingLayout = { cx: number; cy: number; r: number };

/** Ring position in CSS pixels, measured from the top-left of the canvas. */
export function ringLayout(width: number, height: number): RingLayout {
  if (width < 1024) {
    const r = Math.min(width * 0.33, height * 0.17);
    return { cx: width / 2, cy: Math.max(height * 0.25, r + 84), r };
  }
  const r = Math.min(height * 0.33, width * 0.21);
  return { cx: width * 0.29, cy: height * 0.5, r };
}

export function FireRing({
  onLayout,
  onTilt,
}: {
  onLayout?: (layout: RingLayout) => void;
  onTilt?: (x: number, y: number, fade: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const layoutRef = useRef(onLayout);
  const tiltRef = useRef(onTilt);

  useEffect(() => {
    layoutRef.current = onLayout;
    tiltRef.current = onTilt;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl || gl.isContextLost()) {
      setFailed(true);
      return;
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) {
      setFailed(true);
      return;
    }
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uRes = u("uRes");
    const uCenter = u("uCenter");
    const uRadius = u("uRadius");
    const uTime = u("uTime");
    const uTilt = u("uTilt");
    const uIntro = u("uIntro");
    const uFade = u("uFade");
    const uGrid = u("uGrid");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let dpr = 1;
    let layout: RingLayout = { cx: 0, cy: 0, r: 1 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.6);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      layout = ringLayout(rect.width, rect.height);
      layoutRef.current?.(layout);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const target = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      target.y = nx * 0.9;
      target.x = ny * 0.7;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) schedule();
    });
    io.observe(canvas);
    const onVisibility = () => {
      if (!document.hidden) schedule();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const start = performance.now();
    let frame = 0;
    let running = false;

    const draw = (now: number) => {
      const time = (now - start) / 1000;
      const intro = reduced ? 1 : Math.min(1, time / 2.2);
      const eased = 1 - Math.pow(1 - intro, 3);

      if (coarse && !reduced) {
        target.y = Math.sin(time * 0.4) * 0.25;
        target.x = 0.35 + Math.cos(time * 0.3) * 0.12;
      } else if (target.x === 0 && target.y === 0) {
        target.x = 0.3;
      }
      tilt.x += (target.x - tilt.x) * 0.05;
      tilt.y += (target.y - tilt.y) * 0.05;

      const rect = canvas.getBoundingClientRect();
      const fade = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      tiltRef.current?.(tilt.x, tilt.y, fade);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uCenter, layout.cx * dpr, canvas.height - layout.cy * dpr);
      gl.uniform1f(uRadius, layout.r * dpr);
      gl.uniform1f(uTime, reduced ? 4 : time);
      gl.uniform2f(uTilt, tilt.x, tilt.y);
      gl.uniform1f(uIntro, eased);
      gl.uniform1f(uFade, fade);
      gl.uniform1f(uGrid, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      running = false;
      draw(now);
      if (!reduced && visible && !document.hidden) schedule();
    };

    function schedule() {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      // Free GPU objects but keep the context alive: a remount (Strict Mode, Fast Refresh) reuses this canvas.
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (failed) return <div className="hero-fallback absolute inset-0" aria-hidden />;
  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
}
