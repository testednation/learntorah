import { CODEPOINT_TO_TROPE_ID, TROPE_BY_ID } from '../data/tropes';
import {
  AnnotatedCluster,
  ClauseSegment,
  ParsedWord,
  PracticeMode,
  ScrollFont,
  TropeFamily,
} from '../types/torah';

export interface ScrollFontOption {
  id: ScrollFont;
  label: string;
  shortLabel: string;
  description: string;
  hebrewSample: string;
}

export const SCROLL_FONT_OPTIONS: ScrollFontOption[] = [
  {
    id: 'stam',
    label: 'Ashkenaz Stam',
    shortLabel: 'Ashkenaz',
    description: 'Beis Yosef Sofer STaM — crisp nikud & distinct Bet/Vet',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'arizal',
    label: 'Arizal (Chabad)',
    shortLabel: 'Arizal',
    description: 'Ktav HaArizal / Chassidic STaM calligraphy',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'sepharadi',
    label: 'Sepharadi Stam',
    shortLabel: 'Sepharadi',
    description: 'Vellish / Sepharadic Sefer Torah script',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'yemenite',
    label: 'Yemenite (Taj)',
    shortLabel: 'Yemenite',
    description: 'Keter Aram Tsova — Aleppo Codex / Yemenite Taj tradition',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'taamey-ashkenaz',
    label: 'Taamey Ashkenaz',
    shortLabel: 'Taamey Ashk.',
    description: 'Classical Ashkenazic Machzor & Chumash calligraphy',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'vilna',
    label: 'Vilna Sofer',
    shortLabel: 'Vilna',
    description: 'Iconic Romm Vilna Chumash & Talmud print',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'shofar',
    label: 'Shofar (Mizrahi)',
    shortLabel: 'Shofar',
    description: 'Bold Jerusalem / Oriental calligraphic square script',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'rashi',
    label: 'Rashi Script',
    shortLabel: 'Rashi',
    description: 'Classical semi-cursive Rashi script with nikud & tropes',
    hebrewSample: 'בְּרֵאשִׁית',
  },
  {
    id: 'classic',
    label: 'Clear Nikud (Frank)',
    shortLabel: 'Clear Nikud',
    description: 'Taamey Frank — ultra-legible Chumash study typeface',
    hebrewSample: 'בְּרֵאשִׁית',
  },
];

export const VALID_SCROLL_FONTS: ReadonlySet<ScrollFont> = new Set(
  SCROLL_FONT_OPTIONS.map((f) => f.id)
);

export function getHebrewFontClass(
  scrollFont: ScrollFont,
  variant: 'study' | 'scroll' = 'study'
): string {
  switch (scrollFont) {
    case 'arizal':
      return 'font-hebrew-arizal';
    case 'sepharadi':
      return 'font-hebrew-sepharadi';
    case 'yemenite':
      return 'font-hebrew-yemenite';
    case 'taamey-ashkenaz':
      return 'font-hebrew-taamey-ashkenaz';
    case 'vilna':
      return 'font-hebrew-vilna';
    case 'shofar':
      return 'font-hebrew-shofar';
    case 'rashi':
      return 'font-hebrew-rashi';
    case 'stam':
      return 'font-hebrew-stam';
    case 'classic':
    default:
      return variant === 'scroll' ? 'font-hebrew-scroll-classic' : 'font-hebrew-study-classic';
  }
}

export function getScrollFontLabel(scrollFont: ScrollFont): string {
  const found = SCROLL_FONT_OPTIONS.find((f) => f.id === scrollFont);
  return found ? found.label : 'Clear Nikud';
}

const CANTILLATION_REGEX = /[\u0591-\u05AF]/g;
const VOWELS_EXCEPT_SHIN_SIN_REGEX = /[\u05B0-\u05BD\u05BF\u05C4\u05C5\u05C7]/g;
const ALL_DIACRITICS_REGEX = /[\u0591-\u05C7]/g;

