import { balloonAudio } from './sonidos.js';

// Coordinates in the original 1731 × 909 artwork. Accents travel with their letter.
const W = 1731,
  H = 909;
const letters = 'Ladiversióncomienzaaquí';
const pieces = [
  // Origin, center of mass, collision radii and display dimensions.
  [2, 52, 104, 224, 102, 137, 205, 300],
  [187, 118, 287, 231, 98, 113, 200, 233],
  [437, 44, 536, 202, 100, 128, 198, 308],
  [618, 39, 669, 193, 41, 140, 102, 313],
  [703, 119, 787, 219, 77, 104, 169, 233],
  [854, 114, 945, 224, 79, 103, 182, 237],
  [1013, 117, 1083, 216, 55, 99, 141, 234],
  [1136, 115, 1220, 230, 73, 101, 169, 236],
  [1285, 38, 1334, 189, 43, 137, 98, 314],
  [1365, 31, 1457, 208, 88, 130, 185, 321],
  [1531, 119, 1629, 236, 91, 107, 196, 233],
  [106, 346, 220, 488, 100, 117, 228, 252],
  [311, 346, 427, 477, 99, 114, 233, 251],
  [523, 346, 668, 464, 132, 107, 291, 252],
  [798, 286, 854, 438, 44, 134, 112, 312],
  [890, 346, 995, 471, 82, 108, 211, 251],
  [1078, 347, 1180, 470, 89, 108, 205, 250],
  [1257, 347, 1360, 473, 89, 112, 207, 250],
  [1436, 346, 1547, 486, 98, 112, 222, 251],
  [367, 591, 491, 732, 113, 127, 249, 270],
  [596, 588, 722, 736, 112, 140, 252, 319],
  [828, 590, 951, 722, 108, 124, 246, 271],
  [1048, 512, 1120, 706, 57, 146, 144, 350],
];
const root = document.querySelector('.helium');
const stage = root.querySelector('.helium-stage');
const canvas = stage.querySelector('canvas');
const ctx = canvas.getContext('2d');
const threads = stage.querySelector('path');
const sound = stage.querySelector('button');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const colors = ['#08bafb', '#fc2286', '#ffc600'];
const bodies = pieces.map(([left, top, cx, cy, rx, ry, width, height], i) => ({
  i,
  left,
  top,
  width,
  height,
  cx,
  cy,
  rx,
  ry,
  x: cx,
  y: cy,
  vx: 0,
  vy: 0,
  angle: 0,
  scale: 1,
  until: 0,
  color: colors[i < 11 ? 0 : i < 19 ? 1 : 2],
}));
const images = Array.from({ length: pieces.length + 1 }, (_, i) => {
  const img = new Image();
  img.src = new URL('./globo-' + i + '.webp', import.meta.url);
  return img;
});
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const effects = balloonAudio(sound, stage);
let drag,
  lastTap,
  celebration = false,
  selected = 0;
let visible = false,
  frame = 0,
  last = 0,
  wakeTimer;
const particles = [];

