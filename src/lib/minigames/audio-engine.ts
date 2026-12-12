/**
 * Hybrid Web Audio API Engine for WenDu PS1 Minigames:
 * - Realistic filtered rain loop + periodic thunder cracks
 * - Calm Save-Room synth arpeggio vs. tense corridor drone
 * - Spatial stereo panning (StereoPannerNode) for enemy groans/footsteps
 * - Distinct weapon SFX (pistol, heavy shotgun + pump, knife slash, laser beep)
 * - Heartbeat pulse on DANGER HP / hiding tension
 * - Neural voice playback (msedge-tts MP3) with SpeechSynthesis fallback
 */
import type { FloorSurfaceMaterial } from "@/types/minigame";

export type SfxKind =
  | "step"
  | "door"
  | "locked"
  | "pickup"
  | "shot"
  | "shotgun"
  | "shell"
  | "knife"
  | "empty"
  | "hit"
  | "hurt"
  | "hide"
  | "static"
  | "ui"
  | "unlock"
  | "alarm"
  | "thunder"
  | "heartbeat"
  | "groan";

export class MinigameAudioEngine {
  private ctx: AudioContext | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private rainSrc: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private voiceAudio: HTMLAudioElement | null = null;
  private saveRoomTimer: number | null = null;
  private saveRoomStep = 0;
  private isSaveRoom = false;

