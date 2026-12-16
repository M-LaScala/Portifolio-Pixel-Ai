import { Injectable, signal } from '@angular/core';
import { Season } from '../atmosphere/atmosphere.model';
import { localStore } from '../platform/storage';

export type Sfx =
  | 'hover'
  | 'click'
  | 'achievement'
  | 'jump'
  | 'step'
  | 'step-snow'
  | 'step-wood'
  | 'dig'
  | 'creak'
  | 'voice-guard'
  | 'voice-vendor'
  | 'voice-dev'
  | 'splash'
  | 'chest'
  | 'door'
  | 'meow'
  | 'thunder'
  | 'send'
  | 'star'
  | 'type'
  | 'boot'
  | 'cast'
  | 'nibble'
  | 'bite'
  | 'reel'
  | 'snap'
  | 'catch';

export interface Ambience {
  rain: number;
  wind: number;
  storm: boolean;
  birds: boolean;
  crickets: boolean;
  fire: number;
  /** Closeness (0..1) to running water (the fountain, the river), the coffee stall and the cat. */
  water: number;
  cafe: number;
  cat: number;
  season: Season;
  night: boolean;
}

/** Volume of each channel, 0–1. `master` scales the other three. */
export interface Volumes {
  master: number;
  music: number;
  sfx: number;
  ambience: number;
}
export type VolumeChannel = keyof Volumes;

const STORAGE_KEY = 'sound';
const VOLUME_KEY = 'volume';
const DEFAULT_VOLUMES: Volumes = { master: 1, music: 1, sfx: 1, ambience: 1 };
/** Mix levels at full volume (the volume sliders scale these). */
const LEVEL: Volumes = { master: 0.9, music: 0.5, sfx: 0.8, ambience: 1 };
const SCALES: Record<Season, number[]> = {
  spring: [0, 2, 4, 7, 9, 12, 14, 16],
  summer: [0, 2, 4, 7, 9, 12, 14, 19],
  autumn: [0, 3, 5, 7, 10, 12, 15, 17],
  winter: [0, 3, 5, 7, 10, 12, 14, 15]
};
const ROOT_BY_SEASON: Record<Season, number> = { spring: 60, summer: 62, autumn: 57, winter: 52 };

const midiToHz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * 100% procedural sound: every effect, the ambience (rain, wind, birds, crickets, campfire) and the
 * soft music box are synthesized with the Web Audio API — no audio files to download.
 * Sound is opt-in (off by default) and the choice is remembered.
 */
@Injectable({ providedIn: 'root' })
export class AudioService {
  readonly enabled = signal(localStore.get(STORAGE_KEY) === 'on');
  readonly volumes = signal<Volumes>(AudioService.storedVolumes());

  private ctx?: AudioContext;
  private master?: GainNode;
  private sfxBus?: GainNode;
  private musicBus?: GainNode;
  private ambienceBus?: GainNode;
  private rainGain?: GainNode;
  private windGain?: GainNode;
  private windFilter?: BiquadFilterNode;
  private rumbleGain?: GainNode;
  private waterGain?: GainNode;
  private noise?: AudioBuffer;
  private ambience: Ambience = {
    rain: 0,
    wind: 0,
    storm: false,
    birds: false,
    crickets: false,
    fire: 0,
    water: 0,
    cafe: 0,
    cat: 0,
    season: 'spring',
    night: false
  };
  private timers: number[] = [];
  private lastNote = 0;
  private lastHover = 0;

  constructor() {
    if (this.enabled()) {
      // Browsers only allow audio after a user gesture: start on the first interaction.
      const start = () => {
        window.removeEventListener('pointerdown', start);
        window.removeEventListener('keydown', start);
        if (this.enabled()) this.start();
      };
      window.addEventListener('pointerdown', start, { once: true });
      window.addEventListener('keydown', start, { once: true });
    }
  }