// The browser chooses pan/zoom before pointerdown. Only the moving opaque
// silhouettes opt out, leaving the spaces and letter counters scrollable.
const outlines = [
  'M77 8L112 13L128 27L136 43L139 80L132 186L176 191L187 199L198 219L200 239L190 267L162 286L135 291L85 293L44 277L21 250L9 210L8 133L20 65L40 30L60 14Z',
  'M91 6L131 11L166 35L185 67L194 113L195 172L184 208L158 225L138 224L119 209L102 221L83 227L63 227L37 218L13 193L6 170L11 131L32 106L15 83L14 64L19 49L36 28L51 18ZM103 142L92 146L91 151L95 152L106 146Z',
  'M151 6L164 8L180 20L191 49L191 262L177 287L161 296L142 295L125 283L111 295L92 301L61 297L35 282L14 251L6 221L6 186L12 158L23 133L48 104L77 90L111 91L109 61L114 32L132 11ZM101 185L93 191L92 203L97 211L104 212L112 206L113 193L110 187Z',
  'M43 8L61 8L76 14L88 27L97 53L90 89L76 104L86 116L92 135L93 263L80 294L58 306L41 306L24 296L14 282L8 252L9 143L15 120L25 106L9 82L7 50L18 25Z',
  'M37 7L55 9L67 19L78 40L85 78L95 35L110 13L123 7L139 8L159 26L164 42L163 70L136 159L119 202L100 223L75 226L51 206L25 142L6 70L10 31L23 14Z',
  'M87 6L116 8L143 22L161 42L174 79L173 108L167 123L156 134L176 155L178 178L174 192L149 219L113 231L85 232L44 214L21 188L5 139L10 82L27 45L55 18Z',
  'M35 7L54 8L71 24L90 8L113 8L126 17L135 33L135 80L126 102L110 114L89 116L86 193L76 216L54 228L27 221L12 197L5 45L14 21Z',
  'M88 6L131 15L155 41L156 72L138 93L160 120L165 164L153 197L137 215L110 228L83 231L49 224L28 212L8 186L5 160L12 142L24 131L38 127L27 115L19 91L19 71L26 47L53 17Z',
  'M43 7L58 7L72 13L88 34L93 52L91 82L77 106L91 139L91 268L79 296L58 308L39 306L24 295L15 279L11 256L12 142L24 109L9 87L6 54L18 23L32 10Z',
  'M117 7L137 10L152 28L154 47L150 65L141 80L118 102L143 114L165 140L178 178L180 214L171 256L157 282L133 304L100 315L60 308L41 296L26 279L8 236L6 193L16 153L26 135L42 117L63 105L58 77L68 54L94 21ZM94 192L87 195L84 205L87 215L95 218L103 214L105 202L101 194Z',
  'M47 7L68 11L81 24L108 8L139 9L156 17L169 30L184 58L191 100L192 155L190 186L182 207L160 225L134 225L112 206L105 177L104 120L98 116L94 188L80 216L62 226L40 226L21 214L11 195L7 50L18 24Z',
  'M114 7L154 8L176 15L198 29L217 55L219 87L211 104L200 114L175 123L133 116L124 121L121 129L123 139L131 144L171 129L197 133L211 144L221 162L222 184L213 207L205 215L192 227L162 241L131 246L95 244L48 222L30 204L16 180L8 153L7 120L22 70L37 49L65 25L91 12Z',
  'M109 7L146 10L186 31L214 65L228 115L224 165L211 196L199 212L161 239L124 246L83 242L43 220L28 203L13 175L5 134L12 86L33 47L64 21ZM115 119L107 125L106 138L112 145L122 146L131 138L131 127L127 121Z',
  'M125 7L149 11L170 26L184 14L206 7L242 14L257 24L272 44L285 89L286 189L280 217L271 231L253 244L225 245L207 234L193 206L179 235L166 244L149 246L134 244L117 232L108 215L104 184L96 223L81 240L64 246L43 245L27 237L14 221L7 198L6 66L17 31L29 18L49 9L67 9L91 23L102 13ZM105 131L103 165Z',
  'M51 7L83 14L102 35L107 54L103 85L87 105L100 120L106 142L105 267L96 286L84 298L63 306L41 304L27 296L12 277L7 254L8 142L15 119L26 108L10 88L7 53L20 24Z',
  'M109 6L144 10L177 28L199 58L207 91L202 120L183 142L197 154L204 169L205 189L198 209L165 236L126 245L88 243L49 226L22 196L6 146L11 89L31 48L65 19Z',
  'M124 7L158 15L173 27L189 53L199 105L199 195L193 217L179 236L162 244L137 242L120 229L111 212L106 127L101 128L100 158L98 206L87 230L75 240L59 245L44 244L26 235L9 200L6 58L15 32L34 14L58 10L87 26L97 16Z',
  'M86 6L161 12L182 27L190 44L187 81L145 144L169 143L187 151L201 174L199 209L187 228L171 238L121 244L63 245L32 240L15 226L6 204L6 185L13 163L55 113L30 107L15 92L8 66L12 41L35 15Z',
  'M102 6L145 11L182 33L205 67L217 128L217 195L204 228L192 239L172 246L149 243L131 227L113 238L75 246L43 237L13 207L6 180L12 142L26 120L40 109L28 99L20 79L28 45L55 20L78 10ZM113 155L104 157L100 161L104 164L111 163L117 157Z',
  'M118 6L146 7L178 16L201 30L220 51L237 96L243 184L241 223L220 253L186 263L166 258L148 243L120 259L77 264L47 256L31 246L15 227L6 197L8 169L16 149L29 131L45 120L27 106L20 89L20 71L29 49L46 32L69 18ZM127 166L116 170L115 174L121 175L132 169L133 166Z',
  'M100 7L142 13L160 26L183 10L209 10L223 16L235 28L244 47L244 270L232 294L208 311L179 313L165 308L146 293L139 280L136 235L117 243L94 244L57 232L29 205L10 163L7 113L21 63L53 25L75 13ZM120 110L112 116L110 130L116 139L128 141L137 132L137 118L128 110Z',
  'M55 7L85 10L104 25L110 36L116 64L116 145L120 153L127 152L130 146L131 63L143 27L157 14L176 7L199 8L223 21L239 55L238 174L233 200L221 228L202 250L183 261L150 265L124 255L109 263L85 265L61 259L41 246L22 222L9 184L8 65L13 43L23 25L36 14Z',
  'M88 8L105 8L120 14L130 23L137 39L137 57L130 74L98 102L117 113L132 137L136 249L135 288L128 312L106 336L80 343L58 343L36 335L22 323L10 302L7 156L13 130L29 113L14 95L16 66L50 28L68 15Z',
];
const targets = document.createElement('div');
targets.className = 'helium-targets';
targets.setAttribute('aria-hidden', 'true');
function createTargets() {
  for (const b of bodies) {
    const el = document.createElement('div');
    el.style.width = b.width + 'px';
    el.style.height = b.height + 'px';
    el.style.transformOrigin = (b.cx - b.left) + 'px ' + (b.cy - b.top) + 'px';
    el.style.clipPath = 'path(evenodd, "' + outlines[b.i] + '")';
    el.dataset.letter = b.i;
    b.target = el;
    targets.append(el);
  }
  canvas.after(targets);
}

