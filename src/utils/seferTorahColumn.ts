import { TorahReading, TorahVerse } from '../types/torah';
import { parseHebrewVerse, stripToScroll } from './hebrewParser';
import {
  ChumashBookName,
  getAliyahStartingAt,
  getBookMetaByName,
  isTorahBook,
  loadBookData,
} from './wholeTorah';

export const SEFER_TORAH_LINES_PER_COLUMN = 42;
/** Standard Sefer Torah average width in Hebrew consonant units (including spaces) */
const TARGET_LINE_UNITS = 36;
/** Standard Setuma (closed paragraph) blank gap in consonant units (~9 letters) */
const SETUMA_GAP_UNITS = 9;

export interface ColumnWordToken {
  kind: 'word';
  id: string;
  chapter: number;
  verse: number;
  wordIndex: number;
  scrollText: string;
  fullText: string;
  units: number;
  parshaBreakAfter?: 'petucha' | 'setuma';
}

export interface ColumnGapToken {
  kind: 'setuma-gap';
  id: string;
  units: number;
}

export type RawColumnToken = ColumnWordToken | ColumnGapToken;

export interface RawAmudLine {
  lineNumber: number; // 1..42
  tokens: RawColumnToken[];
  /** True when the line ends normally (wrapped) and should be fully justified like a Sefer Torah */
  justified: boolean;
  /** True when the line is an intentional blank Petucha line */
  isBlankPetucha?: boolean;
}

export interface RawAmudColumn {
  columnNumber: number; // 1-indexed within the Sefer
  lines: RawAmudLine[];
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
}

export interface AnnotatedColumnWord extends ColumnWordToken {
  role: 'before' | 'reading' | 'after';
  readingVerseIndex: number | null;
  isReadingStart: boolean;
  isReadingEnd: boolean;
  aliyahStart?: {
    index: number;
    label: string;
    hebrewLabel: string;
  };
}

export type AnnotatedColumnToken = AnnotatedColumnWord | ColumnGapToken;

export interface AnnotatedAmudLine {
  lineNumber: number; // 1..42
  tokens: AnnotatedColumnToken[];
  justified: boolean;
  isBlankPetucha?: boolean;
  containsReadingStart: boolean;
  containsReadingEnd: boolean;
  containsReading: boolean;
  aliyahStarts: Array<{ index: number; label: string; hebrewLabel: string }>;
}

export interface AnnotatedAmudColumn {
  columnNumber: number;
  totalColumnsInBook: number;
  lines: AnnotatedAmudLine[];
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
  containsReadingStart: boolean;
  containsReadingEnd: boolean;
}

export interface SeferTorahColumnBundle {
  bookLabel: string;
  bookHebrewLabel: string;
  isAuthenticBookContext: boolean;
  totalColumnsInBook: number;
  columns: AnnotatedAmudColumn[];
  startColumnNumber: number;
  startColumnLocalIndex: number;
  startLineNumber: number; // 1..42
  startRef: string;
  endRef: string;
  /** Helpful visual landmark describing where on the line the reading starts */
  startLandmark: string;
}

const bookColumnsCache = new Map<string, RawAmudColumn[]>();

function countHebrewUnits(scrollWord: string): number {
  let units = 0;
  for (const ch of scrollWord) {
    if (ch === 'י' || ch === 'ו' || ch === 'ז' || ch === 'ן') {
      units += 0.65;
    } else if (ch === 'ם' || ch === 'ש' || ch === 'מ' || ch === 'ת') {
      units += 1.15;
    } else if (ch === ' ') {
      units += 0.9;
    } else {
      units += 1.0;
    }
  }
  return Math.max(1, units);
}

