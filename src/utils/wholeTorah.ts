import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { PRELOADED_READINGS } from '../data/preloadedReadings';
import { ParshaCatalogEntry, TorahReading, TorahVerse } from '../types/torah';

export type ChumashBookKey = 'bereshit' | 'shemot' | 'vayikra' | 'bamidbar' | 'devarim';
export type ChumashBookName = 'Bereshit' | 'Shemot' | 'Vayikra' | 'Bamidbar' | 'Devarim';

export interface ChumashBookMeta {
  key: ChumashBookKey;
  book: ChumashBookName;
  englishName: string;
  hebrewName: string;
  chapters: number;
  verses: number;
}

export const CHUMASH_BOOKS: ChumashBookMeta[] = [
  {
    key: 'bereshit',
    book: 'Bereshit',
    englishName: 'Genesis',
    hebrewName: 'בְּרֵאשִׁית',
    chapters: 50,
    verses: 1533,
  },
  {
    key: 'shemot',
    book: 'Shemot',
    englishName: 'Exodus',
    hebrewName: 'שְׁמוֹת',
    chapters: 40,
    verses: 1210,
  },
  {
    key: 'vayikra',
    book: 'Vayikra',
    englishName: 'Leviticus',
    hebrewName: 'וַיִּקְרָא',
    chapters: 27,
    verses: 859,
  },
  {
    key: 'bamidbar',
    book: 'Bamidbar',
    englishName: 'Numbers',
    hebrewName: 'בְּמִדְבַּר',
    chapters: 36,
    verses: 1288,
  },
  {
    key: 'devarim',
    book: 'Devarim',
    englishName: 'Deuteronomy',
    hebrewName: 'דְּבָרִים',
    chapters: 34,
    verses: 956,
  },
];

export const TOTAL_TORAH_VERSES = CHUMASH_BOOKS.reduce((sum, b) => sum + b.verses, 0);
export const TOTAL_TORAH_CHAPTERS = CHUMASH_BOOKS.reduce((sum, b) => sum + b.chapters, 0);

type CompactVerse = string | [string, 'p' | 's'];

interface BookJsonPayload {
  book: ChumashBookKey;
  version: string;
  chapters: CompactVerse[][];
}

const BOOK_META_BY_KEY: Record<ChumashBookKey, ChumashBookMeta> = CHUMASH_BOOKS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<ChumashBookKey, ChumashBookMeta>
);

const BOOK_ALIAS_TO_KEY: Record<string, ChumashBookKey> = {
  genesis: 'bereshit',
  gen: 'bereshit',
  bereshit: 'bereshit',
  bereishit: 'bereshit',
  exodus: 'shemot',
  exod: 'shemot',
  ex: 'shemot',
  shemot: 'shemot',
  shmot: 'shemot',
  leviticus: 'vayikra',
  lev: 'vayikra',
  vayikra: 'vayikra',
  numbers: 'bamidbar',
  num: 'bamidbar',
  bamidbar: 'bamidbar',
  deuteronomy: 'devarim',
  deut: 'devarim',
  devarim: 'devarim',
  dvarim: 'devarim',
};

// Index curated English translations & Chabad reading notes from preloaded starter passages
const CURATED_NOTES_MAP = new Map<string, { english?: string; chabadNote?: string }>();
for (const reading of PRELOADED_READINGS) {
  if (reading.book === 'Blessings' || reading.book === 'Custom') continue;
  for (const v of reading.verses) {
    if (v.english || v.chabadNote) {
      const k = `${reading.book}:${v.chapter}:${v.verse}`;
      if (!CURATED_NOTES_MAP.has(k)) {
        CURATED_NOTES_MAP.set(k, { english: v.english, chabadNote: v.chabadNote });
      }
    }
  }
}

const bookCache = new Map<ChumashBookKey, BookJsonPayload>();
const inflightRequests = new Map<ChumashBookKey, Promise<BookJsonPayload>>();

