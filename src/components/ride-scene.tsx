"use client";

import { useEffect, useRef } from "react";

import { BIKE, Motorcycle } from "@/components/motorcycle";

const TAU = Math.PI * 2;

/** Intro: hold on the glowing exhaust, then pull the camera back to the whole bike. */
const HOLD = 1.25;
const PULL = 2.3;

type Layout = {
  w: number;
  h: number;
  /** Bike scale: CSS px per local bike unit. */
  s: number;
  bx: number;
  by: number;
  ground: number;
  roadFar: number;
  roadNear: number;
  mobile: boolean;
  /** Where the exhaust sits on screen during the close-up, and how far in the camera starts. */
  ax: number;
  ay: number;
  zoom0: number;
};

function computeLayout(w: number, h: number, viewport: number): Layout {
  const mobile = w < 1024;
  let bikeW: number;
  let cx: number;
  let ground: number;
  if (mobile) {
    const view = Math.min(h, viewport);
    bikeW = Math.min(w * 0.92, 460);
    ground = Math.max(view * 0.42, 96 + bikeW * 0.53);
    cx = w / 2;
  } else {
    bikeW = Math.max(440, Math.min(w * 0.48, h * 0.95, 900));
    cx = w * 0.29;
    ground = h * 0.83;
  }
  const s = bikeW / BIKE.width;
  const zoom0 = Math.min(3.6, Math.max(2.2, (w * (mobile ? 0.6 : 0.42)) / (150 * s)));
  return {
    w,
    h,
    s,
    bx: cx - BIKE.centerX * s,
    by: ground - BIKE.ground * s,
    ground,
    roadFar: ground - 70 * s,
    roadNear: ground + 44 * s,
    mobile,
    ax: w * 0.5,
    ay: mobile ? Math.min(h, viewport) * 0.3 : h * 0.48,
    zoom0,
  };
}

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

type Tiles = {
  mountains: HTMLCanvasElement;
  mountainH: number;
  city: HTMLCanvasElement;
  cityH: number;
  tileW: number;
  beacons: { x: number; y: number; phase: number }[];
};

