import { TROPE_BY_ID } from '../data/tropes';
import { NusachTradition, ParsedWord, TropeNote, VocalRegister } from '../types/torah';

export interface NusachOption {
  id: NusachTradition;
  label: string;
  shortLabel: string;
  hebrewLabel: string;
  description: string;
}

export const NUSACH_OPTIONS: NusachOption[] = [
  {
    id: 'ashkenaz',
    label: 'Ashkenaz / Chabad',
    shortLabel: 'Ashkenaz',
    hebrewLabel: 'אשכנז / חב״ד',
    description: 'Traditional Eastern European & Chabad Shabbat Torah cantillation',
  },
  {
    id: 'sephardi',
    label: 'Sephardi (Yerushalmi)',
    shortLabel: 'Sephardi',
    hebrewLabel: 'ספרדי ירושלמי',
    description: 'Edot HaMizrach / Jerusalem modal cantillation cadence',
  },
  {
    id: 'yemenite',
    label: 'Yemenite (Teimani)',
    shortLabel: 'Yemenite',
    hebrewLabel: 'תימני',
    description: 'Ancient Teimani tetrachordal recitative chant',
  },
  {
    id: 'high_holiday',
    label: 'High Holidays (Yamim Nora’im)',
    shortLabel: 'High Holiday',
    hebrewLabel: 'ימים נוראים',
    description: 'Solemn Rosh Hashanah & Yom Kippur Torah cantillation motifs',
  },
];

const REGISTER_BASE_HZ: Record<VocalRegister, number> = {
  bass: 220.0, // A3
  baritone: 293.66, // D4 (Classic Torah leining tonic)
  tenor: 349.23, // F4
};

function semitoneToHz(baseHz: number, semitone: number): number {
  return baseHz * Math.pow(2, semitone / 12);
}

const DEFAULT_FALLBACK_MELODY: TropeNote[] = [
  { semitone: 3, beats: 0.45 },
  { semitone: 3, beats: 0.35 },
];

/**
 * Transforms an Ashkenaz base motif into authentic regional modal contours
 * for Sephardi (Yerushalmi), Yemenite (Teimani), and High Holiday traditions.
 */
function adaptMelodyForNusach(
  tropeId: string,
  baseNotes: TropeNote[],
  nusach: NusachTradition
): TropeNote[] {
  if (nusach === 'ashkenaz') return baseNotes;

  if (nusach === 'sephardi') {
    // Key signature cadences in Yerushalmi / Edot HaMizrach tradition
    if (tropeId === 'sof_pasuk') {
      return [
        { semitone: 2, beats: 0.55 },
        { semitone: 1, beats: 0.45 },
        { semitone: 0, beats: 1.15 },
      ];
    }
    if (tropeId === 'etnachta') {
      return [
        { semitone: 4, beats: 0.5 },
        { semitone: 2, beats: 0.5 },
        { semitone: 1, beats: 0.45 },
        { semitone: 2, beats: 0.9 },
      ];
    }
    if (tropeId === 'tipcha') {
      return [
        { semitone: 5, beats: 0.45 },
        { semitone: 4, beats: 0.45 },
        { semitone: 2, beats: 0.7 },
      ];
    }
    // Hijaz / Bayat inflection: lower 3rd/6th subtly and smooth step ornaments
    return baseNotes.map((n, i) => ({
      semitone:
        n.semitone === 3
          ? 2
          : n.semitone === 5
            ? 4
            : n.semitone === 8
              ? 7
              : n.semitone + (i % 2 === 0 ? 0 : -1),
      beats: n.beats * 0.96,
    }));
  }

  if (nusach === 'yemenite') {
    // Teimani chant stays tightly anchored on a 4-tone recitative core (0, 2, 3, 5)
    if (tropeId === 'sof_pasuk') {
      return [
        { semitone: 3, beats: 0.4 },
        { semitone: 2, beats: 0.4 },
        { semitone: 0, beats: 1.1 },
      ];
    }
    if (tropeId === 'etnachta') {
      return [
        { semitone: 5, beats: 0.45 },
        { semitone: 3, beats: 0.45 },
        { semitone: 2, beats: 0.85 },
      ];
    }
    return baseNotes.map((n) => {
      const clamped = Math.max(-2, Math.min(5, Math.round(n.semitone * 0.65)));
      return { semitone: clamped, beats: n.beats * 0.9 };
    });
  }

  // high_holiday (Yamim Nora'im): stately, elevated minor/dorian cadences with slower solemn phrasing
  if (tropeId === 'sof_pasuk') {
    return [
      { semitone: 5, beats: 0.65 },
      { semitone: 3, beats: 0.55 },
      { semitone: 2, beats: 0.5 },
      { semitone: 0, beats: 1.35 },
    ];
  }
  if (tropeId === 'etnachta') {
    return [
      { semitone: 7, beats: 0.6 },
      { semitone: 5, beats: 0.55 },
      { semitone: 3, beats: 0.55 },
      { semitone: 5, beats: 0.95 },
    ];
  }
  if (tropeId === 'katon' || tropeId === 'revii') {
    return [
      { semitone: 8, beats: 0.6 },
      { semitone: 7, beats: 0.5 },
      { semitone: 5, beats: 0.7 },
    ];
  }
  return baseNotes.map((n) => ({
    semitone: n.semitone + (n.semitone >= 5 ? 2 : 0),
    beats: n.beats * 1.16,
  }));
}

class TropeAudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: Array<{ stop: () => void }> = [];
  private activeTimers: number[] = [];
  private isPlayingState = false;
  private sessionToken = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public stop(): void {
    this.sessionToken += 1;
    this.isPlayingState = false;
    for (const timer of this.activeTimers) {
      window.clearTimeout(timer);
    }
    this.activeTimers = [];
    for (const node of this.activeNodes) {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    }
    this.activeNodes = [];
  }

  public isPlaying(): boolean {
    return this.isPlayingState;
  }

  private scheduleNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    durationSec: number,
    gainPeak = 0.22,
    nusach: NusachTradition = 'ashkenaz'
  ): void {
    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      nusach === 'yemenite' ? 1650 : nusach === 'high_holiday' ? 1280 : 1450,
      startTime
    );
    filter.Q.setValueAtTime(nusach === 'sephardi' ? 1.5 : 1.2, startTime);

    // Warm vocal-like blend: fundamental sine + soft filtered triangle overtone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(nusach === 'sephardi' ? 0.36 : 0.32, startTime);

    // Subtle vocal vibrato on held notes
    if (durationSec >= 0.32) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(nusach === 'sephardi' ? 5.8 : 5.1, startTime);
      lfoGain.gain.setValueAtTime(
        freq * (nusach === 'high_holiday' ? 0.011 : 0.008),
        startTime
      );
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfoGain.connect(osc2.frequency);
      lfo.start(startTime);
      lfo.stop(startTime + durationSec + 0.04);
      this.activeNodes.push(lfo);
    }

    const attack = Math.min(0.055, durationSec * 0.25);
    const release = Math.min(0.08, durationSec * 0.3);

    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.linearRampToValueAtTime(gainPeak, startTime + attack);
    masterGain.gain.setValueAtTime(
      gainPeak * 0.88,
      Math.max(startTime + attack, startTime + durationSec - release)
    );
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + durationSec + 0.03);
    osc2.stop(startTime + durationSec + 0.03);

    this.activeNodes.push(osc1, osc2);
  }

  public playTrope(
    tropeId: string,
    options?: {
      tempo?: number;
      register?: VocalRegister;
      nusach?: NusachTradition;
      onComplete?: () => void;
    }
  ): void {
    this.stop();
    const token = this.sessionToken;
    const ctx = this.ensureContext();
    const tempo = options?.tempo ?? 1.0;
    const nusach = options?.nusach ?? 'ashkenaz';
    const baseHz = REGISTER_BASE_HZ[options?.register ?? 'baritone'];
    const trope = TROPE_BY_ID[tropeId];
    const notes = adaptMelodyForNusach(tropeId, trope?.melody ?? DEFAULT_FALLBACK_MELODY, nusach);

    const beatSec = 0.42 / tempo;
    let cursor = ctx.currentTime + 0.03;
    this.isPlayingState = true;

    for (const note of notes) {
      const dur = Math.max(0.11, note.beats * beatSec);
      this.scheduleNote(ctx, semitoneToHz(baseHz, note.semitone), cursor, dur, 0.22, nusach);
      cursor += dur * 0.94;
    }

    const totalMs = Math.max(150, (cursor - ctx.currentTime) * 1000 + 80);
    const timer = window.setTimeout(() => {
      if (this.sessionToken !== token) return;
      this.isPlayingState = false;
      options?.onComplete?.();
    }, totalMs);
    this.activeTimers.push(timer);
  }

  public playWord(
    word: ParsedWord,
    options?: {
      tempo?: number;
      register?: VocalRegister;
      nusach?: NusachTradition;
      onComplete?: () => void;
    }
  ): void {
    const tropeId = word.primaryTropeId ?? 'munach';
    this.playTrope(tropeId, options);
  }

  public playVerse(
    words: ParsedWord[],
    options: {
      tempo: number;
      register: VocalRegister;
      nusach?: NusachTradition;
      loop: boolean;
      onWordChange?: (wordIndex: number | null) => void;
      onComplete?: () => void;
    }
  ): void {
    this.stop();
    if (words.length === 0) return;

    const token = this.sessionToken;
    const ctx = this.ensureContext();
    const nusach = options.nusach ?? 'ashkenaz';
    const baseHz = REGISTER_BASE_HZ[options.register];
    const beatSec = 0.38 / options.tempo;
    const startClock = ctx.currentTime + 0.05;
    let cursor = startClock;
    this.isPlayingState = true;

    words.forEach((word, idx) => {
      const tropeId = word.primaryTropeId ?? 'munach';
      const trope = word.primaryTropeId ? TROPE_BY_ID[word.primaryTropeId] : null;
      const notes = adaptMelodyForNusach(tropeId, trope?.melody ?? DEFAULT_FALLBACK_MELODY, nusach);
      const wordStartOffsetMs = Math.max(0, (cursor - startClock) * 1000);

      const t = window.setTimeout(() => {
        if (this.sessionToken !== token) return;
        options.onWordChange?.(idx);
      }, wordStartOffsetMs);
      this.activeTimers.push(t);

      for (const note of notes) {
        const dur = Math.max(0.09, note.beats * beatSec);
        this.scheduleNote(ctx, semitoneToHz(baseHz, note.semitone), cursor, dur, 0.2, nusach);
        cursor += dur * 0.93;
      }

      // Natural cantillation breath after disjunctive pauses
      if (trope?.family === 'emperor') {
        cursor += 0.24 / options.tempo;
      } else if (trope?.family === 'king') {
        cursor += 0.16 / options.tempo;
      } else if (trope?.family === 'duke') {
        cursor += 0.1 / options.tempo;
      } else {
        cursor += 0.03 / options.tempo;
      }
    });

    const totalMs = Math.max(200, (cursor - startClock) * 1000 + 120);
    const endTimer = window.setTimeout(() => {
      if (this.sessionToken !== token) return;
      if (options.loop) {
        this.playVerse(words, options);
      } else {
        this.isPlayingState = false;
        options.onWordChange?.(null);
        options.onComplete?.();
      }
    }, totalMs);
    this.activeTimers.push(endTimer);
  }
}

export const tropeAudio = new TropeAudioEngine();