export async function loadBookData(bookKey: ChumashBookKey): Promise<BookJsonPayload> {
  const existing = bookCache.get(bookKey);
  if (existing) return existing;

  const inflight = inflightRequests.get(bookKey);
  if (inflight) return inflight;

  const promise = fetch(`/torah/${bookKey}.json`)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Could not load offline Torah book "${bookKey}" (${res.status}).`);
      }
      return res.json() as Promise<BookJsonPayload>;
    })
    .then((payload) => {
      bookCache.set(bookKey, payload);
      inflightRequests.delete(bookKey);
      return payload;
    })
    .catch((err) => {
      inflightRequests.delete(bookKey);
      throw err;
    });

  inflightRequests.set(bookKey, promise);
  return promise;
}

export function getBookMetaByName(book: ChumashBookName): ChumashBookMeta {
  const key = BOOK_ALIAS_TO_KEY[book.toLowerCase()] ?? 'bereshit';
  return BOOK_META_BY_KEY[key];
}

export interface ParsedTorahRange {
  bookKey: ChumashBookKey;
  bookName: ChumashBookName;
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number | null; // null means end of endChapter
}

export function parseTorahRef(rawRef: string): ParsedTorahRange | null {
  const normalized = rawRef.trim().replace(/[–—]/g, '-');
  const match = normalized.match(/^([A-Za-z]+)\s+(\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$/);
  if (!match) return null;

  const [, rawBook, ch1Str, v1Str, part2Str, v2Str] = match;
  const bookKey = BOOK_ALIAS_TO_KEY[rawBook.toLowerCase()];
  if (!bookKey) return null;

  const meta = BOOK_META_BY_KEY[bookKey];
  const startChapter = Math.max(1, Math.min(meta.chapters, Number(ch1Str)));

  if (!v1Str && !part2Str) {
    // Whole single chapter: "Genesis 1"
    return {
      bookKey,
      bookName: meta.book,
      startChapter,
      startVerse: 1,
      endChapter: startChapter,
      endVerse: null,
    };
  }

  if (!v1Str && part2Str && !v2Str) {
    // Chapter range: "Genesis 1-3"
    const endChapter = Math.max(startChapter, Math.min(meta.chapters, Number(part2Str)));
    return {
      bookKey,
      bookName: meta.book,
      startChapter,
      startVerse: 1,
      endChapter,
      endVerse: null,
    };
  }

  const startVerse = Math.max(1, Number(v1Str));
  if (!part2Str) {
    // Single verse: "Genesis 1:1"
    return {
      bookKey,
      bookName: meta.book,
      startChapter,
      startVerse,
      endChapter: startChapter,
      endVerse: startVerse,
    };
  }

  if (v2Str) {
    // Cross-chapter range: "Genesis 1:1-6:8"
    const endChapter = Math.max(startChapter, Math.min(meta.chapters, Number(part2Str)));
    const endVerse = Math.max(1, Number(v2Str));
    return {
      bookKey,
      bookName: meta.book,
      startChapter,
      startVerse,
      endChapter,
      endVerse,
    };
  }

  // Same-chapter verse range: "Deuteronomy 6:4-9"
  const endVerse = Math.max(startVerse, Number(part2Str));
  return {
    bookKey,
    bookName: meta.book,
    startChapter,
    startVerse,
    endChapter: startChapter,
    endVerse,
  };
}

function extractVerses(payload: BookJsonPayload, range: ParsedTorahRange): TorahVerse[] {
  const verses: TorahVerse[] = [];
  const lastCh = Math.min(range.endChapter, payload.chapters.length);

  for (let ch = range.startChapter; ch <= lastCh; ch++) {
    const chVerses = payload.chapters[ch - 1];
    if (!Array.isArray(chVerses)) continue;

    const vStart = ch === range.startChapter ? range.startVerse : 1;
    const vEnd =
      ch === lastCh && range.endVerse !== null
        ? Math.min(range.endVerse, chVerses.length)
        : chVerses.length;

    for (let v = vStart; v <= vEnd; v++) {
      const raw = chVerses[v - 1];
      if (!raw) continue;
      const hebrew = Array.isArray(raw) ? raw[0] : raw;
      const brk = Array.isArray(raw) ? raw[1] : undefined;
      const curated = CURATED_NOTES_MAP.get(`${range.bookName}:${ch}:${v}`);

      verses.push({
        chapter: ch,
        verse: v,
        hebrew,
        parshaBreak: brk === 'p' ? 'petucha' : brk === 's' ? 'setuma' : undefined,
        english: curated?.english,
        chabadNote: curated?.chabadNote,
      });
    }
  }

  return verses;
}

export async function loadTorahReadingFromRef(
  ref: string,
  options?: {
    id?: string;
    title?: string;
    hebrewTitle?: string;
    subtitle?: string;
  }
): Promise<TorahReading> {
  const parsed = parseTorahRef(ref);
  if (!parsed) {
    throw new Error(`Invalid Torah reference "${ref}". Try e.g. Genesis 1:1-2:3 or Exodus 20.`);
  }

  const payload = await loadBookData(parsed.bookKey);
  const verses = extractVerses(payload, parsed);
  if (verses.length === 0) {
    throw new Error(`No verses found for "${ref}".`);
  }

  const meta = BOOK_META_BY_KEY[parsed.bookKey];
  const cleanId =
    options?.id || `torah-${ref.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return {
    id: cleanId,
    title: options?.title || `${meta.book} ${ref.replace(/^[A-Za-z]+\s+/, '')}`,
    hebrewTitle: options?.hebrewTitle || meta.hebrewName,
    book: meta.book,
    subtitle:
      options?.subtitle ||
      `${ref} · ${verses.length} verses · Built-in Complete Torah (Offline)`,
    sefariaRef: ref,
    source: 'preloaded',
    cachedAt: '2026-01-01T00:00:00.000Z',
    verses,
  };
}

/**
 * Loads one or more Torah references (e.g. Vayechal: Exodus 32:11-14 & 34:1-10,
 * or Simchat Torah: Deuteronomy 33:1-34:12 & Genesis 1:1-2:3) into a single offline reading.
 */
export async function loadTorahReadingFromRefs(
  refs: string[],
  options?: {
    id?: string;
    title?: string;
    hebrewTitle?: string;
    subtitle?: string;
  }
): Promise<TorahReading> {
  if (refs.length === 1) {
    return loadTorahReadingFromRef(refs[0], options);
  }

  const allVerses: TorahVerse[] = [];
  let primaryBook: ChumashBookName = 'Bereshit';
  let primaryHebrew = 'תּוֹרָה';

  for (let i = 0; i < refs.length; i++) {
    const parsed = parseTorahRef(refs[i]);
    if (!parsed) continue;
    const payload = await loadBookData(parsed.bookKey);
    const extracted = extractVerses(payload, parsed);
    if (i === 0) {
      const meta = BOOK_META_BY_KEY[parsed.bookKey];
      primaryBook = meta.book;
      primaryHebrew = meta.hebrewName;
    }
    allVerses.push(...extracted);
  }

  if (allVerses.length === 0) {
    throw new Error(`No verses found for "${refs.join(', ')}".`);
  }

  const joinedRef = refs.join('; ');
  return {
    id: options?.id || `torah-multi-${joinedRef.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: options?.title || joinedRef,
    hebrewTitle: options?.hebrewTitle || primaryHebrew,
    book: primaryBook,
    subtitle:
      options?.subtitle ||
      `${joinedRef} · ${allVerses.length} verses · Built-in Complete Torah (Offline)`,
    sefariaRef: joinedRef,
    source: 'preloaded',
    cachedAt: '2026-01-01T00:00:00.000Z',
    verses: allVerses,
  };
}

export async function loadTorahChapter(
  bookKey: ChumashBookKey,
  chapter: number
): Promise<TorahReading> {
  const meta = BOOK_META_BY_KEY[bookKey];
  const safeChapter = Math.max(1, Math.min(meta.chapters, chapter));
  const ref = `${meta.englishName} ${safeChapter}`;
  return loadTorahReadingFromRef(ref, {
    id: `torah-ch-${bookKey}-${safeChapter}`,
    title: `${meta.book} (${meta.englishName}) — Chapter ${safeChapter}`,
    hebrewTitle: `${meta.hebrewName} פרק ${toSimpleHebrewChapter(safeChapter)}`,
  });
}

export async function loadParshaReading(
  parsha: ParshaCatalogEntry,
  aliyahIndex?: number
): Promise<TorahReading> {
  if (typeof aliyahIndex === 'number' && parsha.aliyot?.[aliyahIndex]) {
    const aliyah = parsha.aliyot[aliyahIndex];
    return loadTorahReadingFromRef(aliyah.ref, {
      id: `torah-parsha-${parsha.id}-aliyah-${aliyahIndex + 1}`,
      title: `Parashat ${parsha.name} — ${aliyah.label}`,
      hebrewTitle: `${parsha.hebrewName} · ${aliyah.hebrewLabel}`,
      subtitle: `${aliyah.ref} · Built-in Complete Torah (Offline)`,
    });
  }

  return loadTorahReadingFromRef(parsha.ref, {
    id: `torah-parsha-${parsha.id}`,
    title: `Parashat ${parsha.name}`,
    hebrewTitle: parsha.hebrewName,
    subtitle: `${parsha.ref} · Full Parsha · Built-in Complete Torah (Offline)`,
  });
}

/**
 * Resolves any saved session, favorite, or autosaved reading ID starting with "torah-"
 * directly from the bundled offline Chumash files.
 */
export async function resolveBuiltInTorahId(
  readingId: string,
  fallbackRef?: string,
  fallbackTitle?: string,
  fallbackHebrewTitle?: string
): Promise<TorahReading | null> {
  // Format 1: torah-ch-{bookKey}-{chapter}
  const chMatch = readingId.match(/^torah-ch-(bereshit|shemot|vayikra|bamidbar|devarim)-(\d+)$/);
  if (chMatch) {
    return loadTorahChapter(chMatch[1] as ChumashBookKey, Number(chMatch[2]));
  }

  // Format 2: torah-parsha-double-{firstId}-{secondId}
  if (readingId.startsWith('torah-parsha-double-')) {
    const rest = readingId.slice('torah-parsha-double-'.length);
    for (const first of PARSHA_CATALOG) {
      const prefix = `${first.id}-`;
      if (rest.startsWith(prefix)) {
        const secondId = rest.slice(prefix.length);
        const second = PARSHA_CATALOG.find((p) => p.id === secondId);
        if (second) {
          const startPart = first.ref.split('-')[0].trim();
          const endPart = second.ref.split('-')[1]?.trim() ?? '';
          const combinedRef = endPart ? `${startPart}-${endPart}` : first.ref;
          return loadTorahReadingFromRef(combinedRef, {
            id: readingId,
            title: `Parashat ${first.name}–${second.name}`,
            hebrewTitle: `${first.hebrewName}־${second.hebrewName}`,
            subtitle: `${combinedRef} · Double Parsha · Built-in Offline`,
          });
        }
      }
    }
  }

  // Format 3: torah-parsha-{parshaId}-aliyah-{1..7}
  const aliyahMatch = readingId.match(/^torah-parsha-([a-z0-9-]+)-aliyah-(\d+)$/);
  if (aliyahMatch) {
    const parsha = PARSHA_CATALOG.find((p) => p.id === aliyahMatch[1]);
    if (parsha) return loadParshaReading(parsha, Number(aliyahMatch[2]) - 1);
  }

  // Format 4: torah-parsha-{parshaId}
  const parshaMatch = readingId.match(/^torah-parsha-([a-z0-9-]+)$/);
  if (parshaMatch) {
    const parsha = PARSHA_CATALOG.find((p) => p.id === parshaMatch[1]);
    if (parsha) return loadParshaReading(parsha);
  }

  // Format 4.5: Holiday / Yom Tov readings (torah-holiday-{id} or torah-holiday-{id}-secondary)
  if (readingId.startsWith('torah-holiday-')) {
    const { getHolidayCatalogEntryById, loadHolidayTorahReading } = await import(
      './holidayReadings'
    );
    const isSecondary = readingId.endsWith('-secondary');
    const baseId = readingId
      .slice('torah-holiday-'.length)
      .replace(/-secondary$/, '');
    const entry = getHolidayCatalogEntryById(baseId);
    if (entry) {
      return loadHolidayTorahReading(entry, isSecondary ? 'secondary' : 'primary');
    }
  }

  // Format 5: Custom Torah ref (e.g., from Favorite or Quick Ref jump, single or semicolon-separated)
  if (fallbackRef) {
    const parts = fallbackRef
      .split(';')
      .map((s) => s.trim())
      .filter((s) => Boolean(parseTorahRef(s)));
    if (parts.length > 0) {
      return loadTorahReadingFromRefs(parts, {
        id: readingId,
        title: fallbackTitle,
        hebrewTitle: fallbackHebrewTitle,
      });
    }
  }

  return null;
}

export interface TorahStreamVerse extends TorahVerse {
  book: ChumashBookName;
}

export interface NextTorahChunkResult {
  book: ChumashBookName;
  chapter: number;
  label: string;
  hebrewLabel: string;
  verses: TorahStreamVerse[];
}

export function isTorahBook(book: TorahReading['book']): book is ChumashBookName {
  return (
    book === 'Bereshit' ||
    book === 'Shemot' ||
    book === 'Vayikra' ||
    book === 'Bamidbar' ||
    book === 'Devarim'
  );
}

// Pre-index the starting book:chapter:verse of every Parsha & Aliyah in the 54-parsha catalog
const PARSHA_START_MAP = new Map<string, ParshaCatalogEntry>();
export interface AliyahStartInfo {
  parsha: ParshaCatalogEntry;
  aliyahIndex: number; // 0..6
  label: string;
  hebrewLabel: string;
  ref: string;
}
const ALIYAH_START_MAP = new Map<string, AliyahStartInfo>();

for (const entry of PARSHA_CATALOG) {
  const parsed = parseTorahRef(entry.ref);
  if (parsed) {
    PARSHA_START_MAP.set(
      `${parsed.bookName}:${parsed.startChapter}:${parsed.startVerse}`,
      entry
    );
  }
  if (entry.aliyot) {
    entry.aliyot.forEach((aliyah, idx) => {
      const aParsed = parseTorahRef(aliyah.ref);
      if (aParsed) {
        const key = `${aParsed.bookName}:${aParsed.startChapter}:${aParsed.startVerse}`;
        if (!ALIYAH_START_MAP.has(key)) {
          ALIYAH_START_MAP.set(key, {
            parsha: entry,
            aliyahIndex: idx,
            label: aliyah.label,
            hebrewLabel: aliyah.hebrewLabel,
            ref: aliyah.ref,
          });
        }
      }
    });
  }
}

export function getParshaStartingAt(
  book: ChumashBookName,
  chapter: number,
  verse: number
): ParshaCatalogEntry | null {
  return PARSHA_START_MAP.get(`${book}:${chapter}:${verse}`) ?? null;
}

export function getAliyahStartingAt(
  book: ChumashBookName,
  chapter: number,
  verse: number
): AliyahStartInfo | null {
  return ALIYAH_START_MAP.get(`${book}:${chapter}:${verse}`) ?? null;
}

export interface ParshaContext {
  parsha: ParshaCatalogEntry;
  activeAliyahIndex: number | null; // null = Full Parsha or Chapter
  isDoubleParsha?: boolean;
  secondParsha?: ParshaCatalogEntry;
}

function isVerseInRange(
  chapter: number,
  verse: number,
  range: ParsedTorahRange
): boolean {
  if (chapter < range.startChapter || chapter > range.endChapter) return false;
  if (chapter === range.startChapter && verse < range.startVerse) return false;
  if (
    chapter === range.endChapter &&
    range.endVerse !== null &&
    verse > range.endVerse
  ) {
    return false;
  }
  return true;
}

/**
 * Resolves the Parsha (and active Aliyah if viewing a single Aliyah) for any Torah reading,
 * enabling the 7-Aliyot quick-jump strip in Practice Studio.
 */
export function findParshaContextForReading(reading: TorahReading): ParshaContext | null {
  if (!isTorahBook(reading.book)) return null;

  // 1. Direct single-aliyah ID: torah-parsha-{id}-aliyah-{1..7}
  const aliyahMatch = reading.id.match(/^torah-parsha-([a-z0-9-]+)-aliyah-(\d+)$/);
  if (aliyahMatch) {
    const parsha = PARSHA_CATALOG.find((p) => p.id === aliyahMatch[1]);
    if (parsha) {
      return { parsha, activeAliyahIndex: Number(aliyahMatch[2]) - 1 };
    }
  }

  // 2. Direct full-parsha ID: torah-parsha-{id}
  const parshaMatch = reading.id.match(/^torah-parsha-([a-z0-9-]+)$/);
  if (parshaMatch) {
    const parsha = PARSHA_CATALOG.find((p) => p.id === parshaMatch[1]);
    if (parsha) {
      return { parsha, activeAliyahIndex: null };
    }
  }

  // 3. Double parsha ID: torah-parsha-double-{first}-{second}
  if (reading.id.startsWith('torah-parsha-double-')) {
    const rest = reading.id.slice('torah-parsha-double-'.length);
    for (const first of PARSHA_CATALOG) {
      if (rest.startsWith(`${first.id}-`)) {
        const secondId = rest.slice(first.id.length + 1);
        const second = PARSHA_CATALOG.find((p) => p.id === secondId);
        if (second) {
          return {
            parsha: first,
            secondParsha: second,
            isDoubleParsha: true,
            activeAliyahIndex: null,
          };
        }
      }
    }
  }

  // 4. Fallback: match containing Parsha by first verse coordinates
  const firstVerse = reading.verses[0];
  if (!firstVerse) return null;
  for (const entry of PARSHA_CATALOG) {
    if (entry.book !== reading.book) continue;
    const parsed = parseTorahRef(entry.ref);
    if (parsed && isVerseInRange(firstVerse.chapter, firstVerse.verse, parsed)) {
      return { parsha: entry, activeAliyahIndex: null };
    }
  }

  return null;
}

/**
 * Loads the next contiguous chapter (or remainder of the current chapter)
 * directly from the offline bundled Torah JSON files, automatically crossing
 * book boundaries (Bereshit -> Shemot -> Vayikra -> Bamidbar -> Devarim).
 * Returns null when the end of Devarim 34 is reached.
 */
export async function loadNextTorahChunk(
  book: ChumashBookName,
  afterChapter: number,
  afterVerse: number
): Promise<NextTorahChunkResult | null> {
  const currentMeta = getBookMetaByName(book);
  const currentPayload = await loadBookData(currentMeta.key);
  const currentChVerses = currentPayload.chapters[afterChapter - 1];

  // Case 1: More verses remain in the current chapter (e.g. a parsha ends mid-chapter)
  if (Array.isArray(currentChVerses) && afterVerse < currentChVerses.length) {
    const rawVerses = extractVerses(currentPayload, {
      bookKey: currentMeta.key,
      bookName: currentMeta.book,
      startChapter: afterChapter,
      startVerse: afterVerse + 1,
      endChapter: afterChapter,
      endVerse: null,
    });
    if (rawVerses.length > 0) {
      return {
        book: currentMeta.book,
        chapter: afterChapter,
        label: `${currentMeta.book} Chapter ${afterChapter} (cont.)`,
        hebrewLabel: `${currentMeta.hebrewName} פרק ${toSimpleHebrewChapter(afterChapter)}`,
        verses: rawVerses.map((v) => ({ ...v, book: currentMeta.book })),
      };
    }
  }

  // Case 2: Next chapter in the same Chumash book
  if (afterChapter < currentPayload.chapters.length) {
    const nextChapter = afterChapter + 1;
    const rawVerses = extractVerses(currentPayload, {
      bookKey: currentMeta.key,
      bookName: currentMeta.book,
      startChapter: nextChapter,
      startVerse: 1,
      endChapter: nextChapter,
      endVerse: null,
    });
    if (rawVerses.length > 0) {
      return {
        book: currentMeta.book,
        chapter: nextChapter,
        label: `${currentMeta.book} (${currentMeta.englishName}) — Chapter ${nextChapter}`,
        hebrewLabel: `${currentMeta.hebrewName} פרק ${toSimpleHebrewChapter(nextChapter)}`,
        verses: rawVerses.map((v) => ({ ...v, book: currentMeta.book })),
      };
    }
  }

  // Case 3: Cross into the next Chumash book (Chapter 1)
  const bookIdx = CHUMASH_BOOKS.findIndex((b) => b.book === currentMeta.book);
  if (bookIdx === -1 || bookIdx >= CHUMASH_BOOKS.length - 1) {
    return null; // Reached end of Devarim 34 (End of the Torah)
  }

  const nextBookMeta = CHUMASH_BOOKS[bookIdx + 1];
  const nextPayload = await loadBookData(nextBookMeta.key);
  const rawVerses = extractVerses(nextPayload, {
    bookKey: nextBookMeta.key,
    bookName: nextBookMeta.book,
    startChapter: 1,
    startVerse: 1,
    endChapter: 1,
    endVerse: null,
  });

  if (rawVerses.length === 0) return null;

  return {
    book: nextBookMeta.book,
    chapter: 1,
    label: `Sefer ${nextBookMeta.book} (${nextBookMeta.englishName}) — Chapter 1`,
    hebrewLabel: `ספר ${nextBookMeta.hebrewName} · פרק א׳`,
    verses: rawVerses.map((v) => ({ ...v, book: nextBookMeta.book })),
  };
}

/**
 * Silently warms all 5 Chumash books into browser/SW cache in the background
 * so switching to any parsha or chapter offline is instantaneous.
 */
export async function warmupWholeTorahCache(): Promise<void> {
  await Promise.allSettled(CHUMASH_BOOKS.map((b) => loadBookData(b.key)));
}

export function toSimpleHebrewChapter(n: number): string {
  if (n === 15) return 'ט״ו';
  if (n === 16) return 'ט״ז';
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ'];
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const t = Math.floor(n / 10);
  const o = n % 10;
  const raw = `${tens[t] ?? ''}${ones[o] ?? ''}`;
  if (raw.length === 1) return `${raw}׳`;
  return `${raw.slice(0, -1)}״${raw.slice(-1)}`;
}