  public bgmVolume = 0.3;
  public sfxVolume = 0.65;
  public voiceVolume = 0.9;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startAtmosphere(withRain: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.droneOsc) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 44;
      filter.type = "lowpass";
      filter.frequency.value = 115;
      gain.gain.value = this.muted ? 0 : this.bgmVolume * 0.14;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.droneOsc = osc;
      this.droneGain = gain;
    }

    if (withRain && !this.rainSrc) {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 2.4;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 950;
      filter.Q.value = 0.6;

      const gain = ctx.createGain();
      gain.gain.value = this.muted ? 0 : this.bgmVolume * 0.22;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      this.rainSrc = src;
      this.rainGain = gain;
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.droneGain) {
      this.droneGain.gain.value = m || this.isSaveRoom ? 0 : this.bgmVolume * 0.14;
    }
    if (this.rainGain) this.rainGain.gain.value = m ? 0 : this.bgmVolume * 0.22;
  }

  /**
   * Crossfades between tense corridor drone and serene Save-Room arpeggio.
   */
  public setSaveRoom(active: boolean): void {
    if (this.isSaveRoom === active) return;
    this.isSaveRoom = active;

    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(
        this.muted || active ? 0 : this.bgmVolume * 0.14,
        this.ctx.currentTime,
        0.25
      );
    }

    if (active) {
      if (this.saveRoomTimer === null && typeof window !== "undefined") {
        // Serene Am9 -> Fmaj7 Save-Room arpeggio
        const notes = [220, 261.63, 329.63, 493.88, 174.61, 220, 261.63, 329.63];
        this.saveRoomStep = 0;
        this.saveRoomTimer = window.setInterval(() => {
          if (this.muted || !this.isSaveRoom) return;
          const ctx = this.ensureContext();
          if (!ctx) return;
          const freq = notes[this.saveRoomStep % notes.length];
          this.saveRoomStep += 1;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(this.bgmVolume * 0.11, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.88);
        }, 620);
      }
    } else if (this.saveRoomTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.saveRoomTimer);
      this.saveRoomTimer = null;
    }
  }

  /**
   * Plays surface-specific footsteps based on room.floorMaterial.
   */
  public playStep(material: FloorSurfaceMaterial = "concrete", running = false, pan = 0): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.sfxVolume * (running ? 0.24 : 0.16);
    const outNode: AudioNode =
      typeof ctx.createStereoPanner === "function" && Math.abs(pan) > 0.05
        ? (() => {
            const p = ctx.createStereoPanner();
            p.pan.value = Math.max(-1, Math.min(1, pan));
            p.connect(ctx.destination);
            return p;
          })()
        : ctx.destination;

    const jitter = 0.94 + Math.random() * 0.12;

    // Short filtered noise transient for surface texture
    const dur = material === "water" ? 0.14 : material === "carpet" ? 0.065 : 0.075;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, material === "water" ? 1.5 : 2.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = material === "carpet" || material === "wood" ? "lowpass" : "bandpass";
    filter.frequency.value =
      material === "tile"
        ? 1750 * jitter
        : material === "metal"
          ? 2100 * jitter
          : material === "water"
            ? 1100 * jitter
            : material === "asphalt"
              ? 920 * jitter
              : material === "carpet"
                ? 300 * jitter
                : material === "wood"
                  ? 460 * jitter
                  : 680 * jitter;
    const nGain = ctx.createGain();
    nGain.gain.value = vol * (material === "carpet" ? 0.55 : 0.95);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(outNode);
    noise.start(now);

    // Body resonance oscillator
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = material === "metal" ? "square" : material === "tile" ? "sine" : "triangle";
    const startFreq =
      material === "wood"
        ? 98 * jitter
        : material === "tile"
          ? 240 * jitter
          : material === "metal"
            ? 320 * jitter
            : 115 * jitter;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(38, startFreq * 0.42), now + 0.06);
    oGain.gain.setValueAtTime(vol * (material === "carpet" ? 0.35 : 0.75), now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(oGain);
    oGain.connect(outNode);
    osc.start(now);
    osc.stop(now + 0.075);

    // Occasional subtle wood creak
    if (material === "wood" && Math.random() < 0.32) {
      const creak = ctx.createOscillator();
      const cGain = ctx.createGain();
      creak.type = "sawtooth";
      creak.frequency.setValueAtTime(190 + Math.random() * 55, now + 0.02);
      creak.frequency.linearRampToValueAtTime(145, now + 0.11);
      cGain.gain.setValueAtTime(vol * 0.16, now + 0.02);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      creak.connect(cGain);
      cGain.connect(outNode);
      creak.start(now + 0.02);
      creak.stop(now + 0.125);
    }
  }

  /**
   * Plays SFX with optional stereo panning (-1 = left, 0 = center, +1 = right)
   */
  public playSfx(kind: SfxKind, pan = 0): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.sfxVolume;
    const outNode: AudioNode =
      typeof ctx.createStereoPanner === "function" && Math.abs(pan) > 0.05
        ? (() => {
            const p = ctx.createStereoPanner();
            p.pan.value = Math.max(-1, Math.min(1, pan));
            p.connect(ctx.destination);
            return p;
          })()
        : ctx.destination;

    if (kind === "shot" || kind === "shotgun" || kind === "static" || kind === "thunder") {
      const duration =
        kind === "thunder" ? 1.45 : kind === "shotgun" ? 0.36 : kind === "shot" ? 0.2 : 0.25;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        const env =
          kind === "thunder"
            ? Math.pow(1 - t, 1.5) * (0.7 + 0.3 * Math.sin(t * 28))
            : Math.pow(1 - t, kind === "shotgun" ? 1.8 : 2.4);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === "static" ? "bandpass" : "lowpass";
      filter.frequency.value =
        kind === "thunder" ? 260 : kind === "shotgun" ? 680 : kind === "shot" ? 950 : 1800;
      const gain = ctx.createGain();
      gain.gain.value = vol * (kind === "shotgun" ? 0.92 : kind === "thunder" ? 0.65 : kind === "shot" ? 0.75 : 0.35);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(outNode);
      src.start(now);

      // Shotgun metallic pump-action "chk-chk" after blast
      if (kind === "shotgun") {
        const pump = ctx.createOscillator();
        const pg = ctx.createGain();
        pump.type = "square";
        pump.frequency.setValueAtTime(320, now + 0.32);
        pump.frequency.setValueAtTime(480, now + 0.42);
        pg.gain.setValueAtTime(0.001, now);
        pg.gain.setValueAtTime(vol * 0.16, now + 0.32);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        pump.connect(pg);
        pg.connect(outNode);
        pump.start(now + 0.31);
        pump.stop(now + 0.52);
      }
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    switch (kind) {
      case "knife":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.1);
        gain.gain.setValueAtTime(vol * 0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      case "heartbeat":
        osc.type = "sine";
        osc.frequency.setValueAtTime(58, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.12);
        gain.gain.setValueAtTime(vol * 0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      case "groan":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(98, now);
        osc.frequency.linearRampToValueAtTime(64, now + 0.45);
        gain.gain.setValueAtTime(vol * 0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      case "shell": {
        // Brass 9mm shell casing bouncing twice on the floor
        osc.type = "sine";
        osc.frequency.setValueAtTime(2450, now);
        osc.frequency.setValueAtTime(2880, now + 0.065);
        gain.gain.setValueAtTime(vol * 0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.002, now + 0.045);
        gain.gain.setValueAtTime(vol * 0.08, now + 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case "step":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(110 + Math.random() * 25, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.06);
        gain.gain.setValueAtTime(vol * 0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.07);
        break;
      case "door":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.linearRampToValueAtTime(78, now + 0.42);
        gain.gain.setValueAtTime(vol * 0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.46);
        break;
      case "locked":
      case "empty":
        osc.type = "square";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(160, now + 0.05);
        gain.gain.setValueAtTime(vol * 0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      case "pickup":
      case "unlock":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(kind === "unlock" ? 660 : 587, now + 0.07);
        gain.gain.setValueAtTime(vol * 0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      case "hit":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.14);
        gain.gain.setValueAtTime(vol * 0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case "hurt":
      case "alarm":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(kind === "alarm" ? 520 : 150, now);
        osc.frequency.linearRampToValueAtTime(kind === "alarm" ? 310 : 55, now + 0.28);
        gain.gain.setValueAtTime(vol * 0.42, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      case "hide":
      case "ui":
      default:
        osc.type = "sine";
        osc.frequency.setValueAtTime(kind === "hide" ? 190 : 520, now);
        gain.gain.setValueAtTime(vol * 0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(outNode);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
    }
  }

  public speakText(text: string, langCode = "zh-CN", audioUrl?: string): void {
    if (this.muted || typeof window === "undefined") return;
    if (audioUrl) {
      try {
        if (this.voiceAudio) this.voiceAudio.pause();
        const audio = new Audio(audioUrl);
        audio.volume = this.voiceVolume;
        this.voiceAudio = audio;
        audio.play().catch(() => this.fallbackSpeech(text, langCode));
        return;
      } catch {
        // fallback below
      }
    }
    this.fallbackSpeech(text, langCode);
  }

  private fallbackSpeech(text: string, langCode: string): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langCode === "zh" ? "zh-CN" : langCode;
      utter.rate = 0.88;
      utter.volume = this.voiceVolume;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  }

  public dispose(): void {
    try {
      if (this.saveRoomTimer !== null && typeof window !== "undefined") {
        window.clearInterval(this.saveRoomTimer);
        this.saveRoomTimer = null;
      }
      this.droneOsc?.stop();
      this.droneOsc?.disconnect();
      this.droneGain?.disconnect();
      this.rainSrc?.stop();
      this.rainSrc?.disconnect();
      this.rainGain?.disconnect();
      this.voiceAudio?.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      this.ctx?.close().catch(() => {});
    } catch {
      // ignore
    }
    this.droneOsc = null;
    this.droneGain = null;
    this.rainSrc = null;
    this.rainGain = null;
    this.ctx = null;
  }
}