let unit = 1;
function follow(b) {
  const x = b.x * unit - (b.cx - b.left);
  const y = b.y * unit - (b.cy - b.top);
  b.target.style.transform = `translate(${x}px,${y}px) rotate(${b.angle}rad) scale(${b.scale * unit})`;
  b.target.style.pointerEvents = b.until ? 'none' : 'auto';
}

const hint = stage.querySelector('.tap-hint');
const glove = hint.querySelector('svg');
const rings = glove.querySelector('.tap-rings');
const example = bodies[11]; // Pink c
let introStart, demoPopped = false, finished = false;
function dismiss() {
  if (finished) return;
  finished = true;
  hint.classList.add('dismissed');
  if (drag?.demo) drag = null;
  if (demoPopped && example.until) {
    example.until = 0;
    example.scale = 1;
    example.x = example.cx;
    example.y = example.cy;
    example.vx = example.vy = example.angle = 0;
    requestDraw();
  }
}

function demonstrate(now) {
  if (finished || reduced.matches) return;
  introStart ??= now;
  const ms = now - introStart;
  const ease = (start, duration) => {
    const p = clamp((ms - start) / duration, 0, 1);
    return p * p * (3 - 2 * p);
  };
  const reach = ease(80, 460);
  const pull = ease(560, 510);
  if (ms >= 560 && ms < 1150) {
    drag = { demo: true, moving: true, body: example,
      x: example.cx - 84 * pull, y: example.cy + 55 * pull };
  } else if (drag?.demo) drag = null;

  // Follow the actual spring during the pull. Lift the fingertip before tapping twice.
  const lift = ease(1150, 210) - ease(1530, 180);
  const tap = Math.max(0, 1 - Math.min(Math.abs(ms-1810), Math.abs(ms-2080)) / 105);
  const retreat = ease(2090, 380);
  glove.style.opacity = 1 - retreat;
  const x = example.x - 63 + 55 * (1 - reach + lift + retreat);
  const y = example.y + 8 + 98 * (1 - reach) + 64 * retreat + 80 * lift - 25 * tap;
  glove.style.transform = `translate(${x * unit}px,${y * unit}px) translate(-38.24%,-21.25%) rotate(-12deg) scale(${1 - .13 * tap})`;
  const wave = (ms - (ms >= 2080 ? 2080 : 1810)) / 255;
  rings.style.opacity = wave >= 0 && wave <= 1 ? 1 - wave : 0;
  rings.style.transform = 'scale(' + (0.65 + clamp(wave, 0, 1) * 1.6) + ')';
  if (!demoPopped && ms >= 2080) {
    demoPopped = true;
    pop(example);
  }
  if (demoPopped && !example.until) dismiss();
}

