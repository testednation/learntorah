import JSZip from 'jszip';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { ParshaCatalogEntry, ScrollFont, TorahVerse } from '../types/torah';
import {
  annotateIshMatzliach,
  stripToScroll,
  stripToTropeOnly,
  stripToVowelsOnly,
  toHebrewNumeral,
} from './hebrewParser';
import {
  CHUMASH_BOOKS,
  ChumashBookKey,
  ChumashBookMeta,
  getAliyahStartingAt,
  loadBookData,
  parseTorahRef,
} from './wholeTorah';

export type ExportScope = 'whole-torah' | ChumashBookKey;

export interface TorahExportOptions {
  scope: ExportScope;
  scrollFont: ScrollFont;
  layout: 'tikkun' | 'study';
  includeNikud: boolean;
  includeTropes: boolean;
  includeAliyot: boolean;
  highlightBegedkefet: boolean;
  swapColumns: boolean;
  hideBoxes: boolean;
  justifyTikkun: boolean;
  includeVerseNumbers: boolean;
}

export interface ExportParshaSection {
  parsha: ParshaCatalogEntry;
  bookMeta: ChumashBookMeta;
  verses: TorahVerse[];
}

export interface LoadedTorahExportBundle {
  title: string;
  hebrewTitle: string;
  scope: ExportScope;
  totalVerses: number;
  books: ChumashBookMeta[];
  sections: ExportParshaSection[];
}

const FONT_FILE_MAP: Record<
  ScrollFont,
  { path: string; fileName: string; family: string; sizeAdjust: string }
