// Keep the files local. Loading bytes does not create an audio session.
const cues = {
  estallido: { volume: 0.068, gap: 0.18 },
  roce: { volume: 0.049, gap: 0.45 },
  inflado: { volume: 0.059, gap: 0.6 },
};

function load(name) {
  return fetch(new URL('./' + name + '.mp3?v=kawaii3', import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error(name);
      return response.arrayBuffer();
    })
    .catch(() => null);
}

export function balloonAudio(button, stage) {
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
    stage.addEventListener(type, resume, { passive: true });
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
    // Never queue a flurry of pops or restart a rubbing sound during a pop.
    if (name === 'roce' && time - (last.get('estallido') ?? -Infinity) < 250) return;
    const rapid = name === 'estallido' && time - (last.get(name) ?? -Infinity) < 350;
    last.set(name, time);
    const buffer = await samples.get(name);
    if (!buffer || token !== generation || performance.now() - time > 250) return;
    if (context.state !== 'running' || active.size >= 2) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    const rate = name === 'roce' ? 0.92 + Math.random() * 0.16 : 0.96 + Math.random() * 0.08;
    // Soften overlapping cues and rapid chains without delaying the visual event.
    const overlap = active.size || rapid ? 0.52 : 1;
    const level = cue.volume * overlap * (0.89 + Math.random() * 0.11);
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
    source.start(now);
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
