import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { playChime } from './chime';

type MockGain = {
  gain: {
    setValueAtTime: ReturnType<typeof vi.fn>;
    linearRampToValueAtTime: ReturnType<typeof vi.fn>;
    exponentialRampToValueAtTime: ReturnType<typeof vi.fn>;
    value: number;
  };
  connect: ReturnType<typeof vi.fn>;
};

type MockOscillator = {
  type: string;
  frequency: { setValueAtTime: ReturnType<typeof vi.fn> };
  connect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
};

let createGain: ReturnType<typeof vi.fn>;
let createOscillator: ReturnType<typeof vi.fn>;
let resumeMock: ReturnType<typeof vi.fn>;
let contextState: 'running' | 'suspended';

const g = globalThis as unknown as { AudioContext?: unknown };

beforeEach(() => {
  contextState = 'running';

  createGain = vi.fn(() => {
    const gain: MockGain = {
      gain: {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        value: 1,
      },
      connect: vi.fn(),
    };
    return gain;
  });

  createOscillator = vi.fn(() => {
    const osc: MockOscillator = {
      type: '',
      frequency: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    return osc;
  });

  resumeMock = vi.fn().mockResolvedValue(undefined);

  g.AudioContext = class AudioContext {
    currentTime = 0;
    get state() {
      return contextState;
    }
    destination = {};
    createGain = createGain;
    createOscillator = createOscillator;
    resume = resumeMock;
    close = vi.fn();
    onstatechange: ((this: AudioContext, ev: Event) => void) | null = null;
  };
});

afterEach(() => {
  delete g.AudioContext;
  delete (globalThis as unknown as { webkitAudioContext?: unknown }).webkitAudioContext;
  vi.restoreAllMocks();
});

describe('playChime', () => {
  it('synthesizes a chime with three sine oscillators and gain envelopes', () => {
    playChime({ volume: 0.5 });

    expect(createGain).toHaveBeenCalled();
    expect(createOscillator).toHaveBeenCalledTimes(3);

    const gains = createGain.mock.results.map((r) => r.value);
    const masterGain = gains[0];
    expect(masterGain.gain.value).toBe(0.5);
    expect(masterGain.connect).toHaveBeenCalled();

    const oscillators = createOscillator.mock.results.map((r) => r.value);
    expect(oscillators[0].type).toBe('sine');
    expect(oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(
      523.25,
      0,
    );
    expect(oscillators[0].start).toHaveBeenCalledWith(0);
    expect(oscillators[0].stop).toHaveBeenCalled();

    oscillators.forEach((osc) => {
      expect(osc.connect).toHaveBeenCalled();
    });
  });

  it('clamps max volume to 1', () => {
    playChime({ volume: 2 });
    expect(createGain.mock.results[0]!.value.gain.value).toBe(1);
  });

  it('clamps min volume to 0', () => {
    playChime({ volume: -1 });
    expect(createGain.mock.results[0]!.value.gain.value).toBe(0);
  });

  it('defaults volume to 0.2', () => {
    playChime();
    expect(createGain.mock.results[0]!.value.gain.value).toBe(0.2);
  });

  it('resumes a suspended audio context', () => {
    contextState = 'suspended';
    playChime();
    expect(resumeMock).toHaveBeenCalled();
  });

  it('is a no-op when Web Audio API is unavailable', () => {
    delete g.AudioContext;
    expect(() => playChime()).not.toThrow();
  });
});
