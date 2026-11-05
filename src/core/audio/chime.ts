export type ChimeOptions = {
  volume?: number;
};

const NOTE_C5 = 523.25;
const NOTE_E5 = 659.25;
const NOTE_C6 = 1046.50;

const FREQUENCIES = [NOTE_C5, NOTE_E5, NOTE_C6];

const ATTACK_SECONDS = 0.04;
const DECAY_SECONDS = 0.35;

function getAudioContext(): AudioContext | null {
  const Ctor =
    (globalThis as unknown as { AudioContext?: typeof AudioContext }).AudioContext ??
    (globalThis as unknown as {
      webkitAudioContext?: typeof AudioContext;
    }).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}

export function playChime(options: ChimeOptions = {}): void {
  const { volume = 0.2 } = options;
  const gain = Math.min(Math.max(volume, 0), 1);

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.value = gain;
  master.connect(ctx.destination);

  for (const frequency of FREQUENCIES) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(1, now + ATTACK_SECONDS);
    env.gain.exponentialRampToValueAtTime(0.001, now + DECAY_SECONDS);

    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + DECAY_SECONDS + 0.05);
  }

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {
      // Audio contexts require a user gesture before they can resume.
    });
  }
}
