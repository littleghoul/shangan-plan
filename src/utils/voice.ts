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
  private ctx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private fallbackAudio: HTMLAudioElement | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private pendingDecode = new Map<string, Promise<AudioBuffer | null>>();
  private currentPriority = 0;
  private playToken = 0;
  private lastPlayedAt: Record<string, number> = {};
  private unlockBound = false;

  constructor() {
    this.bindGestureUnlock();
  }

  private bindGestureUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const unlock = () => {
      const ctx = this.ensureCtx();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private isPlaying(): boolean {
    if (this.activeSource) return true;
    if (this.fallbackAudio && !this.fallbackAudio.paused && !this.fallbackAudio.ended) return true;
    return false;
  }

  stop() {
    this.playToken += 1;
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // ignore stop errors
      }
      this.activeSource = null;
    }
    if (this.fallbackAudio) {
      try {
        this.fallbackAudio.pause();
        this.fallbackAudio.currentTime = 0;
      } catch {
        // ignore audio reset errors
      }
      this.fallbackAudio = null;
    }
    this.currentPriority = 0;
  }

  private async loadBuffer(url: string, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const inflight = this.pendingDecode.get(url);
    if (inflight) return inflight;

    const task = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr.slice(0)))
      .then((decoded) => {
        this.bufferCache.set(url, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.pendingDecode.delete(url);
      });

    this.pendingDecode.set(url, task);
    return task;
  }

  private playUrl(url: string, opts: PlayOptions = {}) {
    if (!this.enabled || typeof window === 'undefined') return;

    const priority = PRIORITY_RANK[opts.priority || 'normal'];
    const now = Date.now();

    if (opts.cooldownKey && opts.cooldownMs) {
      const prev = this.lastPlayedAt[opts.cooldownKey] || 0;
      if (now - prev < opts.cooldownMs) return;
    }

    // Do not interrupt a higher-priority voice that is actively playing
    if (this.isPlaying() && priority < this.currentPriority) {
      return;
    }

    this.stop();
    const token = this.playToken;

    if (opts.cooldownKey) {
      this.lastPlayedAt[opts.cooldownKey] = now;
    }

    const ctx = this.ensureCtx();
    if (ctx) {
      this.currentPriority = priority;
      void this.loadBuffer(url, ctx).then((buffer) => {
        if (!buffer || !this.enabled || token !== this.playToken) {
          if (token === this.playToken) this.currentPriority = 0;
          return;
        }
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        try {
          const src = ctx.createBufferSource();
          const gain = ctx.createGain();
          src.buffer = buffer;
          gain.gain.value = opts.volume ?? 0.95;
          src.connect(gain);
          gain.connect(ctx.destination);
          this.activeSource = src;
          src.onended = () => {
            if (this.activeSource === src) {
              this.activeSource = null;
              this.currentPriority = 0;
            }
          };
          src.start(0);
        } catch {
          this.activeSource = null;
          this.currentPriority = 0;
        }
      });
      return;
    }

    // Fallback to HTMLAudioElement if Web Audio API is unavailable
    if (typeof Audio === 'undefined') return;
    try {
      const el = new Audio(url);
      el.volume = opts.volume ?? 0.95;
      this.fallbackAudio = el;
      this.currentPriority = priority;
      el.addEventListener('ended', () => {
        if (this.fallbackAudio === el) {
          this.fallbackAudio = null;
          this.currentPriority = 0;
        }
      });
      el.addEventListener('error', () => {
        if (this.fallbackAudio === el) {
          this.fallbackAudio = null;
          this.currentPriority = 0;
        }
      });
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (this.fallbackAudio === el) {
            this.fallbackAudio = null;
            this.currentPriority = 0;
          }
        });
      }
    } catch {
      this.fallbackAudio = null;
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