function requestDraw() {
  if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
}
function burst(b, confetti = false) {
  if (reduced.matches) return;
  for (let i = 0; i < (confetti ? 140 : 16); i++) {
    const a = Math.random() * Math.PI * 2,
      speed = 160 + Math.random() * 500;
    particles.push({
      x: confetti ? Math.random() * W : b.x,
      y: confetti ? -Math.random() * 350 : b.y,
      vx: Math.cos(a) * speed * (confetti ? 0.3 : 1),
      vy: confetti ? Math.random() * 200 : Math.sin(a) * speed - 140,
      color: confetti ? colors[i % 3] : b.color,
      life: confetti ? 2 : 0.55,
      angle: a,
    });
  }
}
function pop(b) {
  if (!b || b.until || celebration) return;
  if (drag?.body === b) release({pointerId:drag.id});
  b.until = performance.now() + 3000;
  b.scale = 0;
  burst(b);
  effects.pop();
  if (bodies.every((other) => other.until)) {
    celebration = true;
    burst(b, true);
    const start = performance.now() + 3000;
    bodies.forEach((other, i) => {
      other.until = start + (reduced.matches ? 0 : i * 36);
    });
  }
  requestDraw();
}

// Buoyancy offsets the downward pull of the tether at the resting position.
// Integrate short, bounded steps so a slow frame never launches a letter.
function integrate(dt, t) {
  for (const b of bodies) {
    if (!b.scale) continue;
    const held = drag?.body === b && drag.moving;
    const wind = Math.sin(t * 1.4 + b.i * 0.47);
    const lift = 130 + 122 * wind;
    const length = Math.hypot(865 - b.x, 934 - b.y);
    const slack = Math.hypot(865 - b.cx, 934 - b.cy);
    const tension = clamp((length - slack) * 9, 0, 2000) / Math.max(1, length);
    let ax = (b.cx - b.x) * 25 + (865 - b.x) * tension + wind * 84;
    let ay = (b.cy + 5.2 - b.y) * 25 + (934 - b.y) * tension - lift;
    if (held) {
      ax += (drag.x - b.x) * 480;
      ay += (drag.y - b.y) * 480;
    }
    const damping = held ? 36 : 7.2;
    b.vx += (ax - damping * b.vx) * dt;
    b.vy += (ay - damping * b.vy) * dt;
    b.angle += (clamp(wind * 0.012 + b.vx * 0.00014, -0.19, 0.19) - b.angle) * dt * 7;
  }
  for (const a of bodies) {
    if (!a.scale) continue;
    for (let j = a.i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      if (!b.scale) continue;
      const rx = a.rx * a.scale + b.rx * b.scale,
        ry = a.ry * a.scale + b.ry * b.scale;
      const dx = (b.x - a.x) / rx,
        dy = (b.y - a.y) / ry;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const d = Math.sqrt(d2) || 0.001,
        nx = dx / d,
        ny = dy / d;
      const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      effects.contact(Math.abs(closing) + Math.abs((a.vx - b.vx) * ny - (a.vy - b.vy) * nx));
      const impulse = Math.max(0, (1 - d) * Math.min(rx, ry) * 115 + closing * 6) * dt;
      a.vx -= nx * impulse;
      a.vy -= ny * impulse;
      b.vx += nx * impulse;
      b.vy += ny * impulse;
    }
  }
  for (const b of bodies) {
    if (!b.scale) continue;
    b.x = clamp(b.x + b.vx * dt, b.rx, W - b.rx);
    b.y = clamp(b.y + b.vy * dt, b.ry, H - b.ry);
  }
}

