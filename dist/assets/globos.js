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
let audio,
  drag,
  lastTap,
  celebration = false,
  selected = 0;
let visible = false,
  frame = 0,
  last = 0,
  wakeTimer;
const particles = [];

function requestDraw() {
  if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
}
function toggleSound() {
  if (sound.getAttribute('aria-pressed') === 'true') {
    sound.setAttribute('aria-pressed', 'false');
    sound.title = 'Activar sonido';
    return;
  }
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {
      sound.setAttribute('aria-pressed', 'false');
    });
    sound.setAttribute('aria-pressed', 'true');
    sound.title = 'Silenciar globos';
  } catch {
    sound.disabled = true;
  }
}
function popSound() {
  if (!audio || sound.getAttribute('aria-pressed') !== 'true') return;
  const t = audio.currentTime,
    tone = audio.createOscillator(),
    gain = audio.createGain();
  tone.frequency.setValueAtTime(690, t);
  tone.frequency.exponentialRampToValueAtTime(72, t + 0.075);
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  tone.connect(gain).connect(audio.destination);
  tone.start(t);
  tone.stop(t + 0.11);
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
  if (drag?.body === b) drag = null;
  b.until = performance.now() + 3000;
  b.scale = 0;
  burst(b);
  popSound();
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
  let next = Infinity;
  for (const b of bodies) {
    if (!b.until) continue;
    if (now < b.until) {
      next = Math.min(next, b.until);
      continue;
    }
    const elapsed = (now - b.until) / 1000;
    if (!b.scale) {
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
function hit({ x, y }) {
  let best,
    score = 1.35;
  for (const b of bodies) {
    if (b.until) continue;
    const d = ((b.x - x) / b.rx) ** 2 + ((b.y - y) / b.ry) ** 2;
    if (d < score) {
      best = b;
      score = d;
    }
  }
  return best;
}
function down(e) {
  if (drag || e.button !== 0) return;
  const p = point(e),
    body = hit(p);
  if (!body) return;
  selected = body.i;
  canvas.setPointerCapture(e.pointerId);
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
  const p = point(e);
  if (!drag) {
    if (e.pointerType === 'mouse' && !reduced.matches) {
      const b = hit(p);
      if (b) {
        b.vx += clamp(e.movementX * 2, -40, 40);
        b.vy += clamp(e.movementY * 2, -40, 40);
      }
    }
    return;
  }
  if (e.pointerId !== drag.id) return;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moving = true;
  if (!drag.moving) return;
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
  if (e.type === 'pointerup' && !moving && now - start < 400) {
    if (lastTap?.body === body && now - lastTap.time < 380) {
      lastTap = null;
      pop(body);
    } else lastTap = { body, time: now };
  } else lastTap = null;
  if (reduced.matches) resetMotion();
}
function resize() {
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
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(type, release);
  // A normal vertical swipe belongs to the page. Hold first for free dragging.
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (e.cancelable && drag && e.touches.length === 1 && performance.now() - drag.start > 220)
        e.preventDefault();
    },
    { passive: false },
  );
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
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
  sound.addEventListener('click', toggleSound);
  reduced.addEventListener('change', resetMotion);
  document.addEventListener('visibilitychange', requestDraw);
  const hint = stage.querySelector('.tap-hint');
  const dismiss = () => hint.classList.add('dismissed');
  stage.addEventListener('pointerdown', dismiss, { once: true, capture: true });
  stage.addEventListener('keydown', dismiss, { once: true, capture: true });
  stage.addEventListener('click', dismiss, { once: true });
  setTimeout(dismiss, reduced.matches ? 6000 : 5550);
  stage.hidden = false;
  visible = true;
  resize();
  root.classList.add('ready');
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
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