/** Distant Alborz-like ridges and a night skyline, painted once per resize into wrap-around tiles. */
function buildTiles(L: Layout, dpr: number): Tiles {
  const s = L.s;
  const tileW = Math.ceil(Math.max(L.w * 1.1, 1500));

  const mountainH = Math.round(300 * s);
  const mountains = document.createElement("canvas");
  mountains.width = Math.ceil(tileW * dpr);
  mountains.height = Math.ceil(mountainH * dpr);
  const m = mountains.getContext("2d")!;
  m.scale(dpr, dpr);

  const ridge = (seed: number, amp: number, mid: number, top: string, bottom: string, edge: string) => {
    const rand = seeded(seed);
    const waves = [2, 3, 5, 8, 13, 21, 34].map((k) => ({ k, a: (amp / Math.pow(k, 0.8)) * (0.6 + rand()), p: rand() * TAU }));
    const heightAt = (x: number) => {
      let y = mid;
      for (const wave of waves) y += wave.a * Math.sin((TAU * wave.k * x) / tileW + wave.p);
      return Math.min(mountainH - 2, Math.max(4, mountainH - y));
    };
    m.beginPath();
    m.moveTo(0, mountainH);
    for (let x = 0; x <= tileW; x += 3) m.lineTo(x, heightAt(x));
    m.lineTo(tileW, mountainH);
    m.closePath();
    const fill = m.createLinearGradient(0, 0, 0, mountainH);
    fill.addColorStop(0, top);
    fill.addColorStop(1, bottom);
    m.fillStyle = fill;
    m.fill();
    m.beginPath();
    for (let x = 0; x <= tileW; x += 3) m.lineTo(x, heightAt(x));
    m.strokeStyle = edge;
    m.lineWidth = 1.2;
    m.stroke();
  };
  ridge(11, mountainH * 0.22, mountainH * 0.62, "#2a2a36", "#0c0c11", "rgba(210,215,235,0.16)");
  ridge(29, mountainH * 0.16, mountainH * 0.36, "#15151c", "#08080b", "rgba(255,170,90,0.10)");

  const cityH = Math.round(240 * s);
  const city = document.createElement("canvas");
  city.width = Math.ceil(tileW * dpr);
  city.height = Math.ceil(cityH * dpr);
  const c = city.getContext("2d")!;
  c.scale(dpr, dpr);
  const rand = seeded(7);
  const beacons: Tiles["beacons"] = [];
  const tower = tileW * 0.62;

  let x = 0;
  while (x < tileW) {
    const bw = Math.min((24 + rand() * 58) * s, tileW - x);
    const tall = rand() > 0.86;
    const bh = (tall ? 110 + rand() * 70 : 26 + Math.pow(rand(), 1.6) * 90) * s;
    const top = cityH - bh;
    if (Math.abs(x + bw / 2 - tower) > 40 * s) {
      c.fillStyle = rand() > 0.5 ? "#0c0c10" : "#0f0f14";
      c.fillRect(x, top, bw - 2 * s, bh);
      c.fillStyle = "rgba(255,255,255,0.05)";
      c.fillRect(x, top, bw - 2 * s, 1);
      const gx = 6 * s;
      const gy = 8 * s;
      for (let wy = top + 6 * s; wy < cityH - 6 * s; wy += gy) {
        for (let wx = x + 4 * s; wx < x + bw - 6 * s; wx += gx) {
          const r = rand();
          if (r < 0.17) {
            c.fillStyle = r < 0.035 ? "rgba(200,215,255,0.55)" : `rgba(255,${150 + Math.round(rand() * 60)},80,${0.35 + rand() * 0.5})`;
            c.fillRect(wx, wy, 2.2 * s, 2.8 * s);
          }
        }
      }
      if (tall) beacons.push({ x: x + bw / 2, y: top - 2 * s, phase: rand() * TAU });
    }
    x += bw;
  }

  // Milad Tower on the skyline.
  const base = cityH;
  const shaftTop = cityH - 205 * s;
  c.fillStyle = "#101016";
  c.beginPath();
  c.moveTo(tower - 9 * s, base);
  c.lineTo(tower - 4 * s, shaftTop);
  c.lineTo(tower + 4 * s, shaftTop);
  c.lineTo(tower + 9 * s, base);
  c.fill();
  const podY = cityH - 165 * s;
  c.beginPath();
  c.ellipse(tower, podY, 20 * s, 15 * s, 0, 0, TAU);
  c.fill();
  c.fillRect(tower - 14 * s, podY + 10 * s, 28 * s, 6 * s);
  c.fillRect(tower - 1.2 * s, shaftTop - 32 * s, 2.4 * s, 34 * s);
  c.fillStyle = "rgba(255,180,90,0.75)";
  for (let i = -16; i <= 16; i += 4) c.fillRect(tower + i * s - 0.8 * s, podY - 1.5 * s, 1.6 * s, 2.4 * s);
  beacons.push({ x: tower, y: shaftTop - 33 * s, phase: 0 });

  return { mountains, mountainH, city, cityH, tileW, beacons };
}