export function stripToScroll(text: string): string {
  return text
    .replace(/[\u05C0\u05C3]/g, '') // remove paseq and sof pasuk
    .replace(/\u05BE/g, ' ') // replace makaf hyphen with space like Sefer Torah
    .replace(ALL_DIACRITICS_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripToVowelsOnly(text: string): string {
  return text
    .replace(CANTILLATION_REGEX, '')
    .replace(/\u05C0/g, '') // remove paseq
    .trim();
}

export function stripToTropeOnly(text: string): string {
  return text
    .replace(VOWELS_EXCEPT_SHIN_SIN_REGEX, '')
    .trim();
}

export function formatWordForMode(word: ParsedWord, mode: PracticeMode): string {
  switch (mode) {
    case 'full':
      return word.full;
    case 'trope':
      return word.tropeOnly;
    case 'vowels':
      return word.vowelsOnly;
    case 'scroll':
      return word.scroll;
  }
}

const FAMILY_PRIORITY: Record<TropeFamily, number> = {
  emperor: 4,
  king: 3,
  duke: 2,
  servant: 1,
};

function detectPronunciationHints(rawWord: string): string[] {
  const hints: string[] = [];
  const plain = stripToScroll(rawWord);

  // Divine name reminder (Yud-Hei-Vav-Hei)
  if (/יְהוָ|יְהֹוָ|יְהוִ/.test(rawWord) || plain === 'יהוה' || plain.endsWith('יהוה')) {
    hints.push('Divine Name (Shem Havayah): pronounce as "Adonoi" (or "Elokim" when vocalized with Segol/Chirik).');
  }

  // Opening Shva Na
  if (/^[\u05D0-\u05EA][\u05BC\u05C1\u05C2]?\u05B0/.test(rawWord)) {
    hints.push('Opening Shva Na: pronounce the first letter\'s Shva lightly ("eh")—never silently.');
  }

  // Soft Tav (Sav) in Ashkenazic / Chabad pronunciation
  if (/ת(?![\u0591-\u05BF]*\u05BC)/.test(rawWord)) {
    hints.push('Unpointed Tav (Sav): in Ashkenazic / Chabad reading, a Tav without a center dot (Dagesh) sounds like "s".');
  }

  // Makaf hyphenated word
  if (rawWord.includes('\u05BE')) {
    hints.push('Makaf (hyphen): connect these words smoothly as one phonetic unit without pausing between them.');
  }

  // Meteg secondary stress (exclude final sof pasuk siluk)
  if (rawWord.includes('\u05BD') && !rawWord.includes('\u05C3')) {
    hints.push('Meteg (vertical underline): adds a gentle secondary pause/stress and often keeps a Kamatz long ("o").');
  }

  // Double Pashta detection
  const pashtaCount = (rawWord.match(/\u0599/g) || []).length;
  if (pashtaCount >= 2) {
    hints.push('Double Pashto: the first mark sits on the true stressed syllable; the second sits on the final letter.');
  }

  // Paseq divider
  if (rawWord.includes('\u05C0')) {
    hints.push('Paseq (vertical bar): insert a brief, clean separation before the next word.');
  }

  return hints.slice(0, 3);
}

export function parseHebrewVerse(hebrewText: string): ParsedWord[] {
  // Normalize standalone Paseq so it attaches cleanly to the preceding word for display and Legarmeih detection
  const normalized = hebrewText
    .replace(/\s+\u05C0/g, '\u05C0')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  const tokens = normalized.split(' ').filter(Boolean);

  return tokens.map((token, index) => {
    const foundTropes: string[] = [];
    let hasSofPasuk = false;
    const hasPaseq = token.includes('\u05C0');

    for (const ch of token) {
      const cp = ch.codePointAt(0);
      if (cp === undefined) continue;
      if (cp === 0x05c3) {
        hasSofPasuk = true;
      }
      const tropeId = CODEPOINT_TO_TROPE_ID[cp];
      if (tropeId && !foundTropes.includes(tropeId)) {
        foundTropes.push(tropeId);
      }
    }

    // Legarmeih: Munach + Paseq
    if (hasPaseq && foundTropes.includes('munach')) {
      const idx = foundTropes.indexOf('munach');
      foundTropes.splice(idx, 1, 'legarmeih');
    }

    // If sof pasuk is present and no stronger mark overrides it, keep sof_pasuk
    if (hasSofPasuk && !foundTropes.includes('sof_pasuk')) {
      foundTropes.push('sof_pasuk');
    }

    // Choose primary trope by highest disjunctive rank (e.g., Emperor > King > Duke > Servant)
    let primaryTropeId: string | null = null;
    if (foundTropes.length > 0) {
      primaryTropeId = [...foundTropes].sort((a, b) => {
        const famA = TROPE_BY_ID[a]?.family ?? 'servant';
        const famB = TROPE_BY_ID[b]?.family ?? 'servant';
        return FAMILY_PRIORITY[famB] - FAMILY_PRIORITY[famA];
      })[0];
    }

    return {
      index,
      full: token,
      tropeOnly: stripToTropeOnly(token),
      vowelsOnly: stripToVowelsOnly(token),
      scroll: stripToScroll(token),
      tropeIds: foundTropes,
      primaryTropeId,
      hasSofPasuk,
      pronunciationHints: detectPronunciationHints(token),
    };
  });
}

/**
 * Segments a verse into beginner-friendly musical clauses based on disjunctive tropes
 * (Emperor, King, or Duke marks complete a clause).
 */
export function segmentIntoClauses(words: ParsedWord[]): ClauseSegment[] {
  const clauses: ClauseSegment[] = [];
  let currentWords: ParsedWord[] = [];

  for (const word of words) {
    currentWords.push(word);
    const primary = word.primaryTropeId ? TROPE_BY_ID[word.primaryTropeId] : null;
    const isDisjunctive =
      primary && (primary.family === 'emperor' || primary.family === 'king' || primary.family === 'duke');

    if (isDisjunctive) {
      clauses.push({
        id: `clause-${clauses.length}`,
        words: currentWords,
        endingTropeId: primary.id,
        endingFamily: primary.family,
      });
      currentWords = [];
    }
  }

  if (currentWords.length > 0) {
    const last = currentWords[currentWords.length - 1];
    const primary = last.primaryTropeId ? TROPE_BY_ID[last.primaryTropeId] : null;
    clauses.push({
      id: `clause-${clauses.length}`,
      words: currentWords,
      endingTropeId: primary?.id ?? null,
      endingFamily: primary?.family ?? null,
    });
  }

  return clauses;
}

export function toHebrewNumeral(num: number): string {
  if (num <= 0 || num > 400) return String(num);
  const hundreds = ['', 'ק', 'ר', 'ש', 'ת'];
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];

  const h = Math.floor(num / 100);
  const rem = num % 100;
  if (rem === 15) return `${hundreds[h]}טו`;
  if (rem === 16) return `${hundreds[h]}טז`;

  const t = Math.floor(rem / 10);
  const o = rem % 10;
  return `${hundreds[h]}${tens[t]}${ones[o]}`;
}

const HEBREW_LETTER_REGEX = /[\u05D0-\u05EA]/;
const COMBINING_MARK_REGEX = /[\u0591-\u05C7]/;
const BEGADKEFAT = new Set(['ב', 'ג', 'ד', 'כ', 'פ', 'ת']);
const PRONOUNCED_BEGADKEFAT: Record<
  string,
  { hardLabel: string; softLabel: string }
> = {
  ב: { hardLabel: 'Bet (בּ — with dagesh, "b")', softLabel: 'Vet (ב — no dagesh, "v")' },
  כ: { hardLabel: 'Kaf (כּ — with dagesh, "k")', softLabel: 'Chaf (כ — no dagesh, "ch")' },
  פ: { hardLabel: 'Pey (פּ — with dagesh, "p")', softLabel: 'Fey (פ — no dagesh, "f")' },
  ת: { hardLabel: 'Tav (תּ — with dagesh, "t")', softLabel: 'Sav (ת — no dagesh, "s" / "t")' },
};
const LONG_VOWELS = new Set([0x05b5, 0x05b8, 0x05b9, 0x05ba]); // tzere, kamatz, cholam

interface RawCluster {
  base: string;
  marks: string;
  full: string;
  hasShva: boolean;
  hasKamatz: boolean;
  hasKamatzKatanExplicit: boolean;
  hasDagesh: boolean;
  hasMeteg: boolean;
  hasAccent: boolean;
  hasLongVowel: boolean;
  hasAnyVowel: boolean;
}

function splitClusters(word: string): RawCluster[] {
  const clusters: RawCluster[] = [];
  for (const ch of word) {
    if (COMBINING_MARK_REGEX.test(ch) && clusters.length > 0 && ch !== '\u05BE' && ch !== '\u05C0' && ch !== '\u05C3') {
      clusters[clusters.length - 1].marks += ch;
      clusters[clusters.length - 1].full += ch;
    } else {
      clusters.push({
        base: ch,
        marks: '',
        full: ch,
        hasShva: false,
        hasKamatz: false,
        hasKamatzKatanExplicit: false,
        hasDagesh: false,
        hasMeteg: false,
        hasAccent: false,
        hasLongVowel: false,
        hasAnyVowel: false,
      });
    }
  }

  for (const c of clusters) {
    for (const m of c.marks) {
      const cp = m.codePointAt(0);
      if (cp === undefined) continue;
      if (cp === 0x05b0) c.hasShva = true;
      if (cp === 0x05b8) c.hasKamatz = true;
      if (cp === 0x05c7) c.hasKamatzKatanExplicit = true;
      if (cp === 0x05bc) c.hasDagesh = true;
      if (cp === 0x05bd) c.hasMeteg = true;
      if (cp >= 0x0591 && cp <= 0x05af) c.hasAccent = true;
      if (LONG_VOWELS.has(cp)) c.hasLongVowel = true;
      if (cp >= 0x05b0 && cp <= 0x05bb || cp === 0x05c7) c.hasAnyVowel = true;
    }
  }
  return clusters;
}

/**
 * Produces Ish Matzliach-style dikduk annotations per consonant cluster:
 * - Shva Na (mobile shva)
 * - Kamatz Katan (short "o" kamatz in closed unstressed syllables)
 * - Dagesh Chazak (geminated medial dagesh)
 */
export function annotateIshMatzliach(wordText: string): AnnotatedCluster[] {
  const clusters = splitClusters(wordText);
  const letterIndices: number[] = [];
  clusters.forEach((c, idx) => {
    if (HEBREW_LETTER_REGEX.test(c.base)) letterIndices.push(idx);
  });

  // Track syllable start after makaf hyphen too
  let startOfSubword = true;

  return clusters.map((c, idx) => {
    if (c.base === '\u05BE' || c.base === ' ') {
      startOfSubword = true;
      return {
        text: c.full,
        base: c.base,
        shvaNa: false,
        kamatzKatan: false,
        dageshChazak: false,
        begedkefetHard: false,
        begedkefetSoft: false,
      };
    }

    const isLetter = HEBREW_LETTER_REGEX.test(c.base);
    if (!isLetter) {
      return {
        text: c.full,
        base: c.base,
        shvaNa: false,
        kamatzKatan: false,
        dageshChazak: false,
        begedkefetHard: false,
        begedkefetSoft: false,
      };
    }

    const posInLetters = letterIndices.indexOf(idx);
    const prevLetter = posInLetters > 0 ? clusters[letterIndices[posInLetters - 1]] : null;
    const nextLetter =
      posInLetters < letterIndices.length - 1 ? clusters[letterIndices[posInLetters + 1]] : null;
    const nextNextLetter =
      posInLetters < letterIndices.length - 2 ? clusters[letterIndices[posInLetters + 2]] : null;
    const isFinalLetter =
      posInLetters === letterIndices.length - 1 ||
      (idx + 1 < clusters.length && clusters[idx + 1].base === '\u05BE');

    // 1. Shva Na rules (Five classical Eliyahu Bachur / Ish Matzliach rules)
    let shvaNa = false;
    if (c.hasShva && !isFinalLetter) {
      if (startOfSubword) {
        // Rule 1: Opening letter of word/subword
        shvaNa = true;
      } else if (prevLetter && prevLetter.hasShva) {
        // Rule 2: Second of two consecutive shvas
        shvaNa = true;
      } else if (c.hasDagesh && prevLetter && prevLetter.hasAnyVowel && !prevLetter.hasShva) {
        // Rule 3: Shva under letter with Dagesh Chazak
        shvaNa = true;
      } else if (
        prevLetter &&
        (prevLetter.hasLongVowel || prevLetter.hasMeteg) &&
        !prevLetter.hasAccent
      ) {
        // Rule 4: Shva following an unstressed long vowel (or meteg)
        shvaNa = true;
      } else if (nextLetter && nextLetter.base === c.base) {
        // Rule 5: Between identical letters
        shvaNa = true;
      }
    }

    // 2. Kamatz Katan detection
    let kamatzKatan = c.hasKamatzKatanExplicit;
    if (!kamatzKatan && c.hasKamatz && !c.hasAccent && !c.hasMeteg) {
      // Closed unstressed syllable before Makaf (e.g., כָּל־, בְּכָל־, אֶת־כָּל־)
      const followedByMakafClosed =
        nextLetter &&
        !nextLetter.hasAnyVowel &&
        idx + 2 < clusters.length &&
        clusters[idx + 2].base === '\u05BE';

      // Kamatz followed by silent shva (next letter has shva, not dagesh, and next letter isn't opening)
      const followedBySilentShva =
        nextLetter &&
        nextLetter.hasShva &&
        !nextLetter.hasDagesh &&
        !(nextNextLetter && nextNextLetter.base === nextLetter.base);

      // Kamatz followed by Chataf Kamatz (U+05B3)
      const followedByChatafKamatz =
        nextLetter && nextLetter.marks.includes('\u05B3');

      if (followedByMakafClosed || followedBySilentShva || followedByChatafKamatz) {
        kamatzKatan = true;
      }
    }

    // 3. Dagesh Chazak detection (medial doubled letter)
    let dageshChazak = false;
    if (c.hasDagesh && !startOfSubword) {
      const isVavShuruk = c.base === 'ו' && !c.hasAnyVowel;
      const isFinalHeiMappik = c.base === 'ה' && isFinalLetter;
      if (!isVavShuruk && !isFinalHeiMappik) {
        if (!BEGADKEFAT.has(c.base)) {
          dageshChazak = true;
        } else if (prevLetter && prevLetter.hasAnyVowel && !prevLetter.hasShva) {
          // Begadkefat directly after a full vowel takes Dagesh Chazak
          dageshChazak = true;
        }
      }
    }

    // 4. Pronounced Begedkefet hard vs. soft distinction (Bet/Vet, Kaf/Chaf, Pey/Fey, Tav/Sav)
    const bgInfo = PRONOUNCED_BEGADKEFAT[c.base];
    const begedkefetHard = Boolean(bgInfo && c.hasDagesh);
    const begedkefetSoft = Boolean(bgInfo && !c.hasDagesh);
    const letterHint = bgInfo
      ? c.hasDagesh
        ? bgInfo.hardLabel
        : bgInfo.softLabel
      : undefined;

    startOfSubword = false;

    return {
      text: c.full,
      base: c.base,
      shvaNa,
      kamatzKatan,
      dageshChazak,
      begedkefetHard,
      begedkefetSoft,
      letterHint,
    };
  });
}

export function extractBegedkefetLetters(
  wordText: string
): Array<{ glyph: string; label: string; isHard: boolean }> {
  const clusters = annotateIshMatzliach(wordText);
  const out: Array<{ glyph: string; label: string; isHard: boolean }> = [];
  for (const c of clusters) {
    if ((c.begedkefetHard || c.begedkefetSoft) && c.letterHint) {
      out.push({
        glyph: c.text,
        label: c.letterHint,
        isHard: c.begedkefetHard,
      });
    }
  }
  return out;
}