> = {
  stam: {
    path: '/fonts/SoferStamAshkenaz.ttf',
    fileName: 'SoferStamAshkenaz.ttf',
    family: 'SoferStamAshkenaz',
    sizeAdjust: '108%',
  },
  arizal: {
    path: '/fonts/ShlomoSemiStam.ttf',
    fileName: 'ShlomoSemiStam.ttf',
    family: 'ShlomoSemiStam',
    sizeAdjust: '118%',
  },
  sepharadi: {
    path: '/fonts/SoferStamSefarad.ttf',
    fileName: 'SoferStamSefarad.ttf',
    family: 'SoferStamSefarad',
    sizeAdjust: '106%',
  },
  yemenite: {
    path: '/fonts/KeterAramTsova.ttf',
    fileName: 'KeterAramTsova.ttf',
    family: 'KeterAramTsova',
    sizeAdjust: '106%',
  },
  'taamey-ashkenaz': {
    path: '/fonts/TaameyAshkenaz-Medium.ttf',
    fileName: 'TaameyAshkenaz-Medium.ttf',
    family: 'TaameyAshkenaz',
    sizeAdjust: '104%',
  },
  vilna: {
    path: '/fonts/VilnaSofer.ttf',
    fileName: 'VilnaSofer.ttf',
    family: 'VilnaSofer',
    sizeAdjust: '105%',
  },
  shofar: {
    path: '/fonts/ShofarRegular.ttf',
    fileName: 'ShofarRegular.ttf',
    family: 'ShofarRegular',
    sizeAdjust: '104%',
  },
  rashi: {
    path: '/fonts/MekorotRashi.ttf',
    fileName: 'MekorotRashi.ttf',
    family: 'MekorotRashi',
    sizeAdjust: '104%',
  },
  classic: {
    path: '/fonts/TaameyFrankCLM-Medium.ttf',
    fileName: 'TaameyFrankCLM-Medium.ttf',
    family: 'TaameyFrankCLM',
    sizeAdjust: '102%',
  },
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonForScriptTag(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function fetchFontBuffer(path: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function formatStudyHebrew(raw: string, opts: Pick<TorahExportOptions, 'includeNikud' | 'includeTropes'>): string {
  if (opts.includeNikud && opts.includeTropes) return raw;
  if (opts.includeNikud && !opts.includeTropes) return stripToVowelsOnly(raw);
  if (!opts.includeNikud && opts.includeTropes) return stripToTropeOnly(raw);
  return stripToScroll(raw);
}

function renderBegedkefetHtml(text: string, highlightBegedkefet: boolean): string {
  if (!highlightBegedkefet) return escapeXml(text);
  const clusters = annotateIshMatzliach(text);
  let out = '';
  for (const c of clusters) {
    if (c.begedkefetHard) {
      out += `<span class="bg-hard">${escapeXml(c.text)}</span>`;
    } else {
      out += escapeXml(c.text);
    }
  }
  return out;
}

/**
 * Loads the complete Torah (all 5 books, 54 Parshiyot, 5,846 verses) or a single Chumash book
 * directly from the offline bundled `/torah/*.json` files.
 */
export async function loadTorahExportBundle(
  scope: ExportScope,
  onProgress?: (pct: number, label: string) => void
): Promise<LoadedTorahExportBundle> {
  const targetBooks =
    scope === 'whole-torah'
      ? CHUMASH_BOOKS
      : CHUMASH_BOOKS.filter((b) => b.key === scope);

  const sections: ExportParshaSection[] = [];
  let totalVerses = 0;

  for (let bIdx = 0; bIdx < targetBooks.length; bIdx++) {
    const bookMeta = targetBooks[bIdx];
    onProgress?.(
      Math.round(((bIdx + 0.2) / targetBooks.length) * 40),
      `Loading Sefer ${bookMeta.book} (${bookMeta.englishName})...`
    );
    const payload = await loadBookData(bookMeta.key);
    const bookParshiyot = PARSHA_CATALOG.filter((p) => p.book === bookMeta.book);

    for (const parsha of bookParshiyot) {
      const range = parseTorahRef(parsha.ref);
      if (!range) continue;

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
          verses.push({
            chapter: ch,
            verse: v,
            hebrew,
            parshaBreak: brk === 'p' ? 'petucha' : brk === 's' ? 'setuma' : undefined,
          });
        }
      }

      totalVerses += verses.length;
      sections.push({ parsha, bookMeta, verses });
    }
  }

  const title =
    scope === 'whole-torah'
      ? 'Chamisha Chumshei Torah — Complete Tikun Korim'
      : `Sefer ${targetBooks[0].book} (${targetBooks[0].englishName}) — Tikun Korim`;
  const hebrewTitle =
    scope === 'whole-torah'
      ? 'חֲמִשָּׁה חוּמְשֵׁי תוֹרָה — תִּקּוּן קוֹרְאִים'
      : `סֵפֶר ${targetBooks[0].hebrewName} — תִּקּוּן קוֹרְאִים`;

  return {
    title,
    hebrewTitle,
    scope,
    totalVerses,
    books: targetBooks,
    sections,
  };
}

/**
 * Generates and downloads a valid, self-contained EPUB 3.0 e-book of the Whole Torah
 * (or selected Chumash book) with embedded Hebrew TTF font, RTL progression,
 * 54 Parsha chapters, 378 Aliyah markers, and side-by-side Tikkun columns.
 */
export async function exportWholeTorahEpub(
  options: TorahExportOptions,
  onProgress?: (pct: number, label: string) => void
): Promise<void> {
  const bundle = await loadTorahExportBundle(options.scope, onProgress);
  const fontInfo = FONT_FILE_MAP[options.scrollFont];

  onProgress?.(45, `Embedding ${fontInfo.family} Hebrew font...`);
  const fontBuffer = await fetchFontBuffer(fontInfo.path);

  const zip = new JSZip();
  // EPUB spec requires `mimetype` first and uncompressed (STORE)
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  if (fontBuffer) {
    zip.file(`OEBPS/fonts/${fontInfo.fileName}`, fontBuffer);
  }

  const alignRule = options.justifyTikkun ? 'justify' : 'right';
  const rowBorder = options.hideBoxes ? 'none' : '1px solid #E4DCCB';
  const spineBorder = options.hideBoxes ? 'none' : '1px solid #D6D0C4';

  zip.file(
    'OEBPS/styles.css',
    `${
      fontBuffer
        ? `@font-face {
  font-family: 'TorahHebrew';
  src: url('fonts/${fontInfo.fileName}') format('truetype');
  font-weight: normal;
  font-style: normal;
}\n`
        : ''
    }
body {
  font-family: 'TorahHebrew', 'SBL Hebrew', 'Frank Ruhl Libre', serif;
  color: #141210;
  background-color: #FAF7F0;
  margin: 0.7em;
  line-height: 1.9;
}
.title-page {
  text-align: center;
  padding: 3em 1em;
}
.title-he {
  font-size: 2em;
  margin-bottom: 0.4em;
  color: #1C1917;
}
.title-en {
  font-family: Georgia, serif;
  font-size: 1.25em;
  color: #44403C;
  margin-bottom: 0.6em;
}
.title-meta {
  font-family: sans-serif;
  font-size: 0.85em;
  color: #696054;
}
.parsha-header {
  border-bottom: 2px solid #1C1917;
  padding-bottom: 0.5em;
  margin-bottom: 1em;
  text-align: center;
}
.parsha-he {
  font-size: 1.75em;
  margin: 0;
}
.parsha-en {
  font-family: Georgia, serif;
  font-size: 0.95em;
  color: #57534E;
  margin: 0.25em 0 0 0;
}
.aliyah-banner {
  background-color: #F3EDE1;
  border-top: 1px solid #D6CCB8;
  border-bottom: 1px solid #D6CCB8;
  padding: 0.35em 0.6em;
  margin: 0.9em 0 0.4em 0;
  font-size: 0.85em;
  color: #854D0E;
  display: flex;
  justify-content: space-between;
}
.tikkun-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.tikkun-row td {
  vertical-align: top;
  padding: 0.45em 0.5em;
  border-bottom: ${rowBorder};
}
.col-hebrew {
  width: 47%;
  direction: rtl;
  text-align: ${alignRule};
  font-size: 1.25em;
  line-height: 2.05;
}
.col-spine {
  width: 6%;
  text-align: center;
  font-size: 0.72em;
  color: #696054;
  border-left: ${spineBorder};
  border-right: ${spineBorder};
  padding: 0.45em 0.15em;
}
.study-verse {
  direction: rtl;
  text-align: ${alignRule};
  font-size: 1.3em;
  line-height: 2.1;
  padding: 0.45em 0;
  border-bottom: ${rowBorder};
}
.vnum {
  font-size: 0.68em;
  color: #696054;
  margin-left: 0.35em;
}
.parsha-break {
  font-family: sans-serif;
  font-size: 0.72em;
  color: #9A6B26;
  margin-right: 0.35em;
}
.bg-hard {
  background-color: rgba(154, 107, 38, 0.16);
  border-radius: 3px;
}
nav ol {
  list-style: none;
  padding-right: 1em;
  direction: rtl;
}
nav li {
  margin: 0.35em 0;
}
nav a {
  color: #1E3A8A;
  text-decoration: none;
}
`
  );

  // Cover / Title page
  zip.file(
    'OEBPS/title.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="he" lang="he" dir="rtl">
<head>
  <meta charset="UTF-8"/>
  <title>${escapeXml(bundle.title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <div class="title-page">
    <div class="title-he">${escapeXml(bundle.hebrewTitle)}</div>
    <div class="title-en" dir="ltr">${escapeXml(bundle.title)}</div>
    <div class="title-meta" dir="ltr">
      ${bundle.sections.length} Parshiyot · ${bundle.totalVerses.toLocaleString()} Verses · ${
        options.layout === 'tikkun' ? 'Two-Column Tikkun Korim' : 'Vocalized Study Edition'
      }
    </div>
    <div class="title-meta" dir="ltr" style="margin-top:0.8em;">
      Generated offline by Tikun Korim Practice Studio
    </div>
  </div>
</body>
</html>`
  );

  const manifestItems: string[] = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
    `<item id="css" href="styles.css" media-type="text/css"/>`,
    `<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>`,
  ];
  if (fontBuffer) {
    manifestItems.push(
      `<item id="hebrew-font" href="fonts/${escapeXml(fontInfo.fileName)}" media-type="font/ttf"/>`
    );
  }

  const spineItems: string[] = [`<itemref idref="title"/>`];
  const navLinks: string[] = [];
  const ncxPoints: string[] = [
    `<navPoint id="np-title" playOrder="1">
      <navLabel><text>${escapeXml(bundle.title)}</text></navLabel>
      <content src="title.xhtml"/>
    </navPoint>`,
  ];

  // Generate 1 XHTML chapter per Parsha
  for (let idx = 0; idx < bundle.sections.length; idx++) {
    const section = bundle.sections[idx];
    const fileId = `parsha-${String(idx + 1).padStart(2, '0')}`;
    const fileName = `${fileId}.xhtml`;

    if (idx % 4 === 0) {
      const pct = 50 + Math.round(((idx + 1) / bundle.sections.length) * 35);
      onProgress?.(pct, `Typesetting Parashat ${section.parsha.name}...`);
    }

    let bodyContent = '';
    if (options.layout === 'tikkun') {
      let tableOpen = false;
      const openTable = () => {
        if (!tableOpen) {
          bodyContent += `<table class="tikkun-table" dir="ltr"><tbody>`;
          tableOpen = true;
        }
      };
      const closeTable = () => {
        if (tableOpen) {
          bodyContent += `</tbody></table>`;
          tableOpen = false;
        }
      };

      for (const verse of section.verses) {
        const aliyah = options.includeAliyot
          ? getAliyahStartingAt(section.bookMeta.book, verse.chapter, verse.verse)
          : null;
        if (aliyah) {
          closeTable();
          bodyContent += `<div class="aliyah-banner" dir="rtl"><span>${escapeXml(
            aliyah.hebrewLabel
          )}</span><span dir="ltr">${escapeXml(aliyah.label)} (${verse.chapter}:${
            verse.verse
          })</span></div>`;
        }
        openTable();
        const studyRaw = formatStudyHebrew(verse.hebrew, options);
        const studyHtml = renderBegedkefetHtml(
          studyRaw,
          options.highlightBegedkefet && options.includeNikud
        );
        const scrollHtml = escapeXml(stripToScroll(verse.hebrew));
        const brkHtml = verse.parshaBreak
          ? `<span class="parsha-break">${verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}</span>`
          : '';
        const spineHtml = options.includeVerseNumbers
          ? escapeXml(toHebrewNumeral(verse.verse))
          : '';

        const studyTd = `<td class="col-hebrew">${studyHtml}${brkHtml}</td>`;
        const scrollTd = `<td class="col-hebrew">${scrollHtml}${brkHtml}</td>`;
        const spineTd = `<td class="col-spine">${spineHtml}</td>`;

        bodyContent += options.swapColumns
          ? `<tr class="tikkun-row">${scrollTd}${spineTd}${studyTd}</tr>`
          : `<tr class="tikkun-row">${studyTd}${spineTd}${scrollTd}</tr>`;
      }
      closeTable();
    } else {
      for (const verse of section.verses) {
        const aliyah = options.includeAliyot
          ? getAliyahStartingAt(section.bookMeta.book, verse.chapter, verse.verse)
          : null;
        if (aliyah) {
          bodyContent += `<div class="aliyah-banner" dir="rtl"><span>${escapeXml(
            aliyah.hebrewLabel
          )}</span><span dir="ltr">${escapeXml(aliyah.label)} (${verse.chapter}:${
            verse.verse
          })</span></div>`;
        }
        const studyRaw = formatStudyHebrew(verse.hebrew, options);
        const studyHtml = renderBegedkefetHtml(
          studyRaw,
          options.highlightBegedkefet && options.includeNikud
        );
        const vNumHtml = options.includeVerseNumbers
          ? `<span class="vnum">(${escapeXml(toHebrewNumeral(verse.verse))})</span>`
          : '';
        const brkHtml = verse.parshaBreak
          ? `<span class="parsha-break">${verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}</span>`
          : '';
        bodyContent += `<div class="study-verse">${vNumHtml}${studyHtml}${brkHtml}</div>`;
      }
    }

    zip.file(
      `OEBPS/${fileName}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="he" lang="he" dir="rtl">
<head>
  <meta charset="UTF-8"/>
  <title>Parashat ${escapeXml(section.parsha.name)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <div class="parsha-header">
    <h1 class="parsha-he">פָּרָשַׁת ${escapeXml(section.parsha.hebrewName)}</h1>
    <p class="parsha-en" dir="ltr">Parashat ${escapeXml(section.parsha.name)} · ${escapeXml(
      section.parsha.ref
    )} · Sefer ${escapeXml(section.bookMeta.book)}</p>
  </div>
  ${bodyContent}
</body>
</html>`
    );

    manifestItems.push(
      `<item id="${fileId}" href="${fileName}" media-type="application/xhtml+xml"/>`
    );
    spineItems.push(`<itemref idref="${fileId}"/>`);
    navLinks.push(
      `<li><a href="${fileName}">פָּרָשַׁת ${escapeXml(
        section.parsha.hebrewName
      )} — ${escapeXml(section.parsha.name)} (${escapeXml(section.parsha.ref)})</a></li>`
    );
    ncxPoints.push(
      `<navPoint id="np-${fileId}" playOrder="${idx + 2}">
      <navLabel><text>${escapeXml(section.parsha.hebrewName)} — Parashat ${escapeXml(
        section.parsha.name
      )}</text></navLabel>
      <content src="${fileName}"/>
    </navPoint>`
    );
  }

  zip.file(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="he" lang="he" dir="rtl">
<head>
  <meta charset="UTF-8"/>
  <title>Table of Contents</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>תּוֹכֶן הָעִנְיָנִים · Parshiyot</h1>
    <ol>
      ${navLinks.join('\n      ')}
    </ol>
  </nav>
</body>
</html>`
  );

  const bookUuid = `urn:uuid:tikun-korim-${options.scope}-2026`;
  const modifiedIso = new Date().toISOString().replace(/\.\d+Z$/, 'Z');

  zip.file(
    'OEBPS/toc.ncx',
    `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="${bookUuid}"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${escapeXml(bundle.title)}</text></docTitle>
  <navMap>
    ${ncxPoints.join('\n    ')}
  </navMap>
</ncx>`
  );

  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="BookId" xml:lang="he">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="BookId">${bookUuid}</dc:identifier>
    <dc:title>${escapeXml(bundle.title)}</dc:title>
    <dc:language>he</dc:language>
    <dc:creator>Tikun Korim Practice Studio</dc:creator>
    <meta property="dcterms:modified">${modifiedIso}</meta>
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine toc="ncx" page-progression-direction="rtl">
    ${spineItems.join('\n    ')}
  </spine>
</package>`
  );

  onProgress?.(90, 'Compressing EPUB archive...');
  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const filename =
    options.scope === 'whole-torah'
      ? `tikun-korim-whole-torah-${options.scrollFont}.epub`
      : `tikun-korim-${options.scope}-${options.scrollFont}.epub`;

  triggerBlobDownload(blob, filename);
  onProgress?.(100, 'EPUB downloaded!');
}

/**
 * Generates a self-contained interactive HTML reader template.
 * Used both for single-file offline HTML (with embedded JSON + base64 font)
 * and for the deployable static site ZIP (loading `/torah/*.json` & `/fonts/*.ttf`).
 */
function buildStandaloneReaderHtml(params: {
  mode: 'single-file' | 'site-bundle';
  embeddedDataJson?: string;
  embeddedFontBase64?: string;
  defaultFont: ScrollFont;
  defaultOptions: TorahExportOptions;
}): string {
  const { mode, embeddedDataJson, embeddedFontBase64, defaultFont, defaultOptions } = params;
  const fontInfo = FONT_FILE_MAP[defaultFont];

  const allFontClasses =
    '.font-stam, .font-arizal, .font-sepharadi, .font-yemenite, .font-taamey-ashkenaz, .font-vilna, .font-shofar, .font-rashi, .font-classic';

  const fontCss =
    mode === 'single-file'
      ? embeddedFontBase64
        ? `@font-face { font-family: 'EmbeddedTorahFont'; src: url('data:font/ttf;base64,${embeddedFontBase64}') format('truetype'); font-display: swap; size-adjust: ${fontInfo.sizeAdjust}; }
${allFontClasses} { font-family: 'EmbeddedTorahFont', 'SBL Hebrew', 'Frank Ruhl Libre', serif; letter-spacing: 0.035em; }`
        : `${allFontClasses} { font-family: 'SBL Hebrew', 'Frank Ruhl Libre', serif; }`
      : `@font-face { font-family: 'SoferStamAshkenaz'; src: url('./fonts/SoferStamAshkenaz.ttf') format('truetype'); font-display: swap; size-adjust: 108%; }
@font-face { font-family: 'ShlomoSemiStam'; src: url('./fonts/ShlomoSemiStam.ttf') format('truetype'); font-display: swap; size-adjust: 118%; }
@font-face { font-family: 'SoferStamSefarad'; src: url('./fonts/SoferStamSefarad.ttf') format('truetype'); font-display: swap; size-adjust: 106%; }
@font-face { font-family: 'KeterAramTsova'; src: url('./fonts/KeterAramTsova.ttf') format('truetype'); font-display: swap; size-adjust: 106%; }
@font-face { font-family: 'TaameyAshkenaz'; src: url('./fonts/TaameyAshkenaz-Medium.ttf') format('truetype'); font-display: swap; size-adjust: 104%; }
@font-face { font-family: 'VilnaSofer'; src: url('./fonts/VilnaSofer.ttf') format('truetype'); font-display: swap; size-adjust: 105%; }
@font-face { font-family: 'ShofarRegular'; src: url('./fonts/ShofarRegular.ttf') format('truetype'); font-display: swap; size-adjust: 104%; }
@font-face { font-family: 'MekorotRashi'; src: url('./fonts/MekorotRashi.ttf') format('truetype'); font-display: swap; size-adjust: 104%; }
@font-face { font-family: 'TaameyFrankCLM'; src: url('./fonts/TaameyFrankCLM-Medium.ttf') format('truetype'); font-display: swap; size-adjust: 102%; }
.font-stam { font-family: 'SoferStamAshkenaz', 'TaameyFrankCLM', serif; letter-spacing: 0.04em; }
.font-arizal { font-family: 'ShlomoSemiStam', 'SoferStamAshkenaz', serif; letter-spacing: 0.045em; }
.font-sepharadi { font-family: 'SoferStamSefarad', 'TaameyFrankCLM', serif; letter-spacing: 0.03em; }
.font-yemenite { font-family: 'KeterAramTsova', 'TaameyFrankCLM', serif; letter-spacing: 0.03em; }
.font-taamey-ashkenaz { font-family: 'TaameyAshkenaz', 'SoferStamAshkenaz', serif; letter-spacing: 0.035em; }
.font-vilna { font-family: 'VilnaSofer', 'TaameyFrankCLM', serif; letter-spacing: 0.025em; }
.font-shofar { font-family: 'ShofarRegular', 'TaameyFrankCLM', serif; letter-spacing: 0.03em; }
.font-rashi { font-family: 'MekorotRashi', 'TaameyFrankCLM', serif; letter-spacing: 0.03em; }
.font-classic { font-family: 'TaameyFrankCLM', 'Frank Ruhl Libre', serif; }`;

  const parshaCatalogJson = safeJsonForScriptTag(PARSHA_CATALOG);
  const booksMetaJson = safeJsonForScriptTag(CHUMASH_BOOKS);
  const initialOptsJson = safeJsonForScriptTag({
    font: defaultFont,
    swapColumns: defaultOptions.swapColumns,
    hideBoxes: defaultOptions.hideBoxes,
    highlightBegedkefet: defaultOptions.highlightBegedkefet,
    includeAliyot: defaultOptions.includeAliyot,
    justify: defaultOptions.justifyTikkun,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Tikun Korim — Complete Offline Torah</title>
${mode === 'site-bundle' ? '<link rel="manifest" href="./manifest.webmanifest" />' : ''}
<style>
${fontCss}
:root {
  --bg: #FAF7F0; --surface: #FFFFFF; --subtle: #F3EDE1; --border: #E4DCCB;
  --fg: #141210; --muted: #696054; --primary: #1E3A8A; --accent: #9A6B26;
}
body.dark {
  --bg: #141311; --surface: #1E1C19; --subtle: #26231F; --border: #332E27;
  --fg: #FAF6EE; --muted: #A69C8E; --primary: #60A5FA; --accent: #E2B365;
}
* { box-sizing: border-box; }
body {
  margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: var(--bg); color: var(--fg);
}
header {
  position: sticky; top: 0; z-index: 20;
  background: var(--surface); border-bottom: 1px solid var(--border);
  padding: 10px 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
}
header h1 { margin: 0; font-size: 17px; font-family: Georgia, serif; }
select, button, input[type="range"] { font: inherit; }
select, button {
  border: 1px solid var(--border); background: var(--bg); color: var(--fg);
  border-radius: 7px; padding: 6px 10px; font-size: 12px; cursor: pointer;
}
button.active { background: var(--primary); color: #fff; border-color: var(--primary); }
body.dark button.active { color: #141311; }
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex: 1; }
.aliyot-bar {
  max-width: 1120px; margin: 12px auto 0; padding: 0 16px;
  display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px;
}
main { max-width: 1120px; margin: 12px auto 48px; padding: 0 16px; }
.sheet {
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
}
body.no-boxes .sheet { background: transparent; border: none; }
.parsha-bar {
  padding: 14px 20px; border-bottom: 1px solid var(--border); background: var(--subtle);
  display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 12px;
}
body.no-boxes .parsha-bar { background: transparent; padding-left: 4px; padding-right: 4px; }
.aliyah-row {
  padding: 7px 20px; background: rgba(154,107,38,0.09); border-bottom: 1px solid var(--border);
  display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--accent);
}
.verse-row {
  display: grid; grid-template-columns: 1fr 34px 1fr; align-items: start;
  border-bottom: 1px solid var(--border);
}
body.no-boxes .verse-row { border-bottom: none; }
.col {
  direction: rtl; padding: var(--vgap, 10px) 18px; min-width: 0;
  font-size: var(--fsize, 25px); line-height: var(--leading, 2.15);
  font-feature-settings: "mark" 1, "mkmk" 1, "kern" 1;
  text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased;
}
.col.justified { text-align: justify; text-align-last: right; }
.spine {
  position: relative; display: flex; justify-content: center; padding-top: calc(var(--vgap, 10px) + 6px);
  font-size: 11px; color: var(--muted); user-select: none;
}
.spine::before {
  content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: var(--border);
}
body.no-boxes .spine::before { display: none; }
.spine span { position: relative; z-index: 1; background: var(--surface); padding: 0 3px; }
body.no-boxes .spine span { background: transparent; }
.bg-hard { background: rgba(154, 107, 38, 0.17); border-radius: 3px; }
body.dark .bg-hard { background: rgba(226, 179, 101, 0.24); }
.pbreak { font-family: sans-serif; font-size: 12px; color: var(--accent); margin-right: 6px; }
@media (max-width: 720px) {
  .verse-row { grid-template-columns: 1fr; }
  .spine { display: none; }
}
@media print {
  header, .aliyot-bar { display: none !important; }
  body { background: #fff !important; color: #111 !important; }
  .sheet { border: none !important; }
  .verse-row { break-inside: avoid; page-break-inside: avoid; }
}
</style>
</head>
<body>
<header>
  <h1>Tikun Korim</h1>
  <div class="controls">
    <select id="bookSelect" aria-label="Select Torah Book"></select>
    <select id="parshaSelect" aria-label="Select Parsha"></select>
    ${
      mode === 'site-bundle'
        ? `<select id="fontSelect" aria-label="Hebrew Script">
      <option value="stam">Ashkenaz Stam</option>
      <option value="arizal">Arizal (Chabad)</option>
      <option value="sepharadi">Sepharadi Stam</option>
      <option value="yemenite">Yemenite (Taj)</option>
      <option value="taamey-ashkenaz">Taamey Ashkenaz</option>
      <option value="vilna">Vilna Sofer</option>
      <option value="shofar">Shofar (Mizrahi)</option>
      <option value="rashi">Rashi Script</option>
      <option value="classic">Clear Nikud (Taamey Frank)</option>
    </select>`
        : `<span style="font-size:12px;color:var(--muted);">Font: ${escapeXml(fontInfo.family)}</span>`
    }
    <button id="swapBtn" type="button">Switch Columns</button>
    <button id="boxesBtn" type="button">Remove Boxes</button>
    <button id="bgBtn" type="button">בּ/ב Bet/Vet</button>
    <button id="themeBtn" type="button">Dark</button>
    <label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;">Size <input id="sizeSlider" type="range" min="18" max="42" value="25" style="width:70px"/></label>
    <label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;">Gap <input id="gapSlider" type="range" min="0" max="28" value="10" style="width:60px"/></label>
    <button id="printBtn" type="button" class="active">Print / Save PDF</button>
  </div>
</header>
<div id="aliyotBar" class="aliyot-bar"></div>
<main>
  <div class="sheet">
    <div class="parsha-bar">
      <div><strong id="parshaTitle"></strong> <span id="parshaRef" style="font-size:12px;color:var(--muted);"></span></div>
      <div id="parshaHebrew" dir="rtl" style="font-size:22px;"></div>
    </div>
    <div id="versesRoot"></div>
  </div>
</main>
${mode === 'single-file' ? `<script id="torah-data" type="application/json">${embeddedDataJson ?? '{}'}</script>` : ''}
<script>
const BOOKS = ${booksMetaJson};
const PARSHIYOT = ${parshaCatalogJson};
const STATE = Object.assign({ font: 'stam', swapColumns: false, hideBoxes: false, highlightBegedkefet: true, includeAliyot: true, justify: true, dark: false }, ${initialOptsJson});
const BOOK_CACHE = {};
const EMBEDDED = ${mode === 'single-file' ? "JSON.parse(document.getElementById('torah-data').textContent)" : 'null'};
const HARD_BG = new Set(['ב','כ','פ','ת']);
const ALIAS = { genesis:'bereshit', bereshit:'bereshit', exodus:'shemot', shemot:'shemot', leviticus:'vayikra', vayikra:'vayikra', numbers:'bamidbar', bamidbar:'bamidbar', deuteronomy:'devarim', devarim:'devarim' };

function stripScroll(t){ return t.replace(/[\\u05C0\\u05C3]/g,'').replace(/\\u05BE/g,' ').replace(/[\\u0591-\\u05C7]/g,'').replace(/\\s+/g,' ').trim(); }
function hebNum(n){ if(n===15)return'טו'; if(n===16)return'טז'; const h=['','ק','ר','ש','ת'],t=['','י','כ','ל','מ','נ','ס','ע','פ','צ'],o=['','א','ב','ג','ד','ה','ו','ז','ח','ט']; return h[Math.floor(n/100)]+t[Math.floor((n%100)/10)]+o[n%10]; }
function parseRef(r){
  const m = r.trim().match(/^([A-Za-z]+)\\s+(\\d+)(?::(\\d+))?(?:-(\\d+)(?::(\\d+))?)?$/);
  if(!m) return null;
  const bk = ALIAS[m[1].toLowerCase()];
  return { bk, c1:+m[2], v1:m[3]?+m[3]:1, c2:m[5]?+m[4]:(m[3]?+m[2]:(m[4]?+m[4]:+m[2])), v2:m[5]?+m[5]:(m[4]&&m[3]?+m[4]:(m[3]?+m[3]:null)) };
}
function escapeHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function renderHebrew(text){
  if(!STATE.highlightBegedkefet) return escapeHtml(text);
  const clusters=[];
  for(const ch of text){
    if(/[\\u0591-\\u05C7]/.test(ch) && clusters.length && ch!=='\\u05BE' && ch!=='\\u05C0' && ch!=='\\u05C3'){
      clusters[clusters.length-1].full += ch;
      if(ch==='\\u05BC') clusters[clusters.length-1].dagesh = true;
    } else {
      clusters.push({ base:ch, full:ch, dagesh:false });
    }
  }
  return clusters.map(c => (c.dagesh && HARD_BG.has(c.base)) ? '<span class="bg-hard">'+escapeHtml(c.full)+'</span>' : escapeHtml(c.full)).join('');
}
async function getBook(bk){
  if(BOOK_CACHE[bk]) return BOOK_CACHE[bk];
  if(EMBEDDED && EMBEDDED[bk]){ BOOK_CACHE[bk]=EMBEDDED[bk]; return EMBEDDED[bk]; }
  const res = await fetch('./torah/'+bk+'.json');
  const data = await res.json();
  BOOK_CACHE[bk] = data;
  return data;
}
function availableBooks(){
  if(EMBEDDED) return BOOKS.filter(b => !!EMBEDDED[b.key]);
  return BOOKS;
}
const bookSel = document.getElementById('bookSelect');
const parshaSel = document.getElementById('parshaSelect');
const fontSel = document.getElementById('fontSelect');
const root = document.getElementById('versesRoot');
const aliyotBar = document.getElementById('aliyotBar');

function syncButtons(){
  document.body.classList.toggle('no-boxes', STATE.hideBoxes);
  document.body.classList.toggle('dark', STATE.dark);
  document.getElementById('swapBtn').classList.toggle('active', STATE.swapColumns);
  document.getElementById('boxesBtn').classList.toggle('active', STATE.hideBoxes);
  document.getElementById('bgBtn').classList.toggle('active', STATE.highlightBegedkefet);
  document.getElementById('themeBtn').textContent = STATE.dark ? 'Parchment' : 'Dark';
  if(fontSel) fontSel.value = STATE.font;
}

async function renderParsha(parshaId){
  const p = PARSHIYOT.find(x => x.id === parshaId) || PARSHIYOT[0];
  const bMeta = BOOKS.find(b => b.book === p.book);
  const data = await getBook(bMeta.key);
  const range = parseRef(p.ref);
  document.getElementById('parshaTitle').textContent = 'Parashat ' + p.name;
  document.getElementById('parshaRef').textContent = p.ref;
  const heTitle = document.getElementById('parshaHebrew');
  heTitle.textContent = p.hebrewName;
  heTitle.className = 'font-' + STATE.font;

  const aliyahMap = {};
  aliyotBar.innerHTML = '';
  if(p.aliyot && p.aliyot.length){
    const lbl = document.createElement('span');
    lbl.textContent = 'Aliyot:';
    lbl.style.color = 'var(--muted)';
    aliyotBar.appendChild(lbl);
    p.aliyot.forEach((al, idx) => {
      const ar = parseRef(al.ref);
      if(ar) aliyahMap[ar.c1+':'+ar.v1] = { idx, label: al.label, hebrewLabel: al.hebrewLabel };
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = (idx+1) + ' · ' + al.hebrewLabel;
      btn.title = al.label + ' (' + al.ref + ')';
      btn.onclick = () => {
        const el = document.getElementById('aliyah-' + idx);
        if(el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      aliyotBar.appendChild(btn);
    });
  }

  const fontCls = 'col font-' + STATE.font + (STATE.justify ? ' justified' : '');
  const parts = [];
  for(let ch = range.c1; ch <= Math.min(range.c2, data.chapters.length); ch++){
    const chArr = data.chapters[ch-1] || [];
    const vs = ch === range.c1 ? range.v1 : 1;
    const ve = (ch === range.c2 && range.v2 !== null) ? Math.min(range.v2, chArr.length) : chArr.length;
    for(let v = vs; v <= ve; v++){
      const raw = chArr[v-1];
      if(!raw) continue;
      const heb = Array.isArray(raw) ? raw[0] : raw;
      const brk = Array.isArray(raw) ? raw[1] : null;
      const brkHtml = brk ? '<span class="pbreak">'+(brk==='p'?'{פ}':'{ס}')+'</span>' : '';
      const al = aliyahMap[ch+':'+v];
      if(al && STATE.includeAliyot){
        parts.push('<div id="aliyah-'+al.idx+'" class="aliyah-row"><span>'+escapeHtml(al.label)+' · '+ch+':'+v+'</span><span dir="rtl">'+escapeHtml(al.hebrewLabel)+'</span></div>');
      }
      const study = '<div class="'+fontCls+'">'+renderHebrew(heb)+brkHtml+'</div>';
      const scroll = '<div class="'+fontCls+'">'+escapeHtml(stripScroll(heb))+brkHtml+'</div>';
      const spine = '<div class="spine"><span>'+hebNum(v)+'</span></div>';
      parts.push('<div class="verse-row">' + (STATE.swapColumns ? scroll+spine+study : study+spine+scroll) + '</div>');
    }
  }
  root.innerHTML = parts.join('');
}

function populateParshiyot(bookName){
  const list = PARSHIYOT.filter(p => p.book === bookName);
  parshaSel.innerHTML = '';
  list.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name + ' (' + p.hebrewName + ')';
    parshaSel.appendChild(opt);
  });
  if(list[0]) renderParsha(list[0].id);
}

availableBooks().forEach(b => {
  const opt = document.createElement('option');
  opt.value = b.book;
  opt.textContent = b.book + ' (' + b.englishName + ')';
  bookSel.appendChild(opt);
});
bookSel.onchange = () => populateParshiyot(bookSel.value);
parshaSel.onchange = () => renderParsha(parshaSel.value);
if(fontSel) fontSel.onchange = () => { STATE.font = fontSel.value; renderParsha(parshaSel.value); };
document.getElementById('swapBtn').onclick = () => { STATE.swapColumns = !STATE.swapColumns; syncButtons(); renderParsha(parshaSel.value); };
document.getElementById('boxesBtn').onclick = () => { STATE.hideBoxes = !STATE.hideBoxes; syncButtons(); };
document.getElementById('bgBtn').onclick = () => { STATE.highlightBegedkefet = !STATE.highlightBegedkefet; syncButtons(); renderParsha(parshaSel.value); };
document.getElementById('themeBtn').onclick = () => { STATE.dark = !STATE.dark; syncButtons(); };
document.getElementById('sizeSlider').oninput = (e) => document.documentElement.style.setProperty('--fsize', e.target.value + 'px');
document.getElementById('gapSlider').oninput = (e) => document.documentElement.style.setProperty('--vgap', e.target.value + 'px');
document.getElementById('printBtn').onclick = () => window.print();

syncButtons();
if(bookSel.options.length) populateParshiyot(bookSel.options[0].value);
</script>
</body>
</html>`;
}

/**
 * Generates and downloads a single standalone HTML file containing the complete Torah
 * (or selected book) plus embedded TTF font that works 100% offline on double-click.
 */
export async function exportOfflineSingleHtml(
  options: TorahExportOptions,
  onProgress?: (pct: number, label: string) => void
): Promise<void> {
  const targetBooks =
    options.scope === 'whole-torah'
      ? CHUMASH_BOOKS
      : CHUMASH_BOOKS.filter((b) => b.key === options.scope);

  const embeddedBooks: Record<string, unknown> = {};
  for (let i = 0; i < targetBooks.length; i++) {
    const b = targetBooks[i];
    onProgress?.(Math.round(((i + 1) / targetBooks.length) * 55), `Packing Sefer ${b.book}...`);
    embeddedBooks[b.key] = await loadBookData(b.key);
  }

  const fontInfo = FONT_FILE_MAP[options.scrollFont];
  onProgress?.(70, `Embedding ${fontInfo.family} offline font...`);
  const fontBuf = await fetchFontBuffer(fontInfo.path);
  const fontB64 = fontBuf ? arrayBufferToBase64(fontBuf) : undefined;

  onProgress?.(88, 'Assembling standalone offline HTML...');
  const html = buildStandaloneReaderHtml({
    mode: 'single-file',
    embeddedDataJson: safeJsonForScriptTag(embeddedBooks),
    embeddedFontBase64: fontB64,
    defaultFont: options.scrollFont,
    defaultOptions: options,
  });

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename =
    options.scope === 'whole-torah'
      ? `tikun-korim-whole-torah-offline.html`
      : `tikun-korim-${options.scope}-offline.html`;
  triggerBlobDownload(blob, filename);
  onProgress?.(100, 'Offline HTML downloaded!');
}

/**
 * Generates a deploy-ready static site ZIP (`tikun-korim-deploy-site.zip`) containing
 * `index.html`, all 5 Torah JSON books, Ashkenaz/Sepharadi/Clear Nikud TTF fonts,
 * `vercel.json`, `netlify.toml`, `_headers`, `manifest.webmanifest`, and a README.
 */
export async function exportDeployableSiteZip(
  options: TorahExportOptions,
  onProgress?: (pct: number, label: string) => void
): Promise<void> {
  const zip = new JSZip();

  // 1. Add all 5 Torah book JSONs
  for (let i = 0; i < CHUMASH_BOOKS.length; i++) {
    const b = CHUMASH_BOOKS[i];
    onProgress?.(Math.round(((i + 1) / CHUMASH_BOOKS.length) * 40), `Adding torah/${b.key}.json...`);
    const data = await loadBookData(b.key);
    zip.file(`torah/${b.key}.json`, JSON.stringify(data));
  }

  // 2. Add all 9 Hebrew TTF fonts
  const fontsToBundle = Object.values(FONT_FILE_MAP);
  for (let i = 0; i < fontsToBundle.length; i++) {
    const f = fontsToBundle[i];
    onProgress?.(42 + Math.round(((i + 1) / fontsToBundle.length) * 38), `Adding fonts/${f.fileName}...`);
    const buf = await fetchFontBuffer(f.path);
    if (buf) {
      zip.file(`fonts/${f.fileName}`, buf);
    }
  }

  // 3. Interactive static index.html
  onProgress?.(82, 'Writing index.html and hosting configs...');
  const indexHtml = buildStandaloneReaderHtml({
    mode: 'site-bundle',
    defaultFont: options.scrollFont,
    defaultOptions: options,
  });
  zip.file('index.html', indexHtml);

  // 4. Deployment configs for Vercel, Netlify Drop, Cloudflare Pages, and GitHub Pages
  zip.file(
    'vercel.json',
    JSON.stringify(
      {
        cleanUrls: true,
        headers: [
          {
            source: '/fonts/(.*)',
            headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
          },
          {
            source: '/torah/(.*)',
            headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
          },
        ],
      },
      null,
      2
    )
  );

  zip.file(
    'netlify.toml',
    `[build]\n  publish = "."\n\n[[headers]]\n  for = "/fonts/*"\n  [headers.values]\n    Cache-Control = "public, max-age=31536000, immutable"\n\n[[headers]]\n  for = "/torah/*"\n  [headers.values]\n    Cache-Control = "public, max-age=31536000, immutable"\n`
  );

  zip.file(
    '_headers',
    `/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/torah/*\n  Cache-Control: public, max-age=31536000, immutable\n`
  );

  zip.file(
    'manifest.webmanifest',
    JSON.stringify(
      {
        name: 'Tikun Korim — Complete Offline Torah',
        short_name: 'TikunKorim',
        start_url: './index.html',
        display: 'standalone',
        background_color: '#FAF7F0',
        theme_color: '#1E3A8A',
      },
      null,
      2
    )
  );

  zip.file(
    'README.md',
    `# Tikun Korim — Complete Offline Torah Bundle

This self-contained static website includes the complete 5-book Masoretic Torah (54 Parshiyot, 378 Aliyot, 5,846 verses) with bundled Ashkenaz Stam, Sepharadi Stam, and Clear Nikud (Taamey Frank CLM) TrueType fonts.

## Deploy in Under 1 Minute

### Option 1: Vercel
1. Unzip this folder.
2. Run \`npx vercel --prod\` inside the folder (or push to GitHub and import into https://vercel.com/new).

### Option 2: Netlify Drop (Fastest — No CLI)
1. Go to https://app.netlify.com/drop
2. Drag and drop this ZIP file (or unzipped folder) directly onto the page.

### Option 3: Cloudflare Pages
1. Open Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Direct Upload.
2. Upload this ZIP file and click Deploy.

### Option 4: GitHub Pages
1. Push all files to a GitHub repository.
2. Go to Settings -> Pages -> Deploy from \`main\` branch (\`/root\`).

### Option 5: Run Locally Offline
Run \`npx serve .\` or \`python3 -m http.server 8080\` inside the unzipped folder and open \`http://localhost:8080\`.

Feedback & suggestions: ishapcha770@gmail.com
`
  );

  onProgress?.(92, 'Compressing ZIP archive...');
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  triggerBlobDownload(blob, 'tikun-korim-offline-deploy-site.zip');
  onProgress?.(100, 'Deployable ZIP downloaded!');
}
