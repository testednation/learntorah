import { TorahReading, TorahVerse } from '../types/torah';

interface SefariaV3Version {
  language?: string;
  versionTitle?: string;
  text?: string | string[] | string[][];
}

interface SefariaV3Response {
  ref?: string;
  heRef?: string;
  sections?: number[];
  toSections?: number[];
  versions?: SefariaV3Version[];
  error?: string;
}

function cleanSefariaHtml(raw: string): { text: string; parshaBreak?: 'petucha' | 'setuma' } {
  let parshaBreak: 'petucha' | 'setuma' | undefined;
  if (/\{פ\}|\(פ\)|<span[^>]*class="mam-spi-pe"[^>]*>/.test(raw)) {
    parshaBreak = 'petucha';
  } else if (/\{ס\}|\(ס\)|<span[^>]*class="mam-spi-samekh"[^>]*>/.test(raw)) {
    parshaBreak = 'setuma';
  }

  const cleaned = raw
    // remove footnote tags and their contents
    .replace(/<sup[^>]*class="footnote-marker"[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<i[^>]*class="footnote"[^>]*>[\s\S]*?<\/i>/gi, '')
    // remove inline parsha markers
    .replace(/\{[פס]\}/g, '')
    .replace(/<span[^>]*class="mam-spi-(?:pe|samekh)"[^>]*>[\s\S]*?<\/span>/gi, '')
    // strip remaining HTML tags
    .replace(/<[^>]+>/g, '')
    // decode common HTML entities
    .replace(/&nbsp;/g, ' ')
    .replace(/&thinsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    // remove stray ketiv/qere parentheses artifacts if empty
    .replace(/\s+/g, ' ')
    .trim();

  return { text: cleaned, parshaBreak };
}

function detectBook(ref: string): TorahReading['book'] {
  const lower = ref.toLowerCase();
  if (lower.startsWith('genesis') || lower.startsWith('bereshit')) return 'Bereshit';
  if (lower.startsWith('exodus') || lower.startsWith('shemot')) return 'Shemot';
  if (lower.startsWith('leviticus') || lower.startsWith('vayikra')) return 'Vayikra';
  if (lower.startsWith('numbers') || lower.startsWith('bamidbar')) return 'Bamidbar';
  if (lower.startsWith('deuteronomy') || lower.startsWith('devarim')) return 'Devarim';
  return 'Custom';
}

export async function fetchReadingFromSefaria(
  sefariaRef: string,
  customTitle?: string,
  customHebrewTitle?: string
): Promise<TorahReading> {
  const cleanRef = sefariaRef.trim();
  if (!cleanRef) {
    throw new Error('Please enter a Torah reference (for example, Genesis 22:1-19).');
  }

  const url = `https://www.sefaria.org/api/v3/texts/${encodeURIComponent(cleanRef)}?version=hebrew`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Could not fetch "${cleanRef}" from Sefaria (status ${response.status}). Check the reference format.`);
  }

  const data = (await response.json()) as SefariaV3Response;
  if (data.error) {
    throw new Error(data.error);
  }

  const versions = data.versions ?? [];
  // Prefer a version containing cantillation marks (U+0591-U+05AF)
  const hebrewVersion =
    versions.find((v) => {
      const sample = JSON.stringify(v.text ?? '');
      return /[\u0591-\u05AF]/.test(sample);
    }) ?? versions[0];

  if (!hebrewVersion || !hebrewVersion.text) {
    throw new Error(`No Hebrew cantillated text found for "${cleanRef}".`);
  }

  const startChapter = data.sections?.[0] ?? 1;
  const startVerse = data.sections?.[1] ?? 1;
  const rawText = hebrewVersion.text;
  const verses: TorahVerse[] = [];

  if (typeof rawText === 'string') {
    const cleaned = cleanSefariaHtml(rawText);
    if (cleaned.text) {
      verses.push({
        chapter: startChapter,
        verse: startVerse,
        hebrew: cleaned.text,
        parshaBreak: cleaned.parshaBreak,
      });
    }
  } else if (Array.isArray(rawText) && rawText.length > 0 && typeof rawText[0] === 'string') {
    (rawText as string[]).forEach((line, idx) => {
      const cleaned = cleanSefariaHtml(line);
      if (cleaned.text) {
        verses.push({
          chapter: startChapter,
          verse: startVerse + idx,
          hebrew: cleaned.text,
          parshaBreak: cleaned.parshaBreak,
        });
      }
    });
  } else if (Array.isArray(rawText)) {
    (rawText as string[][]).forEach((chapterLines, chOffset) => {
      if (!Array.isArray(chapterLines)) return;
      const chapterNum = startChapter + chOffset;
      const verseBase = chOffset === 0 ? startVerse : 1;
      chapterLines.forEach((line, vOffset) => {
        const cleaned = cleanSefariaHtml(String(line ?? ''));
        if (cleaned.text) {
          verses.push({
            chapter: chapterNum,
            verse: verseBase + vOffset,
            hebrew: cleaned.text,
            parshaBreak: cleaned.parshaBreak,
          });
        }
      });
    });
  }

  if (verses.length === 0) {
    throw new Error(`No verses could be parsed for "${cleanRef}".`);
  }

  const normalizedId = `sefaria-${cleanRef.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return {
    id: normalizedId,
    title: customTitle || data.ref || cleanRef,
    hebrewTitle: customHebrewTitle || data.heRef || cleanRef,
    book: detectBook(data.ref || cleanRef),
    subtitle: `${data.ref || cleanRef} · ${verses.length} verses · Cached offline`,
    sefariaRef: data.ref || cleanRef,
    source: 'sefaria',
    cachedAt: new Date().toISOString(),
    verses,
  };
}
