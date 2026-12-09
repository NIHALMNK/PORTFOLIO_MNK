/**
 * Small Web Audio graph: (file | synth drone) → gain → analyser → speakers.
 * Created lazily on the first user click (browsers block autoplay before that).
 */
export type AmbientEngine = {
  start: () => Promise<void>;
  stop: () => void;
  /** Current loudness 0–1 (for the waveform icon). */
  level: () => number;
  dispose: () => void;
};

export function createAmbientEngine(opts: { src: string | null; volume: number; fade: number }): AmbientEngine {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  master.connect(analyser).connect(ctx.destination);
  const data = new Uint8Array(analyser.fftSize);

  let element: HTMLAudioElement | null = null;
  const stopSources: (() => void)[] = [];

  if (opts.src) {
    element = new Audio(opts.src);
    element.loop = true;
    element.crossOrigin = 'anonymous';
    ctx.createMediaElementSource(element).connect(master);
  } else {
    // Synth drone: detuned low oscillators through a slowly breathing low-pass
    // filter, plus a whisper of filtered noise for "air".
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.Q.value = 6;
    filter.connect(master);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
    stopSources.push(() => lfo.stop());

    for (const [freq, type, gain, detune] of [
      [55, 'sawtooth', 0.12, -7],
      [82.41, 'sawtooth', 0.08, 6],
      [110, 'sine', 0.1, 0],
      [164.81, 'triangle', 0.04, 3],
    ] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;
      g.gain.value = gain;
      osc.connect(g).connect(filter);
      osc.start();
      stopSources.push(() => osc.stop());
    }

    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const ch = noiseBuffer.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1800;
    band.Q.value = 0.8;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.015;
    noise.connect(band).connect(noiseGain).connect(master);
    noise.start();
    stopSources.push(() => noise.stop());
  }

  const ramp = (to: number) => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(to, now + opts.fade);
  };

  return {
    async start() {
      await ctx.resume();
      if (element) await element.play().catch(() => {});
      ramp(opts.volume);
    },
    stop() {
      ramp(0);
      if (element) {
        const el = element;
        window.setTimeout(() => el.pause(), opts.fade * 1000);
      }
    },
    level() {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      return Math.min(1, Math.sqrt(sum / data.length) * 4);
    },
    dispose() {
      stopSources.forEach((s) => s());
      element?.pause();
      void ctx.close();
    },
  };
}
