import { Rarity } from '../types';

class TacticalAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public voiceEnabled = true;

  speak(text: string) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 1.12;
      utter.pitch = 0.96;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on unsupported mobile webviews
    }
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(720, 0.055, 'triangle', 0.055);
    this.tone(1440, 0.032, 'sine', 0.025, 0.008);
  }

  playClose() {
    this.tone(620, 0.045, 'triangle', 0.045);
    this.tone(370, 0.06, 'sine', 0.04, 0.028);
  }

  playTab() {
    this.tone(420, 0.05, 'triangle', 0.045);
    this.tone(760, 0.07, 'sine', 0.05, 0.03);
  }

  playHit() {
    // Crisp suppressed hitmarker + confirm chime
    this.tone(180, 0.06, 'sawtooth', 0.07);
    this.tone(880, 0.08, 'triangle', 0.07, 0.04);
    this.tone(1320, 0.14, 'sine', 0.06, 0.09);
  }

  playMiss() {
    this.tone(190, 0.14, 'sawtooth', 0.09);
    this.tone(130, 0.22, 'sawtooth', 0.09, 0.1);
  }

  playSkill() {
    this.tone(440, 0.08, 'sine', 0.06);
    this.tone(660, 0.09, 'triangle', 0.06, 0.06);
    this.tone(1100, 0.18, 'sine', 0.07, 0.12);
  }

  playLoot(rarity: Rarity) {
    if (rarity === 'red') {
      this.tone(523, 0.12, 'triangle', 0.09, 0);
      this.tone(659, 0.12, 'triangle', 0.09, 0.09);
      this.tone(784, 0.14, 'triangle', 0.1, 0.18);
      this.tone(1046, 0.32, 'sine', 0.11, 0.27);
    } else if (rarity === 'gold') {
      this.tone(587, 0.1, 'triangle', 0.08, 0);
      this.tone(880, 0.18, 'sine', 0.09, 0.09);
    } else {
      this.tone(680, 0.07, 'sine', 0.05, 0);
      this.tone(920, 0.09, 'sine', 0.04, 0.05);
    }
  }

  playExtract() {
    [440, 554, 659, 880].forEach((f, i) => {
      this.tone(f, 0.2, 'triangle', 0.08, i * 0.09);
    });
  }

  playDenied() {
    this.tone(240, 0.09, 'square', 0.06, 0);
    this.tone(180, 0.16, 'square', 0.06, 0.1);
  }
}

export const sfx = new TacticalAudio();