  toggle(): void {
    const next = !this.enabled();
    this.enabled.set(next);
    localStore.set(STORAGE_KEY, next ? 'on' : 'off');
    if (next) {
      this.start();
      this.play('click');
    } else {
      this.stop();
    }
  }

  setVolume(channel: VolumeChannel, value: number): void {
    const next = { ...this.volumes(), [channel]: Math.min(1, Math.max(0, value)) };
    this.volumes.set(next);
    localStore.setJson(VOLUME_KEY, next);
    this.applyVolumes();
  }

  private static storedVolumes(): Volumes {
    const saved = localStore.getJson<Partial<Volumes>>(VOLUME_KEY, {});
    const clean = (v: unknown, fallback: number) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : fallback);
    return {
      master: clean(saved.master, DEFAULT_VOLUMES.master),
      music: clean(saved.music, DEFAULT_VOLUMES.music),
      sfx: clean(saved.sfx, DEFAULT_VOLUMES.sfx),
      ambience: clean(saved.ambience, DEFAULT_VOLUMES.ambience)
    };
  }

  /** Eases every bus to its volume (the master stays silent while the sound is off). */
  private applyVolumes(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.sfxBus || !this.musicBus || !this.ambienceBus) return;
    const v = this.volumes();
    const t = ctx.currentTime;
    // Sliders feel linear when the gain follows a curve.
    const curve = (x: number) => x * x;
    this.master.gain.setTargetAtTime(this.enabled() ? LEVEL.master * curve(v.master) : 0, t, 0.1);
    this.musicBus.gain.setTargetAtTime(LEVEL.music * curve(v.music), t, 0.1);
    this.sfxBus.gain.setTargetAtTime(LEVEL.sfx * curve(v.sfx), t, 0.1);
    this.ambienceBus.gain.setTargetAtTime(LEVEL.ambience * curve(v.ambience), t, 0.1);
  }

  setAmbience(next: Ambience): void {
    this.ambience = next;
    if (!this.ctx || !this.rainGain || !this.windGain || !this.rumbleGain || !this.windFilter) return;
    const t = this.ctx.currentTime;
    this.rainGain.gain.setTargetAtTime(next.rain * 0.22, t, 0.6);
    this.rumbleGain.gain.setTargetAtTime(next.storm ? 0.12 : 0, t, 1);
    this.windGain.gain.setTargetAtTime(0.02 + next.wind * 0.12, t, 0.8);
    this.waterGain?.gain.setTargetAtTime(next.water * 0.07, t, 0.5);
  }

  play(sfx: Sfx): void {
    const ctx = this.ctx;
    if (!ctx || !this.enabled() || ctx.state !== 'running' || !this.sfxBus) return;
    const t = ctx.currentTime;
    switch (sfx) {
      case 'hover': {
        if (t - this.lastHover < 0.05) return;
        this.lastHover = t;
        this.tone(1320, t, 0.035, 'square', 0.025);
        break;
      }
      case 'click':
        this.tone(660, t, 0.05, 'square', 0.05);
        this.tone(990, t + 0.045, 0.06, 'square', 0.04);
        break;
      case 'type':
        this.tone(520 + Math.random() * 160, t, 0.025, 'square', 0.018);
        break;
      case 'achievement':
        [0, 4, 7, 12, 16].forEach((step, i) => this.tone(midiToHz(72 + step), t + i * 0.075, 0.16, 'square', 0.05));
        this.tone(midiToHz(84), t + 0.4, 0.5, 'triangle', 0.06);
        break;
      case 'chest':
        [0, 7, 12, 16, 19, 24].forEach((step, i) => this.tone(midiToHz(67 + step), t + i * 0.06, 0.22, 'triangle', 0.07));
        break;
      case 'door':
        // A wooden thunk and a short creak
        this.noiseBurst(t, 0.06, 420, 0.05);
        this.sweep(210, 150, t + 0.03, 0.16, 'triangle', 0.03);
        break;
      case 'jump':
        this.sweep(300, 720, t, 0.14, 'square', 0.04);
        break;
      case 'step':
        // Soft grass
        this.noiseBurst(t, 0.04, 900, 0.03);
        break;
      case 'step-snow':
        // A crunch: bright noise with a slower attack
        this.noiseBurst(t, 0.09, 3200, 0.035, 0.02);
        this.noiseBurst(t + 0.02, 0.05, 1200, 0.02);
        break;
      case 'step-wood':
        // A hollow knock on the bridge planks
        this.tone(170 + Math.random() * 30, t, 0.07, 'triangle', 0.06);
        this.noiseBurst(t, 0.03, 600, 0.03);
        break;
      case 'dig':
        // The shovel bites into the dirt, and the clod lands
        this.noiseBurst(t, 0.12, 700, 0.07, 0.01);
        this.sweep(140, 90, t, 0.1, 'triangle', 0.05);
        this.noiseBurst(t + 0.16, 0.06, 400, 0.04);
        break;
      case 'creak':
        // The bench takes the weight
        this.sweep(260, 190, t, 0.22, 'sawtooth', 0.012);
        this.noiseBurst(t, 0.05, 500, 0.03);
        break;
      case 'voice-guard':
      case 'voice-vendor':
      case 'voice-dev':
        this.voice(sfx, t);
        break;
      case 'splash':
        this.noiseBurst(t, 0.35, 1800, 0.12);
        this.sweep(900, 200, t, 0.25, 'sine', 0.05);
        break;
      case 'cast':
        this.noiseBurst(t, 0.2, 2600, 0.05, 0.02, this.sfxBus, 'bandpass');
        this.sweep(420, 1300, t, 0.16, 'sine', 0.02);
        break;
      case 'nibble':
        this.tone(880, t, 0.035, 'sine', 0.02);
        break;
      case 'bite':
        this.tone(1046, t, 0.07, 'square', 0.045);
        this.tone(1568, t + 0.07, 0.12, 'square', 0.045);
        break;
      case 'reel':
        this.tone(1700 + Math.random() * 300, t, 0.012, 'square', 0.012);
        break;
      case 'snap':
        this.noiseBurst(t, 0.09, 3200, 0.1);
        this.sweep(1200, 260, t, 0.14, 'sawtooth', 0.03);
        break;
      case 'catch':
        this.noiseBurst(t, 0.25, 1600, 0.08);
        [0, 4, 7, 12].forEach((step, i) => this.tone(midiToHz(72 + step), t + 0.12 + i * 0.07, 0.18, 'triangle', 0.06));
        break;
      case 'meow':
        this.sweep(720, 1050, t, 0.12, 'sawtooth', 0.025);
        this.sweep(1050, 560, t + 0.12, 0.28, 'sawtooth', 0.025);
        break;
      case 'thunder':
        // Part of the weather: follows the ambience volume.
        this.noiseBurst(t, 2.6, 160, 0.45, 0.02, this.ambienceBus);
        break;
      case 'send':
        [0, 5, 9, 12].forEach((step, i) => this.tone(midiToHz(64 + step), t + i * 0.07, 0.14, 'triangle', 0.06));
        this.noiseBurst(t + 0.05, 0.4, 2600, 0.04);
        break;
      case 'star':
        [24, 19, 16, 12].forEach((step, i) => this.tone(midiToHz(72 + step), t + i * 0.05, 0.3, 'sine', 0.05));
        break;
      case 'boot':
        [0, 7, 12].forEach((step, i) => this.tone(midiToHz(60 + step), t + i * 0.1, 0.25, 'square', 0.04));
        break;
    }
  }

  private start(): void {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.build(this.ctx);
    }
    void this.ctx.resume();
    this.applyVolumes();
    this.setAmbience(this.ambience);
    this.schedule();
  }

  private stop(): void {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      const ctx = this.ctx;
      setTimeout(() => !this.enabled() && ctx.suspend(), 600);
    }
  }

  private build(ctx: AudioContext): void {
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    this.sfxBus = this.gain(ctx, 0.8, this.master);
    this.musicBus = this.gain(ctx, 0.5, this.master);
    // Rain, wind, thunder rumble, birds, crickets and the campfire's crackle.
    this.ambienceBus = this.gain(ctx, 1, this.master);

    // One shared buffer of white noise feeds rain, wind and every noise-based effect.
    const length = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1400;
    rainFilter.Q.value = 0.6;
    this.rainGain = this.gain(ctx, 0, this.ambienceBus);
    this.loopNoise(ctx).connect(rainFilter).connect(this.rainGain);

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.value = 420;
    this.windGain = this.gain(ctx, 0, this.ambienceBus);
    this.loopNoise(ctx).connect(this.windFilter).connect(this.windGain);
    const lfo = ctx.createOscillator();
    const lfoDepth = this.gain(ctx, 260, this.windFilter.frequency);
    lfo.frequency.value = 0.13;
    lfo.connect(lfoDepth);
    lfo.start();

    // Running water (fountain, river): a bright hiss that babbles.
    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 2400;
    waterFilter.Q.value = 1.1;
    this.waterGain = this.gain(ctx, 0, this.ambienceBus);
    const babble = this.gain(ctx, 1, this.waterGain);
    this.loopNoise(ctx).connect(waterFilter).connect(babble);
    const babbleLfo = ctx.createOscillator();
    babbleLfo.frequency.value = 3.1;
    babbleLfo.connect(this.gain(ctx, 0.35, babble.gain));
    babbleLfo.start();
    const waterSweep = ctx.createOscillator();
    waterSweep.frequency.value = 0.4;
    waterSweep.connect(this.gain(ctx, 500, waterFilter.frequency));
    waterSweep.start();

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 110;
    this.rumbleGain = this.gain(ctx, 0, this.ambienceBus);
    this.loopNoise(ctx).connect(rumbleFilter).connect(this.rumbleGain);
  }

  /** Recurring timers for music notes and ambient critters. */
  private schedule(): void {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];

    const music = () => {
      this.musicStep();
      const a = this.ambience;
      const beat = a.storm ? 680 : a.night || a.season === 'winter' ? 520 : 400;
      this.timers[0] = window.setTimeout(music, beat);
    };
    const critters = () => {
      this.critterStep();
      this.timers[1] = window.setTimeout(critters, 260 + Math.random() * 520);
    };
    music();
    critters();
  }

  private musicStep(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || ctx.state !== 'running') return;
    // Rests keep the melody airy (more of them in a storm)
    if (Math.random() < (this.ambience.storm ? 0.55 : 0.35)) return;
    const scale = SCALES[this.ambience.season];
    this.lastNote = Math.max(0, Math.min(scale.length - 1, this.lastNote + Math.round((Math.random() - 0.5) * 4)));
    const root = ROOT_BY_SEASON[this.ambience.season] - (this.ambience.night || this.ambience.storm ? 12 : 0);
    const t = ctx.currentTime;
    this.tone(midiToHz(root + scale[this.lastNote]), t, 0.9, 'triangle', 0.035, this.musicBus);
    if (Math.random() < 0.18) this.tone(midiToHz(root - 12 + scale[0]), t, 1.6, 'sine', 0.04, this.musicBus);
  }

  private critterStep(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const a = this.ambience;
    if (a.birds && a.rain < 0.2 && Math.random() < 0.18) {
      const base = 2200 + Math.random() * 1400;
      for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) {
        this.sweep(base, base * 1.35, t + i * 0.09, 0.06, 'sine', 0.018, this.ambienceBus);
      }
    }
    if (a.crickets && Math.random() < 0.5) {
      for (let i = 0; i < 3; i++) this.tone(4600, t + i * 0.05, 0.025, 'sine', 0.008, this.ambienceBus);
    }
    if (a.fire > 0.05 && Math.random() < 0.6) {
      this.noiseBurst(t, 0.02 + Math.random() * 0.03, 2500 + Math.random() * 2500, 0.05 * a.fire, 0.005, this.ambienceBus);
    }
    // The coffee machine hisses and a cup clinks now and then
    if (a.cafe > 0.2 && Math.random() < 0.035) {
      this.noiseBurst(t, 0.9, 7000, 0.03 * a.cafe, 0.15, this.ambienceBus, 'highpass');
    } else if (a.cafe > 0.2 && Math.random() < 0.03) {
      this.tone(2600, t, 0.08, 'triangle', 0.02 * a.cafe, this.ambienceBus);
      this.tone(3400, t + 0.06, 0.06, 'triangle', 0.012 * a.cafe, this.ambienceBus);
    }
    // Michael Jackson purrs when you stand by him
    if (a.cat > 0.3 && Math.random() < 0.04) {
      for (let i = 0; i < 5; i++) this.noiseBurst(t + i * 0.09, 0.07, 140, 0.05 * a.cat, 0.02, this.ambienceBus);
    }
    // The seasons: wind chimes in winter, cicadas on summer days, twigs snapping in autumn
    if (a.season === 'winter' && !a.storm && Math.random() < 0.025) {
      const notes = [0, 2, 4, 7, 9, 12];
      for (let i = 0; i < 3; i++) {
        this.tone(midiToHz(84 + notes[Math.floor(Math.random() * notes.length)]), t + i * (0.12 + Math.random() * 0.2), 1.4, 'sine', 0.012, this.ambienceBus);
      }
    }
    if (a.season === 'summer' && a.birds && Math.random() < 0.06) {
      for (let i = 0; i < 10; i++) this.tone(5200 + Math.random() * 200, t + i * 0.035, 0.03, 'sawtooth', 0.004, this.ambienceBus);
    }
    if (a.season === 'autumn' && a.wind > 0.3 && Math.random() < 0.02) {
      this.noiseBurst(t, 0.03, 3500, 0.04, 0.002, this.ambienceBus);
      this.tone(190, t, 0.04, 'triangle', 0.02, this.ambienceBus);
    }
  }

  /** A villager's "voice": a few quick syllable blips in their own register (no words). */
  private voice(sfx: 'voice-guard' | 'voice-vendor' | 'voice-dev', t: number): void {
    const voice = { 'voice-guard': { base: 150, type: 'square' as OscillatorType }, 'voice-vendor': { base: 260, type: 'triangle' as OscillatorType }, 'voice-dev': { base: 210, type: 'square' as OscillatorType } }[sfx];
    const syllables = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < syllables; i++) {
      this.tone(voice.base * (1 + (Math.random() - 0.5) * 0.25), t + i * 0.075, 0.06, voice.type, 0.025);
    }
  }

  private gain(ctx: AudioContext, value: number, destination: AudioNode | AudioParam): GainNode {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(destination as AudioNode);
    return node;
  }

  private loopNoise(ctx: AudioContext): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.noise!;
    src.loop = true;
    src.loopStart = Math.random();
    src.start(0, Math.random() * 1.5);
    return src;
  }

  private tone(freq: number, at: number, duration: number, type: OscillatorType, volume: number, bus = this.sfxBus): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(volume, at + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(env).connect(bus!);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  private sweep(from: number, to: number, at: number, duration: number, type: OscillatorType, volume: number, bus = this.sfxBus): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + duration);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(volume, at + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(env).connect(bus!);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  private noiseBurst(
    at: number,
    duration: number,
    cutoff: number,
    volume: number,
    attack = 0.005,
    bus = this.sfxBus,
    type: BiquadFilterType = 'lowpass'
  ): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise!;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = cutoff;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(volume, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    src.connect(filter).connect(env).connect(bus!);
    src.start(at, Math.random() * 1.5);
    src.stop(at + duration + 0.05);
  }
}
