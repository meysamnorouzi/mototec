/**
 * A sport bike with a tucked rider, side view, facing left (forward in RTL).
 * Drawn in a 640×400 local box; the ground touches the tyres at y = 392.
 * Everything that moves carries a `data-part` name so one animation loop can find and drive it.
 */
export const BIKE = {
  width: 640,
  ground: 392,
  centerX: 320,
  front: { x: 128, y: 308 },
  rear: { x: 478, y: 308 },
  radius: 84,
  headlight: { x: 100, y: 199 },
  tail: { x: 524, y: 121 },
  exhaust: { x: 549, y: 216 },
  exhaustAngle: -27.6,
};

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
};

// Five split spokes, like a modern cast sport wheel.
const spokes = Array.from({ length: 5 }, (_, i) => {
  const a = i * 72 - 90;
  return `M${polar(15, a)} L${polar(33, a)} L${polar(63, a - 13)} M${polar(33, a)} L${polar(63, a + 13)}`;
}).join(" ");

function Wheel({
  x,
  y,
  disc,
  sprocket,
}: {
  x: number;
  y: number;
  disc: number;
  sprocket?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="84" fill="#09090b" />
      <circle r="83" fill="none" stroke="#24242b" strokeWidth="2" />
      <circle r="77" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="6" />
      <circle r="69" fill="#050506" />
      <g data-part="spin">
        <circle r="66" fill="none" stroke="url(#mt-rim)" strokeWidth="5" />
        <circle r="62.5" fill="none" stroke="#ff6b00" strokeWidth="1.8" />
        <path d={spokes} fill="none" stroke="#202027" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={spokes} fill="none" stroke="#5d5d69" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle r={disc} fill="none" stroke="url(#mt-disc)" strokeWidth={disc > 40 ? 10 : 8} />
        <circle r={disc} fill="none" stroke="#1a1a1f" strokeWidth="2.4" strokeDasharray="2.5 6" />
        {sprocket ? <circle r="30" fill="none" stroke="#2a2a31" strokeWidth="6" strokeDasharray="3 2.4" /> : null}
        <circle r="15" fill="#18181d" stroke="#6b6b77" strokeWidth="2" />
        <circle cx="0" cy="-64" r="2.4" fill="#ffb04a" />
      </g>
      {/* Motion blur: a translucent disc that thickens with speed. */}
      <circle data-part="blur" r="64" fill="url(#mt-wheel-blur)" opacity="0" />
      <circle r="6" fill="#9a9aa6" />
      <circle r="2.5" fill="#2a2a30" />
    </g>
  );
}

