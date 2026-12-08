import {
  HQ_VOICE_FILES,
  HqVoiceCue,
  OperatorVoiceCue,
  resolveOperatorVoiceUrl
} from '../data/voiceManifest';

export type VoicePriority = 'low' | 'normal' | 'high' | 'critical';

const PRIORITY_RANK: Record<VoicePriority, number> = {
  low: 1,
  normal: 2,
  high: 3,
  critical: 4
};

interface PlayOptions {
  priority?: VoicePriority;
  cooldownKey?: string;
  cooldownMs?: number;
  volume?: number;
}

class TacticalVoiceManager {
  public enabled = true;
  private audio: HTMLAudioElement | null = null;
  private currentPriority = 0;
  private lastPlayedAt: Record<string, number> = {};

  stop() {
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch {
        // ignore audio reset errors
      }
      this.audio = null;
    }
    this.currentPriority = 0;
  }

  private playUrl(url: string, opts: PlayOptions = {}) {
    if (!this.enabled || typeof window === 'undefined' || typeof Audio === 'undefined') return;

    const priority = PRIORITY_RANK[opts.priority || 'normal'];
    const now = Date.now();

    if (opts.cooldownKey && opts.cooldownMs) {
      const prev = this.lastPlayedAt[opts.cooldownKey] || 0;
      if (now - prev < opts.cooldownMs) return;
    }

    // Do not interrupt a higher-priority voice that is actively playing
    if (this.audio && !this.audio.paused && !this.audio.ended && priority < this.currentPriority) {
      return;
    }

    this.stop();

    if (opts.cooldownKey) {
      this.lastPlayedAt[opts.cooldownKey] = now;
    }

    try {
      const el = new Audio(url);
      el.volume = opts.volume ?? 0.92;
      this.audio = el;
      this.currentPriority = priority;
      el.addEventListener('ended', () => {
        if (this.audio === el) {
          this.audio = null;
          this.currentPriority = 0;
        }
      });
      el.addEventListener('error', () => {
        if (this.audio === el) {
          this.audio = null;
          this.currentPriority = 0;
        }
      });
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (this.audio === el) {
            this.audio = null;
            this.currentPriority = 0;
          }
        });
      }
    } catch {
      this.audio = null;
      this.currentPriority = 0;
    }
  }

  playHq(cue: HqVoiceCue, opts: PlayOptions = {}) {
    const url = HQ_VOICE_FILES[cue];
    if (!url) return;
    this.playUrl(url, opts);
  }

  playOperator(
    operatorId: string,
    cue: OperatorVoiceCue,
    equippedSkinId?: string | null,
    opts: PlayOptions = {}
  ) {
    const url = resolveOperatorVoiceUrl(operatorId, cue, equippedSkinId);
    if (!url) return;
    this.playUrl(url, opts);
  }
}

export const voice = new TacticalVoiceManager();