type Ember = { x: number; y: number; vx: number; vy: number; life: number; age: number; size: number };
type Streak = { x: number; y: number; len: number; mul: number; alpha: number; warm: boolean };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function RideScene() {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const rigRef = useRef<SVGGElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    const svg = svgRef.current;
    const rig = rigRef.current;
    if (!back || !front || !svg || !rig) return;
    const part = <T extends Element>(name: string) => svg.querySelector<T>(`[data-part="${name}"]`);
    const [rearSpinEl, frontSpinEl] = Array.from(svg.querySelectorAll<SVGGElement>('[data-part="spin"]'));
    const blurEls = Array.from(svg.querySelectorAll<SVGCircleElement>('[data-part="blur"]'));
    const bodyEl = part<SVGGElement>("body");
    const riderEl = part<SVGGElement>("rider");
    const chainEl = part<SVGGElement>("chain");
    const flameEl = part<SVGGElement>("flame");
    const outletEl = part<SVGGElement>("outlet");
    const lampEl = part<SVGGElement>("lamp");
    const bctx = back.getContext("2d");
    const fctx = front.getContext("2d");
    if (!bctx || !fctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = 1;
    let L = computeLayout(1, 1, 1);
    let tiles: Tiles | null = null;

    const resize = () => {
      const rect = back.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      for (const canvas of [back, front]) {
        canvas.width = Math.max(1, Math.round(rect.width * dpr));
        canvas.height = Math.max(1, Math.round(rect.height * dpr));
      }
      L = computeLayout(rect.width, rect.height, window.innerHeight);
      tiles = buildTiles(L, dpr);
      if (reduced) draw(0);
    };

    // ── State ──
    let t = reduced ? HOLD + PULL + 2 : 0;
    let worldX = 0;
    let boost = 0;
    let lastScroll = window.scrollY;
    let scrollKick = 0;
    let lastBlur = -1;
    let hudTimer = 0;
    const pops: { at: number; power: number }[] = reduced
      ? []
      : [
          { at: 0.3, power: 0.55 },
          { at: 0.78, power: 1 },
          { at: 1.5, power: 0.8 },
        ];
    let nextPop = HOLD + PULL + 3;
    let lastPopIndex = -1;
    const embers: Ember[] = [];
    const streaks: Streak[] = Array.from({ length: 22 }, () => ({ x: 0, y: 0, len: 0, mul: 0, alpha: 0, warm: false }));
    const resetStreak = (streak: Streak, anywhere: boolean) => {
      streak.len = 60 + Math.random() * 220;
      streak.x = anywhere ? Math.random() * L.w : -streak.len - Math.random() * L.w * 0.5;
      streak.y = L.h * (0.08 + Math.random() * 0.92);
      streak.mul = 1.4 + Math.random() * 1.8;
      streak.alpha = 0.05 + Math.random() * 0.16;
      streak.warm = Math.random() < 0.3;
    };

    // Camera: maps world (layout) px to screen px. k < 1 = farther layer, zooms less.
    const cam = { z: 1, ax: 0, ay: 0, ex: 0, ey: 0 };
    const apply = (ctx: CanvasRenderingContext2D, k: number) => {
      const zz = 1 + (cam.z - 1) * k;
      const tx = cam.ax - cam.ex * zz;
      const ty = cam.ay - cam.ey * zz;
      ctx.setTransform(dpr * zz, 0, 0, dpr * zz, dpr * tx, dpr * ty);
      return { x0: -tx / zz, x1: (L.w - tx) / zz, y1: (L.h - ty) / zz, zz, tx, ty };
    };

    const flameAt = (time: number) => {
      let power = 0;
      for (const pop of pops) {
        const age = time - pop.at;
        if (age < 0 || age > 1.2) continue;
        power = Math.max(power, pop.power * (age < 0.04 ? age / 0.04 : Math.exp(-(age - 0.04) * 6)));
      }
      return power;
    };

    const spawnEmbers = (count: number, ex: number, ey: number, power: number) => {
      const s = L.s;
      const angle = (BIKE.exhaustAngle * Math.PI) / 180;
      for (let i = 0; i < count && embers.length < 90; i++) {
        const spread = angle + (Math.random() - 0.5) * 0.9;
        const v = (60 + Math.random() * 220) * s * (0.6 + power);
        embers.push({
          x: ex,
          y: ey,
          vx: Math.cos(spread) * v,
          vy: Math.sin(spread) * v,
          life: 0.5 + Math.random() * 0.9,
          age: 0,
          size: (1 + Math.random() * 1.8) * s,
        });
      }
    };

    function draw(dt: number) {
      if (!tiles) return;
      const s = L.s;

      // ── Timeline ──
      const intro = reduced ? 1 : t < HOLD ? 0 : easeInOut(Math.min(1, (t - HOLD) / PULL));
      const rect = back!.getBoundingClientRect();
      const exit = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));

      const scroll = window.scrollY;
      if (dt > 0) {
        scrollKick = Math.min(1, Math.abs(scroll - lastScroll) / (dt * 2200));
        lastScroll = scroll;
      }
      boost += (scrollKick - boost) * Math.min(1, dt * (scrollKick > boost ? 6 : 1.6));
      const speed = 1 + boost * 0.9 + exit * 1.6;
      worldX += 1350 * s * speed * dt;

      // Occasional backfire once the intro is over; more of them while the throttle is open.
      if (!reduced && t > nextPop) {
        pops.push({ at: t, power: 0.45 + Math.random() * 0.4 + boost * 0.4 });
        nextPop = t + (boost > 0.3 ? 0.6 : 3.5 + Math.random() * 5);
        if (pops.length > 8) pops.shift();
        lastPopIndex = Math.min(lastPopIndex, pops.length - 2);
      }

      // ── Bike pose ──
      const driftX = (Math.sin(t * 0.37) * 16 + Math.sin(t * 0.93 + 1) * 6) * s * intro;
      const dx = driftX - Math.pow(exit, 1.7) * L.w * 0.9;
      const bounce = (Math.sin(t * 17) * 0.5 + Math.sin(t * 6.1 + 1) * 0.9 + Math.sin(t * 2.3) * 0.6) * (0.8 + boost);
      const lean = boost * 2.2 + exit * 5;
      const bx = L.bx + dx;
      const by = L.by;
      const centerX = bx + BIKE.centerX * s;

      // ── Camera ──
      cam.ex = L.bx + BIKE.exhaust.x * s;
      cam.ey = L.by + BIKE.exhaust.y * s;
      const push = 1 + 0.06 * Math.min(t, HOLD) / HOLD;
      cam.z = Math.pow(L.zoom0 * (intro < 1 ? push : 1), 1 - intro);
      cam.ax = L.ax + (cam.ex - L.ax) * intro;
      cam.ay = L.ay + (cam.ey - L.ay) * intro;

      // Depth of field: the background is soft while the camera is close.
      const blur = Math.round((1 - intro) * 7 * 10) / 10;
      if (blur !== lastBlur) {
        back!.style.filter = blur > 0 ? `blur(${blur}px)` : "";
        lastBlur = blur;
      }

      const env = reduced ? 1 : Math.min(1, t / 0.9);
      const flamePower = Math.min(1.2, flameAt(t) + boost * 0.7);

      // ── Background canvas ──
      const b = bctx!;
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, back!.width, back!.height);
      b.globalAlpha = env;

      const wallTop = L.roadFar - 24 * s;
      const tile = tiles.tileW;
      const tiled = (canvas: HTMLCanvasElement, par: number, k: number, top: number, height: number) => {
        const view = apply(b, k);
        const offset = (((worldX * par) % tile) + tile) % tile;
        let start = offset + Math.floor((view.x0 - offset) / tile) * tile;
        for (; start < view.x1; start += tile) b.drawImage(canvas, start, top, tile, height);
        return view;
      };

      // Sky glow over the city.
      let view = apply(b, 0.15);
      const haze = b.createLinearGradient(0, wallTop - 260 * s, 0, wallTop);
      haze.addColorStop(0, "rgba(255,107,0,0)");
      haze.addColorStop(1, "rgba(255,107,0,0.13)");
      b.fillStyle = haze;
      b.fillRect(view.x0, wallTop - 260 * s, view.x1 - view.x0, 260 * s);

      tiled(tiles.mountains, 0.03, 0.15, wallTop - tiles.mountainH - 18 * s, tiles.mountainH);
      view = tiled(tiles.city, 0.09, 0.3, wallTop - tiles.cityH + 6 * s, tiles.cityH);
      // Aviation beacons blink on the tall roofs.
      const cityOffset = (((worldX * 0.09) % tile) + tile) % tile;
      for (const beacon of tiles.beacons) {
        const on = 0.5 + 0.5 * Math.sin(t * 2.4 + beacon.phase);
        if (on < 0.35) continue;
        let bxp = beacon.x + cityOffset + Math.floor((view.x0 - beacon.x - cityOffset) / tile) * tile;
        for (; bxp < view.x1; bxp += tile) {
          const y = wallTop - tiles.cityH + 6 * s + beacon.y;
          b.fillStyle = `rgba(255,50,30,${on})`;
          b.beginPath();
          b.arc(bxp, y, 1.6 * s, 0, TAU);
          b.fill();
          b.fillStyle = `rgba(255,50,30,${on * 0.18})`;
          b.beginPath();
          b.arc(bxp, y, 6 * s, 0, TAU);
          b.fill();
        }
      }

      // Lamps, the barrier and the road all share the near camera.
      view = apply(b, 1);
      const left = view.x0 - 200 * s;
      const right = view.x1 + 200 * s;
      const bottom = Math.max(L.h, view.y1) + 10;

      // Street lamps behind the barrier.
      const spacing = 720 * s;
      const lampPar = 0.72;
      const lampTop = L.roadFar - 330 * s;
      const lampOffset = (((worldX * lampPar) % spacing) + spacing) % spacing;
      let lampLight = 0;
      b.globalCompositeOperation = "source-over";
      for (let x = lampOffset + Math.floor((left - lampOffset) / spacing) * spacing; x < right; x += spacing) {
        const headX = x - 48 * s;
        b.fillStyle = "#121217";
        b.fillRect(x - 3 * s, lampTop, 6 * s, wallTop - lampTop);
        b.strokeStyle = "#121217";
        b.lineWidth = 5 * s;
        b.beginPath();
        b.moveTo(x, lampTop + 10 * s);
        b.quadraticCurveTo(x - 6 * s, lampTop - 4 * s, headX, lampTop);
        b.stroke();
        b.fillStyle = "#1c1c22";
        b.fillRect(headX - 18 * s, lampTop - 4 * s, 34 * s, 8 * s);
        b.fillStyle = "#ffe2b0";
        b.fillRect(headX - 14 * s, lampTop + 3 * s, 26 * s, 2.4 * s);

        b.globalCompositeOperation = "lighter";
        const glow = b.createRadialGradient(headX, lampTop + 4 * s, 0, headX, lampTop + 4 * s, 110 * s);
        glow.addColorStop(0, "rgba(255,190,110,0.55)");
        glow.addColorStop(0.25, "rgba(255,150,60,0.14)");
        glow.addColorStop(1, "rgba(255,120,30,0)");
        b.fillStyle = glow;
        b.fillRect(headX - 110 * s, lampTop - 106 * s, 220 * s, 220 * s);

        const cone = b.createLinearGradient(0, lampTop, 0, L.ground);
        cone.addColorStop(0, "rgba(255,170,80,0.13)");
        cone.addColorStop(1, "rgba(255,150,60,0.03)");
        b.fillStyle = cone;
        b.beginPath();
        b.moveTo(headX - 14 * s, lampTop + 5 * s);
        b.lineTo(headX + 12 * s, lampTop + 5 * s);
        b.lineTo(headX + 150 * s, L.ground + 10 * s);
        b.lineTo(headX - 170 * s, L.ground + 10 * s);
        b.closePath();
        b.fill();
        b.globalCompositeOperation = "source-over";

        const near = Math.exp(-Math.pow((headX - centerX) / (280 * s), 2));
        lampLight = Math.max(lampLight, near);
      }

      // Concrete barrier with amber reflectors.
      const wall = b.createLinearGradient(0, wallTop, 0, L.roadFar);
      wall.addColorStop(0, "#1b1b22");
      wall.addColorStop(1, "#0c0c10");
      b.fillStyle = wall;
      b.fillRect(left, wallTop, right - left, L.roadFar - wallTop);
      b.fillStyle = "rgba(255,255,255,0.08)";
      b.fillRect(left, wallTop, right - left, 1.2 * s);
      const reflectGap = 160 * s;
      const reflectOffset = (((worldX * 0.82) % reflectGap) + reflectGap) % reflectGap;
      b.fillStyle = "rgba(255,130,30,0.85)";
      for (let x = reflectOffset + Math.floor((left - reflectOffset) / reflectGap) * reflectGap; x < right; x += reflectGap) {
        b.fillRect(x, wallTop + 9 * s, 9 * s, 3 * s);
      }

      // Asphalt.
      const road = b.createLinearGradient(0, L.roadFar, 0, L.roadNear + 40 * s);
      road.addColorStop(0, "#18181e");
      road.addColorStop(0.7, "#101014");
      road.addColorStop(1, "#08080a");
      b.fillStyle = road;
      b.fillRect(left, L.roadFar, right - left, bottom - L.roadFar);
      b.fillStyle = "rgba(255,255,255,0.16)";
      b.fillRect(left, L.roadFar + 3 * s, right - left, 1.6 * s);

      // Lamp pools on the asphalt.
      b.globalCompositeOperation = "lighter";
      for (let x = lampOffset + Math.floor((left - lampOffset) / spacing) * spacing; x < right; x += spacing) {
        const px = x - 48 * s;
        const py = L.ground - 26 * s;
        b.save();
        b.translate(px, py);
        b.scale(1, 0.14);
        const pool = b.createRadialGradient(0, 0, 0, 0, 0, 190 * s);
        pool.addColorStop(0, "rgba(255,160,70,0.26)");
        pool.addColorStop(1, "rgba(255,160,70,0)");
        b.fillStyle = pool;
        b.fillRect(-190 * s, -190 * s, 380 * s, 380 * s);
        b.restore();
        // Wet-road reflection of the lamp head: a soft vertical smear.
        const smear = b.createLinearGradient(0, L.roadFar, 0, L.roadNear + 30 * s);
        smear.addColorStop(0, "rgba(255,170,90,0.16)");
        smear.addColorStop(1, "rgba(255,170,90,0)");
        b.fillStyle = smear;
        b.fillRect(px - 10 * s, L.roadFar, 20 * s, L.roadNear + 30 * s - L.roadFar);
      }
      b.globalCompositeOperation = "source-over";

      // Centre-line dashes and the near edge line with cat's eyes.
      const dash = 200 * s;
      const dashOffset = (((worldX * 0.96) % dash) + dash) % dash;
      b.fillStyle = "rgba(255,255,255,0.5)";
      for (let x = dashOffset + Math.floor((left - dashOffset) / dash) * dash; x < right; x += dash) {
        b.fillRect(x, L.ground - 40 * s, 86 * s, 2.6 * s);
      }
      b.fillStyle = "rgba(255,255,255,0.42)";
      b.fillRect(left, L.roadNear - 5 * s, right - left, 3 * s);
      const studGap = 150 * s;
      const studOffset = (((worldX * 1.05) % studGap) + studGap) % studGap;
      const streak = Math.min(40, 10 + speed * 10) * s;
      for (let x = studOffset + Math.floor((left - studOffset) / studGap) * studGap; x < right; x += studGap) {
        b.fillStyle = "rgba(255,170,90,0.9)";
        b.fillRect(x - streak, L.roadNear - 5.5 * s, streak, 4 * s);
      }

      // Shadow under the bike.
      b.save();
      b.translate(centerX, L.ground + 2 * s);
      b.scale(1, 0.06);
      const shadow = b.createRadialGradient(0, 0, 0, 0, 0, 320 * s);
      shadow.addColorStop(0, "rgba(0,0,0,0.85)");
      shadow.addColorStop(1, "rgba(0,0,0,0)");
      b.fillStyle = shadow;
      b.fillRect(-320 * s, -320 * s, 640 * s, 640 * s);
      b.restore();

      // Headlight beam and the pool it throws ahead.
      const hx = bx + BIKE.headlight.x * s;
      const hy = by + (BIKE.headlight.y + bounce) * s;
      b.globalCompositeOperation = "lighter";
      const beam = b.createLinearGradient(hx, 0, hx - 900 * s, 0);
      beam.addColorStop(0, "rgba(255,244,225,0.30)");
      beam.addColorStop(1, "rgba(255,244,225,0)");
      b.fillStyle = beam;
      b.beginPath();
      b.moveTo(hx + 4 * s, hy - 6 * s);
      b.lineTo(hx - 900 * s, hy - 120 * s);
      b.lineTo(hx - 900 * s, L.ground + 30 * s);
      b.lineTo(hx + 4 * s, hy + 8 * s);
      b.closePath();
      b.fill();
      b.save();
      b.translate(hx - 360 * s, L.ground - 12 * s);
      b.scale(1, 0.1);
      const spot = b.createRadialGradient(0, 0, 0, 0, 0, 330 * s);
      spot.addColorStop(0, "rgba(255,236,210,0.32)");
      spot.addColorStop(1, "rgba(255,236,210,0)");
      b.fillStyle = spot;
      b.fillRect(-330 * s, -330 * s, 660 * s, 660 * s);
      b.restore();

      // Tail-light trail, like a long exposure.
      const tx = bx + BIKE.tail.x * s;
      const ty = by + (BIKE.tail.y + bounce) * s;
      const trailLen = (130 + boost * 280 + exit * 420) * s;
      const trail = b.createLinearGradient(tx, 0, tx + trailLen, 0);
      trail.addColorStop(0, "rgba(255,40,0,0.75)");
      trail.addColorStop(1, "rgba(255,40,0,0)");
      b.fillStyle = trail;
      b.fillRect(tx, ty - 2 * s, trailLen, 4 * s);
      const trailGlow = b.createLinearGradient(tx, 0, tx + trailLen * 0.7, 0);
      trailGlow.addColorStop(0, "rgba(255,60,0,0.22)");
      trailGlow.addColorStop(1, "rgba(255,60,0,0)");
      b.fillStyle = trailGlow;
      b.fillRect(tx, ty - 9 * s, trailLen * 0.7, 18 * s);

      // Reflections of the headlight and tail light on the wet road.
      const reflect = (x: number, color: string, width: number) => {
        const g = b.createLinearGradient(0, L.ground, 0, L.roadNear + 36 * s);
        g.addColorStop(0, `rgba(${color},0.32)`);
        g.addColorStop(1, `rgba(${color},0)`);
        b.fillStyle = g;
        b.fillRect(x - width / 2, L.ground, width, L.roadNear + 36 * s - L.ground);
      };
      reflect(hx + 10 * s, "255,240,215", 26 * s);
      reflect(tx - 4 * s, "255,50,10", 12 * s);
      b.globalCompositeOperation = "source-over";
      b.globalAlpha = 1;

      // ── Bike (SVG) ──
      const zz = cam.z;
      const camX = cam.ax - cam.ex * zz;
      const camY = cam.ay - cam.ey * zz;
      rig!.setAttribute(
        "transform",
        `translate(${camX.toFixed(2)} ${camY.toFixed(2)}) scale(${zz.toFixed(4)}) translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(${s.toFixed(4)}) rotate(${lean.toFixed(3)} ${BIKE.rear.x} ${BIKE.ground})`,
      );
      bodyEl?.setAttribute("transform", `translate(0 ${bounce.toFixed(2)})`);
      riderEl?.setAttribute("transform", `translate(${(Math.sin(t * 1.7) * 0.8).toFixed(2)} ${(Math.sin(t * 6.1 + 0.6) * 0.5).toFixed(2)})`);
      const spin = ((-worldX / (BIKE.radius * s)) * 180) / Math.PI;
      const spinText = `rotate(${(spin % 360).toFixed(2)})`;
      frontSpinEl?.setAttribute("transform", spinText);
      rearSpinEl?.setAttribute("transform", spinText);
      const blurAmount = Math.min(0.88, 0.22 + (speed - 1) * 0.5);
      for (const el of blurEls) el.setAttribute("opacity", blurAmount.toFixed(2));
      chainEl?.setAttribute("stroke-dashoffset", ((worldX / s) % 6.6).toFixed(2));
      lampEl?.setAttribute("opacity", (0.18 + lampLight * 0.82 * env).toFixed(2));

      const flicker = 0.85 + Math.random() * 0.3;
      if (flameEl) {
        const sx = flamePower * flicker;
        const sy = 0.55 + flamePower * 0.6 * (0.8 + Math.random() * 0.4);
        flameEl.setAttribute("transform", `translate(150 0) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
        flameEl.setAttribute("opacity", Math.min(1, flamePower * 1.6).toFixed(2));
      }
      outletEl?.setAttribute("opacity", Math.min(1, 0.6 + 0.18 * Math.sin(t * 9) + flamePower * 0.5).toFixed(2));

      // ── Foreground canvas: sparks and speed streaks ──
      const f = fctx!;
      f.setTransform(1, 0, 0, 1, 0, 0);
      f.clearRect(0, 0, front!.width, front!.height);

      const angle = (BIKE.exhaustAngle * Math.PI) / 180;
      const tipLocalX = BIKE.exhaust.x + Math.cos(angle) * 2;
      const tipLocalY = BIKE.exhaust.y + bounce + Math.sin(angle) * 2;
      const ex = bx + tipLocalX * s;
      const ey = by + tipLocalY * s;
      for (let i = lastPopIndex + 1; i < pops.length; i++) {
        if (t >= pops[i].at) {
          spawnEmbers(Math.round(14 + pops[i].power * 22), ex, ey, pops[i].power);
          lastPopIndex = i;
        }
      }
      if (!reduced && Math.random() < dt * (10 + boost * 30)) spawnEmbers(1, ex, ey, 0.2);

      apply(f, 1);
      f.globalCompositeOperation = "lighter";
      const drift = 1350 * s * speed * 0.55;
      for (let i = embers.length - 1; i >= 0; i--) {
        const ember = embers[i];
        ember.age += dt;
        if (ember.age >= ember.life) {
          embers.splice(i, 1);
          continue;
        }
        ember.vx *= 1 - dt * 1.8;
        ember.vy = ember.vy * (1 - dt * 1.8) - 40 * s * dt;
        ember.x += (ember.vx + drift) * dt;
        ember.y += ember.vy * dt;
        const life = 1 - ember.age / ember.life;
        f.fillStyle = `rgba(255,${Math.round(110 + life * 110)},${Math.round(30 + life * 60)},${life * 0.95})`;
        f.beginPath();
        f.arc(ember.x, ember.y, ember.size * (0.5 + life * 0.5), 0, TAU);
        f.fill();
        f.fillStyle = `rgba(255,107,0,${life * 0.16})`;
        f.beginPath();
        f.arc(ember.x, ember.y, ember.size * 4, 0, TAU);
        f.fill();
      }

      f.setTransform(dpr, 0, 0, dpr, 0, 0);
      const streakAlpha = Math.min(1, 0.35 + boost * 0.9 + exit + (1 - intro) * 0.6) * env;
      if (!reduced && streakAlpha > 0.02) {
        f.lineCap = "round";
        f.lineWidth = 1;
        for (const item of streaks) {
          if (item.len === 0) resetStreak(item, true);
          item.x += 1350 * s * speed * item.mul * dt;
          if (item.x - item.len > L.w) resetStreak(item, false);
          const g = f.createLinearGradient(item.x - item.len, 0, item.x, 0);
          const color = item.warm ? "255,140,50" : "255,255,255";
          g.addColorStop(0, `rgba(${color},0)`);
          g.addColorStop(1, `rgba(${color},${item.alpha * streakAlpha})`);
          f.strokeStyle = g;
          f.beginPath();
          f.moveTo(item.x - item.len, item.y);
          f.lineTo(item.x, item.y);
          f.stroke();
        }
      }
      f.globalCompositeOperation = "source-over";

      // ── HUD ──
      hudTimer += dt;
      if (hudTimer > 0.12 || dt === 0) {
        hudTimer = 0;
        if (speedRef.current) speedRef.current.textContent = String(Math.round(112 * speed + Math.sin(t * 1.3) * 3));
        if (clockRef.current) {
          const secs = Math.floor(t);
          clockRef.current.textContent = `00:${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
        }
      }

      if (svg!.style.opacity !== "1") svg!.style.opacity = "1";
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(back);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) schedule();
    });
    io.observe(back);
    const onVisibility = () => {
      if (!document.hidden) schedule();
    };
    document.addEventListener("visibilitychange", onVisibility);

    let frame = 0;
    let running = false;
    let last = 0;
    const loop = (now: number) => {
      running = false;
      const real = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      // The intro follows the wall clock (so it never drags on slow devices); motion steps stay small.
      t += Math.min(real, 0.25);
      draw(Math.min(real, 1 / 30));
      if (visible && !document.hidden) schedule();
      else last = 0;
    };
    function schedule() {
      if (reduced || running) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }
    if (reduced) draw(0);
    else schedule();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <div className="ride-sky absolute inset-0" aria-hidden />
      <canvas ref={backRef} className="absolute inset-0 h-full w-full" aria-hidden />
      <svg ref={svgRef} className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: 0 }} direction="ltr" aria-hidden>
        <g ref={rigRef}>
          <Motorcycle />
        </g>
      </svg>
      <canvas ref={frontRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      {/* Dashcam-style readout: a nod to the cameras and helmet tech in the shop. */}
      <div
        className="hud fade-up pointer-events-none absolute bottom-8 left-6 z-10 hidden items-center gap-4 text-[10px] text-white/45 lg:flex"
        style={{ "--d": "2600ms" } as React.CSSProperties}
        dir="ltr"
      >
        <span className="flex items-center gap-1.5 text-white/70">
          <span className="rec-dot h-1.5 w-1.5 rounded-full bg-[#ff2a00]" />
          REC
        </span>
        <span ref={clockRef}>00:00:00</span>
        <span className="h-3 w-px bg-white/15" />
        <span>
          <span ref={speedRef} className="text-sm font-semibold text-chrome">
            112
          </span>{" "}
          KM/H
        </span>
        <span className="h-3 w-px bg-white/15" />
        <span>Night ride · Tehran</span>
      </div>
    </>
  );
}