export function Motorcycle() {
  return (
    <>
      <defs>
        <linearGradient id="mt-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4a57" />
          <stop offset="0.35" stopColor="#1d1d24" />
          <stop offset="1" stopColor="#070709" />
        </linearGradient>
        <linearGradient id="mt-gloss" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mt-orange" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb357" />
          <stop offset="0.45" stopColor="#ff6b00" />
          <stop offset="1" stopColor="#b83800" />
        </linearGradient>
        <linearGradient id="mt-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d9e2" />
          <stop offset="0.5" stopColor="#7c7c88" />
          <stop offset="1" stopColor="#34343c" />
        </linearGradient>
        <linearGradient id="mt-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4a06" />
          <stop offset="0.45" stopColor="#ffd27a" />
          <stop offset="1" stopColor="#a8670c" />
        </linearGradient>
        <linearGradient id="mt-chrome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a5a64" />
          <stop offset="0.5" stopColor="#f4f4f8" />
          <stop offset="1" stopColor="#6a6a74" />
        </linearGradient>
        <linearGradient id="mt-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b6b76" />
          <stop offset="1" stopColor="#1f1f25" />
        </linearGradient>
        <linearGradient id="mt-disc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8c8d2" />
          <stop offset="0.5" stopColor="#6c6c77" />
          <stop offset="1" stopColor="#b4b4be" />
        </linearGradient>
        <radialGradient id="mt-wheel-blur">
          <stop offset="0.2" stopColor="#1a1a20" stopOpacity="0.9" />
          <stop offset="0.85" stopColor="#2a2a32" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff6b00" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id="mt-leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3a44" />
          <stop offset="0.4" stopColor="#17171c" />
          <stop offset="1" stopColor="#09090b" />
        </linearGradient>
        <linearGradient id="mt-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd08a" />
          <stop offset="0.3" stopColor="#ff7a1a" />
          <stop offset="0.65" stopColor="#5a1600" />
          <stop offset="1" stopColor="#0b0b0d" />
        </linearGradient>
        <linearGradient id="mt-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9d4ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#0b0b10" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="mt-muffler" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f2f6" />
          <stop offset="0.22" stopColor="#9a9aa6" />
          <stop offset="0.55" stopColor="#3b3b44" />
          <stop offset="0.8" stopColor="#1b1b20" />
          <stop offset="1" stopColor="#4a4a54" />
        </linearGradient>
        <linearGradient id="mt-heat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.6" stopColor="#5a6cff" stopOpacity="0" />
          <stop offset="0.78" stopColor="#6d63e6" stopOpacity="0.16" />
          <stop offset="0.9" stopColor="#ff9a3a" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ff6b00" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="mt-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4a54" />
          <stop offset="0.4" stopColor="#1e1e24" />
          <stop offset="1" stopColor="#0c0c0f" />
        </linearGradient>
        <radialGradient id="mt-halo">
          <stop offset="0" stopColor="#ff9526" stopOpacity="0.6" />
          <stop offset="0.45" stopColor="#ff6b00" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ff3d00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mt-header" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c27a2c" />
          <stop offset="0.35" stopColor="#8a6a8a" />
          <stop offset="0.7" stopColor="#7d7d8c" />
          <stop offset="1" stopColor="#b4b4c0" />
        </linearGradient>
        <radialGradient id="mt-ember">
          <stop offset="0" stopColor="#fff2c8" />
          <stop offset="0.35" stopColor="#ffb04a" />
          <stop offset="0.7" stopColor="#ff6b00" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff3d00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mt-flame-outer" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff9526" />
          <stop offset="0.55" stopColor="#ff4d00" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ff3d00" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mt-flame-mid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff1c2" />
          <stop offset="0.5" stopColor="#ffc066" />
          <stop offset="1" stopColor="#ff6b00" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mt-flame-core" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e6f0ff" />
          <stop offset="1" stopColor="#7aa2ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="mt-headlight">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#fff1d6" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mt-tail">
          <stop offset="0" stopColor="#ffd0c0" />
          <stop offset="0.3" stopColor="#ff2a00" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff2a00" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Wheels sit outside the body group: the body bounces on its suspension, the tyres stay on the road. */}
      <Wheel x={BIKE.rear.x} y={BIKE.rear.y} disc={36} sprocket />
      <Wheel x={BIKE.front.x} y={BIKE.front.y} disc={52} />

      {/* Brake calipers stay still while the discs turn. */}
      <rect x="-15" y="-8" width="30" height="16" rx="6" fill="url(#mt-orange)" transform="translate(171 283) rotate(60)" />
      <rect x="-11" y="-6" width="22" height="12" rx="5" fill="#3b3b44" transform="translate(447 326) rotate(240)" />

      {/* Chain: dashes crawl with road speed. */}
      <g data-part="chain" fill="none" stroke="#34343c" strokeWidth="3.4" strokeDasharray="4 2.6">
        <path d="M398 251 L478 278" />
        <path d="M398 273 L478 338" />
      </g>
      <circle cx="398" cy="262" r="11" fill="#1d1d23" stroke="#45454f" strokeWidth="2" />

      {/* Swingarm */}
      <path d="M390 238 L412 234 L489 296 L487 321 L469 321 L390 263 Z" fill="url(#mt-steel)" />
      <path d="M396 244 L482 304" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.4" />
      <circle cx={BIKE.rear.x} cy={BIKE.rear.y} r="8" fill="#b9b9c4" stroke="#2a2a30" strokeWidth="2" />

      <g data-part="body">
        {/* Front fender over the wheel */}
        <path d="M41.5 276.5 A92 92 0 0 1 151.8 219" fill="none" stroke="url(#mt-body)" strokeWidth="9" strokeLinecap="round" />
        <path d="M44 270 A90 90 0 0 1 150 221.5" fill="none" stroke="#ff6b00" strokeWidth="1.6" strokeLinecap="round" />

        {/* Upside-down fork: gold outer tube, chrome stanchion */}
        <path d="M128 308 L150 258" stroke="url(#mt-chrome)" strokeWidth="11" strokeLinecap="round" />
        <path d="M149 262 L206 128" stroke="url(#mt-gold)" strokeWidth="17" strokeLinecap="round" />
        <rect x="-9" y="-13" width="18" height="26" rx="4" fill="#202027" transform="translate(130 304) rotate(23)" />

        {/* Rear shock with an orange spring */}
        <path d="M404 166 L424 236" stroke="#2b2b33" strokeWidth="9" strokeLinecap="round" />
        <path
          d="M402 178 l14 -3 M404 186 l14 -3 M406 194 l14 -3 M408 202 l14 -3 M410 210 l14 -3 M412 218 l14 -3"
          stroke="#ff6b00"
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        {/* Frame spar and engine */}
        <path d="M232 122 L268 116 L414 226 L402 258 L360 236 Z" fill="url(#mt-steel)" opacity="0.85" />
        <path d="M262 200 L362 190 L412 214 L408 260 L380 300 L340 326 L280 326 L250 296 Z" fill="#0d0d11" />
        <circle cx="330" cy="276" r="27" fill="url(#mt-steel)" opacity="0.55" />
        <circle cx="330" cy="276" r="20" fill="#121217" />
        <g fill="#8a8a96">
          <circle cx="330" cy="254" r="2" />
          <circle cx="349" cy="268" r="2" />
          <circle cx="342" cy="294" r="2" />
          <circle cx="317" cy="294" r="2" />
          <circle cx="310" cy="268" r="2" />
        </g>

        {/* Exhaust header, glowing hot near the engine */}
        <path d="M296 320 C350 336 398 306 420 284" fill="none" stroke="url(#mt-header)" strokeWidth="13" strokeLinecap="round" />
        <path d="M300 316 C350 330 394 302 416 282" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />

        {/* Seat and tail */}
        <path
          d="M362 128 C380 134 402 138 424 134 L490 118 C504 114 516 112 526 115 L522 128 C508 134 492 142 476 150 L446 168 C426 178 404 176 384 170 L366 150 Z"
          fill="url(#mt-body)"
        />
        <path d="M436 143 L510 125 L512 132 L442 151 Z" fill="url(#mt-orange)" />
        <path d="M430 136 C460 128 494 118 522 115" fill="none" stroke="url(#mt-gloss)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M500 140 L514 172 L528 170" fill="none" stroke="#2a2a31" strokeWidth="3" strokeLinejoin="round" />
        <path d="M515 114 L528 115 L524 128 L512 127 Z" fill="#ff2a00" />
        <circle cx={BIKE.tail.x} cy={BIKE.tail.y} r="16" fill="url(#mt-tail)" />

        {/* Tank */}
        <path d="M254 120 C270 104 300 98 330 102 C350 105 362 114 368 128 L360 150 C330 156 296 160 270 160 Z" fill="url(#mt-body)" />
        <path d="M270 112 C292 103 318 101 342 106" fill="none" stroke="url(#mt-gloss)" strokeWidth="3" strokeLinecap="round" />

        {/* Main fairing */}
        <path
          d="M98 199 C112 186 138 172 172 160 L228 112 C240 104 252 106 258 118 L270 158 C290 176 316 186 336 196 L352 236 C346 268 336 296 322 314 C296 326 258 328 232 322 C220 300 212 282 204 266 C190 246 172 226 150 214 C132 208 112 206 98 199 Z"
          fill="url(#mt-body)"
        />
        {/* Orange livery blade and side vents */}
        <path d="M156 207 C214 198 276 193 338 199 L348 226 C292 230 240 244 208 262 C196 242 182 224 156 207 Z" fill="url(#mt-orange)" />
        <path d="M168 205 C220 199 276 196 336 200" fill="none" stroke="#fff3df" strokeOpacity="0.55" strokeWidth="1.4" />
        <g stroke="#060607" strokeWidth="4" strokeLinecap="round">
          <path d="M290 246 L318 240" />
          <path d="M286 256 L316 250" />
          <path d="M282 266 L314 260" />
        </g>
        <path d="M140 176 C170 166 196 150 222 126" fill="none" stroke="url(#mt-gloss)" strokeWidth="3" strokeLinecap="round" />
        <text
          x="0"
          y="0"
          transform="translate(226 188) rotate(-6) skewX(-12)"
          direction="ltr"
          textAnchor="middle"
          fontSize="17"
          fontWeight="700"
          letterSpacing="1.5"
          fill="#f3f3f5"
          style={{ fontFamily: "var(--font-chakra), sans-serif" }}
        >
          MOTO<tspan fill="#ff9526">TEC</tspan>
        </text>

        {/* Headlight and running light */}
        <path d="M99 198 L140 181 L145 187 L106 205 Z" fill="#fffaf0" />
        <path d="M110 191 L150 174" stroke="#ff9526" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M118 210 C134 214 150 222 162 232 L150 236 C140 228 128 220 116 216 Z" fill="#050506" />
        <path d="M222 112 L210 100 L196 102" fill="none" stroke="#26262d" strokeWidth="3" strokeLinecap="round" />
        <path d="M188 98 C194 92 206 92 210 98 L206 104 C200 104 194 104 188 98 Z" fill="url(#mt-body)" />
        <circle cx={BIKE.headlight.x + 14} cy={BIKE.headlight.y - 4} r="34" fill="url(#mt-headlight)" />

        {/* Windscreen */}
        <path d="M176 158 L230 108 C238 100 246 96 256 95 C251 104 249 112 251 122 L233 128 Z" fill="url(#mt-glass)" />
        <path d="M182 152 L232 106" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />

        <path d="M494 224 L484 150" stroke="#26262d" strokeWidth="6" strokeLinecap="round" />
        {/* Muffler, with the brand on it and the orange glow in its throat */}
        <g transform={`translate(414 286) rotate(${BIKE.exhaustAngle})`}>
          <path d="M10 -18 L126 -18 L126 18 L10 18 C-2 18 -2 -18 10 -18 Z" fill="url(#mt-muffler)" />
          <path d="M10 -18 L126 -18 L126 18 L10 18 C-2 18 -2 -18 10 -18 Z" fill="url(#mt-heat)" />
          <rect x="12" y="-18" width="5" height="36" fill="#141418" />
          {/* Carbon end cap */}
          <path d="M124 -18 L136 -18 L150 -11 L150 11 L136 18 L124 18 Z" fill="url(#mt-cap)" />
          <path d="M126 -16.5 L136 -16.5 L148 -10.5" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M20 -12.5 L118 -12.5" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 11 L118 11" stroke="#000000" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          <text
            x="71"
            y="4.5"
            direction="ltr"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            letterSpacing="2.2"
            fill="#ffffff"
            fillOpacity="0.8"
            style={{ fontFamily: "var(--font-chakra), sans-serif" }}
          >
            MOTO<tspan fill="#ff7a1a">TEC</tspan>
          </text>
          <ellipse cx="150" cy="0" rx="4.5" ry="9.5" fill="#050505" stroke="#3a3a44" strokeWidth="1.4" />
          <g data-part="outlet">
            <ellipse cx="150.5" cy="0" rx="3" ry="7" fill="url(#mt-ember)" />
            <ellipse cx="158" cy="0" rx="34" ry="24" fill="url(#mt-halo)" />
          </g>
          <g data-part="flame" opacity="0" transform="translate(150 0) scale(0 1)">
            <path d="M0 -9 C30 -15 64 -7 96 0 C64 7 30 15 0 9 Z" fill="url(#mt-flame-outer)" />
            <path d="M0 -6 C20 -8 42 -3 60 0 C42 3 20 8 0 6 Z" fill="url(#mt-flame-mid)" />
            <path d="M0 -3 C10 -4 20 -1 30 0 C20 1 10 4 0 3 Z" fill="url(#mt-flame-core)" />
          </g>
        </g>

        {/* Rider, tucked in */}
        <g data-part="rider">
          <path
            d="M286 96 C312 76 362 74 396 96 C412 106 414 128 404 140 C384 148 352 146 330 140 C312 134 296 124 282 114 Z"
            fill="url(#mt-leather)"
          />
          <path d="M302 90 C330 76 366 78 392 98" fill="none" stroke="#ff6b00" strokeWidth="3" strokeLinecap="round" />
          {/* Leg */}
          <path d="M394 130 L334 172" stroke="#141419" strokeWidth="30" strokeLinecap="round" />
          <path d="M334 172 L386 222" stroke="#121216" strokeWidth="23" strokeLinecap="round" />
          <path d="M390 126 C372 136 352 150 336 162" fill="none" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="3" strokeLinecap="round" />
          <rect x="-9" y="-5" width="18" height="10" rx="4" fill="url(#mt-orange)" transform="translate(328 182) rotate(-36)" />
          <path d="M374 212 L398 220 L405 238 L364 243 C359 239 361 232 369 228 Z" fill="#0c0c0f" stroke="#2c2c34" strokeWidth="1.2" />
          <path d="M370 238 L402 234" stroke="#ff6b00" strokeWidth="2" strokeLinecap="round" />
          <circle cx="384" cy="244" r="3.5" fill="#8a8a96" />
          {/* Arm */}
          <path d="M302 110 L278 146" stroke="#222229" strokeWidth="22" strokeLinecap="round" />
          <path d="M278 146 L242 136" stroke="#1d1d23" strokeWidth="18" strokeLinecap="round" />
          <path d="M306 104 L284 138" stroke="#ff6b00" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M274 139 L248 131" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="278" cy="146" r="7" fill="#2a2a32" />
          <circle cx="238" cy="135" r="10" fill="#0e0e11" />
          <path d="M232 129 L242 127" stroke="#ff6b00" strokeWidth="2.4" strokeLinecap="round" />
          {/* Helmet */}
          <g transform="rotate(-14 268 88)">
            <ellipse cx="268" cy="88" rx="32" ry="27" fill="url(#mt-body)" />
            <path d="M296 80 L310 86 L296 94 Z" fill="#1a1a20" />
            <path d="M246 70 C262 60 286 62 299 76" fill="none" stroke="#ff6b00" strokeWidth="4" strokeLinecap="round" />
            <path d="M258 70 C268 66 280 67 288 72" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          </g>
          <path d="M239 86 C243 74 256 67 270 69 L273 90 C261 96 249 98 240 97 Z" fill="url(#mt-visor)" />
          <path d="M244 80 C250 74 258 71 266 71" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Street-lamp light raking across the top edges; brightens as the bike passes each lamp. */}
        <g data-part="lamp" fill="none" strokeLinecap="round" opacity="0.4">
          <g stroke="#ffb35c" strokeOpacity="0.25" strokeWidth="6">
            <path d="M246 66 C262 56 286 58 300 72" />
            <path d="M304 90 C332 74 368 76 396 96" />
            <path d="M424 134 L490 118 C504 114 516 112 526 115" />
            <path d="M293 103 C287 113 279 125 272 136" />
            <path d="M270 137 C262 133 254 130 247 128" />
            <path d="M98 199 C112 186 138 172 172 160 L230 108" />
          </g>
          <g stroke="#ffe0b8" strokeWidth="1.8">
            <path d="M246 66 C262 56 286 58 300 72" />
            <path d="M304 90 C332 74 368 76 396 96" />
            <path d="M424 134 L490 118 C504 114 516 112 526 115" />
            <path d="M293 103 C287 113 279 125 272 136" />
            <path d="M270 137 C262 133 254 130 247 128" />
            <path d="M98 199 C112 186 138 172 172 160 L230 108" />
          </g>
        </g>
      </g>
    </>
  );
}
