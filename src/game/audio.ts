type Kind = "pistol" | "smg" | "rifle" | "shot" | "sniper" | "rocket" | "energy" | "flame" | "boom" | "hit" | "head" | "melee" | "pick" | "click" | "hurt" | "banner" | "death";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let jetGain: GainNode | null = null;
let jetFilter: BiquadFilterNode | null = null;
let musicT = 0;
let step = 0;
let sfxVol = 0.8;
let musicVol = 0.28;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    sfxBus = ctx.createGain();
    musicBus = ctx.createGain();
    master.gain.value = 1;
    sfxBus.gain.value = sfxVol * sfxVol;
    musicBus.gain.value = musicVol * musicVol;
    sfxBus.connect(master);
    musicBus.connect(master);
    master.connect(ctx.destination);
    const len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    jetGain = ctx.createGain();
    jetGain.gain.value = 0;
    jetFilter = ctx.createBiquadFilter();
    jetFilter.type = "bandpass";
    jetFilter.frequency.value = 280;
    jetFilter.Q.value = 0.7;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    src.connect(jetFilter);
    jetFilter.connect(jetGain);
    jetGain.connect(sfxBus);
    src.start();
  }
  return ctx;
}

export const audio = {
  unlock() {
    const c = ensure();
    if (c && c.state === "suspended") void c.resume();
  },
  resume() {
    if (ctx && ctx.state === "suspended") void ctx.resume();
  },
  setVolumes(sfx: number, music: number) {
    sfxVol = sfx;
    musicVol = music;
    if (!ctx || !sfxBus || !musicBus) return;
    const now = ctx.currentTime;
    sfxBus.gain.setTargetAtTime(sfx * sfx, now, 0.03);
    musicBus.gain.setTargetAtTime(music * music, now, 0.05);
  },
  jet(on: boolean) {
    if (!ctx || !jetGain) return;
    jetGain.gain.setTargetAtTime(on ? 0.12 : 0, ctx.currentTime, 0.05);
  },
  play(kind: Kind) {
    const c = ctx;
    if (!c || !sfxBus || !noiseBuf || c.state !== "running") return;
    const now = c.currentTime;
    const tone = (freq: number, dur: number, type: OscillatorType, gain: number, slide = freq) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), now + dur);
      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g);
      g.connect(sfxBus!);
      o.start(now);
      o.stop(now + dur + 0.02);
    };
    const burst = (dur: number, gain: number, freq: number, q: number) => {
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = q;
      const g = c.createGain();
      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(f);
      f.connect(g);
      g.connect(sfxBus!);
      src.start(now);
      src.stop(now + dur + 0.02);
    };
    const rate = 0.94 + Math.random() * 0.12;
    if (kind === "pistol") {
      burst(0.12, 0.35, 1400, 0.6);
      tone(220 * rate, 0.1, "square", 0.12, 80);
    } else if (kind === "smg") {
      burst(0.05, 0.22, 1800, 0.8);
      tone(320 * rate, 0.05, "square", 0.06, 140);
    } else if (kind === "rifle") {
      burst(0.07, 0.28, 1200, 0.7);
      tone(180 * rate, 0.08, "sawtooth", 0.07, 70);
    } else if (kind === "shot") {
      burst(0.18, 0.45, 600, 0.4);
      tone(110, 0.16, "triangle", 0.12, 50);
    } else if (kind === "sniper") {
      tone(880, 0.12, "square", 0.08, 220);
      burst(0.16, 0.3, 400, 0.5);
    } else if (kind === "rocket") {
      burst(0.25, 0.3, 300, 0.4);
      tone(160, 0.22, "sawtooth", 0.08, 60);
    } else if (kind === "energy") {
      tone(640 * rate, 0.09, "square", 0.07, 240);
    } else if (kind === "flame") {
      burst(0.08, 0.12, 500, 0.3);
    } else if (kind === "boom") {
      burst(0.45, 0.6, 180, 0.35);
      tone(90, 0.4, "sine", 0.2, 40);
      if (musicBus) musicBus.gain.setTargetAtTime(musicVol * musicVol * 0.4, now, 0.01);
    } else if (kind === "hit") {
      tone(420 * rate, 0.05, "square", 0.05, 180);
    } else if (kind === "head") {
      tone(760, 0.08, "square", 0.08, 300);
      tone(520, 0.1, "triangle", 0.05, 200);
    } else if (kind === "melee") {
      burst(0.12, 0.35, 250, 0.5);
    } else if (kind === "pick") {
      tone(660, 0.07, "triangle", 0.08, 880);
      tone(880, 0.1, "sine", 0.06, 1100);
    } else if (kind === "click") {
      tone(540, 0.04, "square", 0.04, 300);
    } else if (kind === "hurt") {
      tone(140, 0.14, "sawtooth", 0.08, 70);
    } else if (kind === "banner") {
      tone(523, 0.08, "triangle", 0.07, 523);
      tone(659, 0.12, "triangle", 0.06, 659);
    } else if (kind === "death") {
      tone(200, 0.25, "sawtooth", 0.1, 60);
      burst(0.3, 0.3, 220, 0.4);
    }
  },
  tick(dt: number) {
    if (!ctx || !musicBus || ctx.state !== "running" || musicVol <= 0.01) return;
    musicT -= dt;
    if (musicT > 0) return;
    musicT = 0.48;
    const scale = [110, 130.81, 146.83, 174.61, 196];
    const seq = [0, 2, 3, 2, 0, 3, 4, 2];
    const freq = scale[seq[step % seq.length]!]!;
    step++;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq / 2;
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    o.connect(g);
    g.connect(musicBus);
    o.start(now);
    o.stop(now + 0.42);
    if (musicBus.gain.value < musicVol * musicVol * 0.95) {
      musicBus.gain.setTargetAtTime(musicVol * musicVol, now, 0.2);
    }
  },
};