function draw(now) {
  frame = 0;
  if (!visible || document.hidden) return;
  const dt = clamp((now - last) / 1000, 0, 0.04);
  last = now;
  demonstrate(now);
  let next = Infinity;
  for (const b of bodies) {
    if (!b.until) continue;
    if (now < b.until) {
      next = Math.min(next, b.until);
      continue;
    }
    const elapsed = (now - b.until) / 1000;
    if (!b.scale) {
      if (elapsed < 0.15) effects.inflate();
      b.x = b.cx;
      b.y = b.cy + (reduced.matches ? 0 : 60);
      b.vx = b.vy = b.angle = 0;
    }
    if (elapsed >= 0.7 || reduced.matches) {
      b.scale = 1;
      b.until = 0;
    } else {
      b.scale = 1 - Math.exp(-7 * elapsed) * Math.cos(elapsed * 8);
    }
  }
  if (celebration && bodies.every((b) => !b.until)) celebration = false;
  for (let remaining = reduced.matches ? 0 : dt; remaining > 0; remaining -= 1 / 120) {
    integrate(Math.min(remaining, 1 / 120), now / 1000);
  }
  ctx.clearRect(0, 0, W, H);
  // Rays and punctuation stay on the fixed layer.
  ctx.drawImage(images.at(-1), 0, 580);
  let curves = '';
  function paint(b) {
    follow(b);
    if (!b.scale) return;
    const x = b.x - Math.sin(b.angle) * b.ry * b.scale,
      y = b.y + b.ry * b.scale * 0.91;
    const sag = (b.x - 865) * 0.07 - clamp(b.vx * 0.055, -110, 110) + b.angle * 480;
    curves +=
      'M' +
      Math.round(x) +
      ' ' +
      Math.round(y) +
      ' Q' +
      Math.round((x + 865) / 2 + sag) +
      ' ' +
      Math.round((y + 934) / 2 + 35) +
      ' 865 934';
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.scale(b.scale, b.scale);
    ctx.drawImage(images[b.i], b.left - b.cx, b.top - b.cy, b.width, b.height);
    if (b.i === selected && canvas.matches(':focus-visible')) {
      ctx.strokeStyle = '#163c36';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const b of bodies) if (b !== drag?.body) paint(b);
  if (drag) paint(drag.body);
  if (curves !== threads.getAttribute('d')) threads.setAttribute('d', curves);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0 || reduced.matches) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 820 * dt;
    p.angle += dt * 9;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = Math.min(1, p.life * 4);
    ctx.fillStyle = p.color;
    ctx.fillRect(-7, -14, 14, 28);
    ctx.restore();
  }
  clearTimeout(wakeTimer);
  if (!reduced.matches) requestDraw();
  else if (next < Infinity)
    wakeTimer = setTimeout(requestDraw, Math.max(0, next - performance.now() + 1));
}
function point(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) * W) / rect.width,
    y: ((e.clientY - rect.top) * H) / rect.height,
  };
}
function down(e) {
  if (drag || e.button !== 0) return;
  const p = point(e),
    body = bodies[e.target.dataset.letter];
  if (!body) return;
  selected = body.i;
  body.target.setPointerCapture(e.pointerId);
  body.target.style.zIndex = '1';
  drag = {
    body,
    id: e.pointerId,
    start: performance.now(),
    sx: e.clientX,
    sy: e.clientY,
    ox: body.x - p.x,
    oy: body.y - p.y,
    moving: false,
  };
  requestDraw();
}
function move(e) {
  if (e.pointerType === "mouse" && (e.movementX || e.movementY)) dismiss();
  const p = point(e);
  if (!drag) {
    if (e.pointerType === 'mouse' && !reduced.matches) {
      const b = bodies[e.target.dataset.letter];
      if (b) {
        effects.push();
        b.vx += clamp(e.movementX * 2, -40, 40);
        b.vy += clamp(e.movementY * 2, -40, 40);
      }
    }
    return;
  }
  if (e.pointerId !== drag.id) return;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moving = true;
  if (!drag.moving) return;
  effects.rub();
  drag.x = p.x + drag.ox;
  drag.y = p.y + drag.oy;
  if (reduced.matches) {
    const b = drag.body;
    b.x = clamp(drag.x, b.rx, W - b.rx);
    b.y = clamp(drag.y, b.ry, H - b.ry);
    requestDraw();
  }
}
function resetMotion() {
  for (const b of bodies) {
    b.x = b.cx;
    b.y = b.cy;
    b.angle = b.vx = b.vy = 0;
  }
  requestDraw();
}
function release(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const { body, moving, start } = drag,
    now = performance.now();
  drag = null;
  body.target.style.zIndex = '';
  if (body.target.hasPointerCapture(e.pointerId)) body.target.releasePointerCapture(e.pointerId);
  if (e.type === 'pointerup' && !moving && now - start < 400) {
    if (lastTap?.body === body && now - lastTap.time < 380) {
      lastTap = null;
      pop(body);
    } else lastTap = { body, time: now };
  } else lastTap = null;
  if (reduced.matches) resetMotion();
}
function resize() {
  unit = canvas.getBoundingClientRect().width / W;
  const width = Math.min(W, Math.ceil(canvas.clientWidth * Math.max(2, devicePixelRatio)));
  if (!width) return;
  canvas.width = width;
  canvas.height = Math.round((width * H) / W);
  ctx.setTransform(width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.imageSmoothingQuality = 'medium';
  requestDraw();
}
function start() {
  if (!ctx) return;
  createTargets();
  targets.addEventListener('pointerdown', down);
  targets.addEventListener('pointermove', move);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    targets.addEventListener(type, release);
  targets.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', () => {
    if (drag && !drag.demo) release({pointerId:drag.id});
  });
  canvas.addEventListener('focus', requestDraw);
  canvas.addEventListener('blur', requestDraw);
  canvas.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      if (!e.repeat) pop(bodies[selected]);
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      const step = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1;
      selected = (selected + step + bodies.length) % bodies.length;
    } else return;
    e.preventDefault();
    canvas.setAttribute(
      'aria-label',
      'Globos interactivos, letra ' +
        letters[selected] +
        ', ' +
        (selected + 1) +
        ' de ' +
        letters.length,
    );
    requestDraw();
  });
  reduced.addEventListener('change', resetMotion);
  document.addEventListener('visibilitychange', requestDraw);
  document.addEventListener('pointerdown', dismiss, { once: true, capture: true });
  document.addEventListener('keydown', dismiss, { once: true, capture: true });
  window.addEventListener('scroll', dismiss, {once:true, passive:true});
  reduced.addEventListener('change', dismiss, {once:true});
  if (reduced.matches) setTimeout(dismiss, 5500);
  stage.hidden = false;
  visible = true;
  resize();
  root.classList.add('ready');
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { dismiss(); effects.silence(); }
    requestDraw();
  }).observe(root);
}

// The original H1 artwork stays visible if any independent layer fails.
Promise.all(images.map((img) => img.decode()))
  .then(start)
  .catch(() => {
    stage.hidden = true;
    root.classList.remove('ready');
  });
