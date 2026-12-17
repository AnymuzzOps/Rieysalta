// Keep the files local. Loading bytes does not create an audio session.
const cues = {
  estallido: { volume: 0.43, gap: 0.045 },
  roce: { volume: 0.13, gap: 0.21 },
  inflado: { volume: 0.18, gap: 0.44 },
};

function load(name) {
  return fetch(new URL('./' + name + '.mp3', import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error(name);
      return response.arrayBuffer();
    })
    .catch(() => null);
}

export function balloonAudio(button, canvas) {
  const samples = new Map(Object.keys(cues).map(name => [name, load(name)]));
  const active = new Set();
  const last = new Map();
  let context, enabled = false, generation = 0, frictionUntil = 0;

  function silence() {
    generation++;
    frictionUntil = 0;
    last.clear();
    for (const source of active) source.stop();
    active.clear();
  }

  function mute() {
    enabled = false;
    silence();
    button.setAttribute('aria-pressed', 'false');
    button.title = 'Activar sonido';
  }

  // Resume synchronously in the user gesture, including after iOS interruptions.
  function resume() {
    if (!enabled || context.state === 'running') return;
    const token = generation;
    context.resume().catch(() => {
      if (token === generation) mute();
    });
  }

  button.addEventListener('click', () => {
    if (enabled) return mute();
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!context) {
        context = new Audio();
        for (const [name, bytes] of samples) {
          samples.set(name, bytes.then(data => data && context.decodeAudioData(data)).catch(() => null));
        }
      }
      enabled = true;
      resume();
      button.setAttribute('aria-pressed', 'true');
      button.title = 'Silenciar globos';
    } catch {
      mute();
      button.disabled = true;
    }
  });
  for (const type of ['pointerdown', 'touchend', 'keydown']) {
    canvas.addEventListener(type, resume, { passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence();
  });

  async function play(name) {
    if (!enabled || document.hidden) return;
    const token = generation;
    const time = performance.now();
    const cue = cues[name];
    if (time - (last.get(name) ?? -Infinity) < cue.gap * 1000) return;
    last.set(name, time);
    const buffer = await samples.get(name);
    if (!buffer || token !== generation || performance.now() - time > 250) return;
    if (context.state !== 'running' || active.size >= 5) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    const rate = 0.94 + Math.random() * 0.12;
    const level = cue.volume * (0.86 + Math.random() * 0.14);
    const now = context.currentTime;
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain).connect(context.destination);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    if (name === 'roce') {
      // Vary the contact point and feather both ends of the short stroke.
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.024);
      gain.gain.linearRampToValueAtTime(0, now + 0.2);
      source.start(now, Math.random() * 0.54, 0.21 * rate);
    } else source.start(now);
  }

  return {
    push() {
      if (enabled) frictionUntil = performance.now() + 450;
    },
    rub() {
      if (!enabled) return;
      frictionUntil = performance.now() + 450;
      play('roce');
    },
    contact(speed) {
      if (enabled && speed > 85 && performance.now() < frictionUntil) play('roce');
    },
    pop() { play('estallido'); },
    inflate() { play('inflado'); },
    silence,
  };
}