function paginateVersesIntoAmudim(verses: TorahVerse[]): RawAmudColumn[] {
  const columns: RawAmudColumn[] = [];
  let currentLines: RawAmudLine[] = [];
  let currentTokens: RawColumnToken[] = [];
  let currentUnits = 0;

  const pushColumnIfFull = () => {
    if (currentLines.length >= SEFER_TORAH_LINES_PER_COLUMN) {
      columns.push(finalizeRawColumn(columns.length + 1, currentLines));
      currentLines = [];
    }
  };

  const commitLine = (justified: boolean, isBlankPetucha = false) => {
    const lineNumber = currentLines.length + 1;
    currentLines.push({
      lineNumber,
      tokens: currentTokens,
      justified,
      isBlankPetucha,
    });
    currentTokens = [];
    currentUnits = 0;
    pushColumnIfFull();
  };

  for (let vIdx = 0; vIdx < verses.length; vIdx++) {
    const verse = verses[vIdx];
    const parsedWords = parseHebrewVerse(verse.hebrew);

    for (let wIdx = 0; wIdx < parsedWords.length; wIdx++) {
      const pw = parsedWords[wIdx];
      const scrollText = pw.scroll || stripToScroll(pw.full);
      if (!scrollText) continue;

      const wordUnits = countHebrewUnits(scrollText);
      const spaceBefore = currentTokens.length > 0 ? 1.05 : 0;

      if (currentTokens.length > 0 && currentUnits + spaceBefore + wordUnits > TARGET_LINE_UNITS) {
        commitLine(true);
      }

      const token: ColumnWordToken = {
        kind: 'word',
        id: `${verse.chapter}:${verse.verse}:${wIdx}`,
        chapter: verse.chapter,
        verse: verse.verse,
        wordIndex: wIdx,
        scrollText,
        fullText: pw.full,
        units: wordUnits,
        parshaBreakAfter: wIdx === parsedWords.length - 1 ? verse.parshaBreak : undefined,
      };

      currentTokens.push(token);
      currentUnits += (currentTokens.length > 1 ? 1.05 : 0) + wordUnits;
    }

    // Apply authentic Petucha / Setuma paragraph breaks after verse
    if (verse.parshaBreak === 'petucha') {
      const remainingUnits = TARGET_LINE_UNITS - currentUnits;
      // In a Sefer Torah, if less than ~9 letter-widths remain on the line,
      // finish the line justified and leave the entire NEXT line blank!
      if (remainingUnits < SETUMA_GAP_UNITS) {
        commitLine(true);
        // Only add a blank Petucha line if we're not right at the top of a new column
        if (currentLines.length > 0) {
          commitLine(false, true);
        }
      } else {
        // Enough room remains on the current line — leave rest of line open (unjustified)
        commitLine(false);
      }
    } else if (verse.parshaBreak === 'setuma') {
      const remainingUnits = TARGET_LINE_UNITS - currentUnits;
      if (remainingUnits >= SETUMA_GAP_UNITS + 6) {
        currentTokens.push({
          kind: 'setuma-gap',
          id: `setuma-${verse.chapter}:${verse.verse}`,
          units: SETUMA_GAP_UNITS,
        });
        currentUnits += SETUMA_GAP_UNITS;
      } else {
        // Not enough room to place a Setuma gap + words on this line: end line & indent next
        commitLine(remainingUnits < 6);
        currentTokens.push({
          kind: 'setuma-gap',
          id: `setuma-${verse.chapter}:${verse.verse}`,
          units: SETUMA_GAP_UNITS,
        });
        currentUnits += SETUMA_GAP_UNITS;
      }
    }
  }

  if (currentTokens.length > 0) {
    commitLine(false);
  }
  if (currentLines.length > 0) {
    columns.push(finalizeRawColumn(columns.length + 1, currentLines));
  }

  return columns;
}

function finalizeRawColumn(columnNumber: number, lines: RawAmudLine[]): RawAmudColumn {
  let startChapter = 1;
  let startVerse = 1;
  let endChapter = 1;
  let endVerse = 1;
  let foundFirst = false;

  for (const line of lines) {
    for (const tok of line.tokens) {
      if (tok.kind === 'word') {
        if (!foundFirst) {
          startChapter = tok.chapter;
          startVerse = tok.verse;
          foundFirst = true;
        }
        endChapter = tok.chapter;
        endVerse = tok.verse;
      }
    }
  }

  return {
    columnNumber,
    lines,
    startChapter,
    startVerse,
    endChapter,
    endVerse,
  };
}

function compareCoords(c1: number, v1: number, c2: number, v2: number): number {
  if (c1 !== c2) return c1 - c2;
  return v1 - v2;
}

async function getRawColumnsForTorahBook(book: ChumashBookName): Promise<RawAmudColumn[]> {
  const cached = bookColumnsCache.get(book);
  if (cached) return cached;

  const meta = getBookMetaByName(book);
  const payload = await loadBookData(meta.key);
  const allVerses: TorahVerse[] = [];

  for (let chIdx = 0; chIdx < payload.chapters.length; chIdx++) {
    const chVerses = payload.chapters[chIdx];
    if (!Array.isArray(chVerses)) continue;
    for (let vIdx = 0; vIdx < chVerses.length; vIdx++) {
      const raw = chVerses[vIdx];
      if (!raw) continue;
      const hebrew = Array.isArray(raw) ? raw[0] : raw;
      const brk = Array.isArray(raw) ? raw[1] : undefined;
      allVerses.push({
        chapter: chIdx + 1,
        verse: vIdx + 1,
        hebrew,
        parshaBreak: brk === 'p' ? 'petucha' : brk === 's' ? 'setuma' : undefined,
      });
    }
  }

  const columns = paginateVersesIntoAmudim(allVerses);
  bookColumnsCache.set(book, columns);
  return columns;
}

/**
 * Builds the full Sefer Torah column (42-line Amud) layout containing `activeReading`,
 * complete with preceding & following context verses on the parchment, start/end markers,
 * and Aliyah start indicators so the reader can immediately locate their passage.
 */
export async function buildSeferTorahColumnBundle(
  activeReading: TorahReading,
  rangeLimit: { start: number; end: number } | null = null
): Promise<SeferTorahColumnBundle> {
  const startIdx = rangeLimit
    ? Math.max(0, Math.min(rangeLimit.start, activeReading.verses.length - 1))
    : 0;
  const endIdx = rangeLimit
    ? Math.max(startIdx, Math.min(rangeLimit.end, activeReading.verses.length - 1))
    : Math.max(0, activeReading.verses.length - 1);

  const sliceVerses = activeReading.verses.slice(startIdx, endIdx + 1);
  const firstVerse = sliceVerses[0] ?? activeReading.verses[0];
  const lastVerse = sliceVerses[sliceVerses.length - 1] ?? firstVerse;

  // Map chapter:verse -> index in activeReading.verses for instant bidirectional sync
  const readingIndexByCoord = new Map<string, number>();
  for (let i = startIdx; i <= endIdx; i++) {
    const v = activeReading.verses[i];
    if (v) {
      readingIndexByCoord.set(`${v.chapter}:${v.verse}`, i);
    }
  }

  const torahBook: ChumashBookName | null = isTorahBook(activeReading.book)
    ? activeReading.book
    : null;
  let rawColumns: RawAmudColumn[];
  let bookLabel = activeReading.title;
  let bookHebrewLabel = activeReading.hebrewTitle;

  if (torahBook && firstVerse && lastVerse) {
    const meta = getBookMetaByName(torahBook);
    bookLabel = `Sefer ${meta.book} (${meta.englishName})`;
    bookHebrewLabel = `ספר ${meta.hebrewName}`;
    rawColumns = await getRawColumnsForTorahBook(torahBook);
  } else {
    rawColumns = paginateVersesIntoAmudim(activeReading.verses);
  }

  const startCh = firstVerse?.chapter ?? 1;
  const startV = firstVerse?.verse ?? 1;
  const endCh = lastVerse?.chapter ?? startCh;
  const endV = lastVerse?.verse ?? startV;

  // Select all columns overlapping [startCh:startV .. endCh:endV]
  const matchingColumns = rawColumns.filter((col) => {
    const colEndsBeforeStart = compareCoords(col.endChapter, col.endVerse, startCh, startV) < 0;
    const colStartsAfterEnd = compareCoords(col.startChapter, col.startVerse, endCh, endV) > 0;
    return !colEndsBeforeStart && !colStartsAfterEnd;
  });

  const targetRawColumns = matchingColumns.length > 0 ? matchingColumns : rawColumns.slice(0, 1);

  let startColumnNumber = targetRawColumns[0]?.columnNumber ?? 1;
  let startColumnLocalIndex = 0;
  let startLineNumber = 1;
  let startLandmark = 'Line 1 · Top of column';

  const annotatedColumns: AnnotatedAmudColumn[] = targetRawColumns.map((col, localColIdx) => {
    let colHasStart = false;
    let colHasEnd = false;

    const annotatedLines: AnnotatedAmudLine[] = col.lines.map((line, lineArrIdx) => {
      let lineHasStart = false;
      let lineHasEnd = false;
      let lineHasReading = false;
      const aliyahStarts: Array<{ index: number; label: string; hebrewLabel: string }> = [];

      const annotatedTokens: AnnotatedColumnToken[] = line.tokens.map((tok, tokIdx) => {
        if (tok.kind === 'setuma-gap') return tok;

        const coordKey = `${tok.chapter}:${tok.verse}`;
        const cmpStart = compareCoords(tok.chapter, tok.verse, startCh, startV);
        const cmpEnd = compareCoords(tok.chapter, tok.verse, endCh, endV);

        let role: 'before' | 'reading' | 'after' = 'reading';
        if (cmpStart < 0) {
          role = 'before';
        } else if (cmpEnd > 0) {
          role = 'after';
        } else if (readingIndexByCoord.size > 0 && !readingIndexByCoord.has(coordKey)) {
          // Handles non-contiguous curated readings (e.g. Bereshit 1:1-13 + 2:1-3)
          role = 'before';
        }

        const isReadingStart =
          role === 'reading' &&
          tok.chapter === startCh &&
          tok.verse === startV &&
          tok.wordIndex === 0;

        // Determine last word of the last verse in reading
        const isLastVerseInReading =
          role === 'reading' && tok.chapter === endCh && tok.verse === endV;
        let isReadingEnd = false;
        if (isLastVerseInReading) {
          // Check if next word token in this line or subsequent lines belongs to the same verse
          const nextWordInLine = line.tokens
            .slice(tokIdx + 1)
            .find((t): t is ColumnWordToken => t.kind === 'word');
          if (nextWordInLine) {
            isReadingEnd =
              nextWordInLine.chapter !== endCh || nextWordInLine.verse !== endV;
          } else {
            const nextLineFirstWord = col.lines
              .slice(lineArrIdx + 1)
              .flatMap((l) => l.tokens)
              .find((t): t is ColumnWordToken => t.kind === 'word');
            if (nextLineFirstWord) {
              isReadingEnd =
                nextLineFirstWord.chapter !== endCh || nextLineFirstWord.verse !== endV;
            } else {
              isReadingEnd = true;
            }
          }
        }

        let aliyahStart: { index: number; label: string; hebrewLabel: string } | undefined;
        if (torahBook && role === 'reading' && tok.wordIndex === 0) {
          const aliyahMatch = getAliyahStartingAt(torahBook, tok.chapter, tok.verse);
          if (aliyahMatch) {
            aliyahStart = {
              index: aliyahMatch.aliyahIndex,
              label: aliyahMatch.label,
              hebrewLabel: aliyahMatch.hebrewLabel,
            };
            aliyahStarts.push(aliyahStart);
          }
        }

        if (role === 'reading') lineHasReading = true;
        if (isReadingStart) {
          lineHasStart = true;
          colHasStart = true;
          startColumnNumber = col.columnNumber;
          startColumnLocalIndex = localColIdx;
          startLineNumber = line.lineNumber;

          // Build a helpful spatial landmark for the reader
          const prevTok = tokIdx > 0 ? line.tokens[tokIdx - 1] : null;
          const prevLine = lineArrIdx > 0 ? col.lines[lineArrIdx - 1] : null;
          if (line.lineNumber === 1 && tokIdx === 0) {
            startLandmark = 'Top of Amud (Line 1, start of line)';
          } else if (prevTok?.kind === 'setuma-gap') {
            startLandmark = `Line ${line.lineNumber} of ${SEFER_TORAH_LINES_PER_COLUMN} · immediately after a Setuma (closed) break`;
          } else if (tokIdx === 0 && prevLine?.isBlankPetucha) {
            startLandmark = `Line ${line.lineNumber} of ${SEFER_TORAH_LINES_PER_COLUMN} · start of line after blank Petucha line`;
          } else if (tokIdx === 0 && prevLine && !prevLine.justified) {
            startLandmark = `Line ${line.lineNumber} of ${SEFER_TORAH_LINES_PER_COLUMN} · start of line after Petucha break`;
          } else if (tokIdx === 0) {
            startLandmark = `Line ${line.lineNumber} of ${SEFER_TORAH_LINES_PER_COLUMN} · right edge (start of line)`;
          } else if (prevTok?.kind === 'word') {
            startLandmark = `Line ${line.lineNumber} of ${SEFER_TORAH_LINES_PER_COLUMN} · mid-line right after "${prevTok.scrollText}"`;
          } else {
            startLandmark = `Line ${line.lineNumber} of ${SEFER_TORAH_LINES_PER_COLUMN}`;
          }
        }
        if (isReadingEnd) {
          lineHasEnd = true;
          colHasEnd = true;
        }

        return {
          ...tok,
          role,
          readingVerseIndex: readingIndexByCoord.get(coordKey) ?? null,
          isReadingStart,
          isReadingEnd,
          aliyahStart,
        };
      });

      return {
        lineNumber: line.lineNumber,
        tokens: annotatedTokens,
        justified: line.justified,
        isBlankPetucha: line.isBlankPetucha,
        containsReadingStart: lineHasStart,
        containsReadingEnd: lineHasEnd,
        containsReading: lineHasReading,
        aliyahStarts,
      };
    });

    return {
      columnNumber: col.columnNumber,
      totalColumnsInBook: rawColumns.length,
      lines: annotatedLines,
      startChapter: col.startChapter,
      startVerse: col.startVerse,
      endChapter: col.endChapter,
      endVerse: col.endVerse,
      containsReadingStart: colHasStart,
      containsReadingEnd: colHasEnd,
    };
  });

  const bookPrefix = torahBook ? torahBook : activeReading.title;
  return {
    bookLabel,
    bookHebrewLabel,
    isAuthenticBookContext: torahBook !== null,
    totalColumnsInBook: rawColumns.length,
    columns: annotatedColumns,
    startColumnNumber,
    startColumnLocalIndex,
    startLineNumber,
    startRef: `${bookPrefix} ${startCh}:${startV}`,
    endRef: `${bookPrefix} ${endCh}:${endV}`,
    startLandmark,
  };
}
