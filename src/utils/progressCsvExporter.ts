import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { PRELOADED_READINGS } from '../data/preloadedReadings';
import {
  FavoriteItem,
  MasteryStatus,
  PinnedVerse,
  PracticeLogEntry,
  PracticeSession,
  TorahReading,
  VerseProgress,
} from '../types/torah';
import { getHolidayCatalogEntryById } from './holidayReadings';
import { CHUMASH_BOOKS, parseTorahRef } from './wholeTorah';

export type ProgressCsvReportType =
  | 'verse-progress'
  | 'reading-summary'
  | 'learning-history'
  | 'daily-activity';

export type DateRangePreset = 'all' | '7d' | '30d' | '90d' | 'custom';

export interface ProgressCsvFilterOptions {
  reportType: ProgressCsvReportType;
  dateRange: DateRangePreset;
  customStartDate?: string; // YYYY-MM-DD
  customEndDate?: string; // YYYY-MM-DD
  statusFilter: 'all' | MasteryStatus;
  bookFilter: 'all' | TorahReading['book'];
  includeHebrewColumns: boolean;
  includePinnedUnpracticed?: boolean;
}

export interface ProgressExportDataset {
  readings: TorahReading[];
  progress: Record<string, VerseProgress>;
  practiceHistory: PracticeLogEntry[];
  activityDays: string[];
  streakDays: number;
  sessions: PracticeSession[];
  favorites: FavoriteItem[];
  pinnedVerses: PinnedVerse[];
}

export interface CsvReportTable {
  reportType: ProgressCsvReportType;
  filename: string;
  headers: string[];
  rows: string[][];
}

export interface ResolvedReadingMeta {
  readingId: string;
  title: string;
  hebrewTitle: string;
  book: TorahReading['book'];
  category: string;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MASTERY_LABELS: Record<MasteryStatus, string> = {
  not_started: 'Not Started',
  learning: 'Learning',
  review: 'Needs Review',
  mastered: 'Mastered',
};

const EVENT_TYPE_LABELS: Record<PracticeLogEntry['eventType'], string> = {
  playback: 'Verse Playback',
  mastery_change: 'Mastery Update',
  session_launch: 'Session Launch',
};

/**
 * Parses `${readingId}:${chapter}:${verse}` safely even if readingId contains colons.
 */
export function parseVerseKey(
  verseKey: string
): { readingId: string; chapter: number; verse: number } | null {
  const lastColon = verseKey.lastIndexOf(':');
  if (lastColon <= 0) return null;
  const secondLastColon = verseKey.lastIndexOf(':', lastColon - 1);
  if (secondLastColon <= 0) return null;

  const readingId = verseKey.slice(0, secondLastColon);
  const chapter = Number(verseKey.slice(secondLastColon + 1, lastColon));
  const verse = Number(verseKey.slice(lastColon + 1));

  if (!readingId || !Number.isFinite(chapter) || !Number.isFinite(verse)) {
    return null;
  }
  return { readingId, chapter, verse };
}

function toLocalDateString(isoOrDate: string | Date): string {
  if (typeof isoOrDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)) {
    return isoOrDate;
  }
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function toLocalTimeString(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(
    2,
    '0'
  )}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function getDateBounds(
  preset: DateRangePreset,
  customStart?: string,
  customEnd?: string
): { start: string | null; end: string | null } {
  if (preset === 'all') return { start: null, end: null };
  if (preset === 'custom') {
    return {
      start: customStart && /^\d{4}-\d{2}-\d{2}$/.test(customStart) ? customStart : null,
      end: customEnd && /^\d{4}-\d{2}-\d{2}$/.test(customEnd) ? customEnd : null,
    };
  }
  const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
  const today = new Date();
  const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1));
  return {
    start: toLocalDateString(startDate),
    end: toLocalDateString(today),
  };
}

function isDateWithinBounds(
  dateStr: string,
  bounds: { start: string | null; end: string | null }
): boolean {
  if (!bounds.start && !bounds.end) return true;
  if (!dateStr) return false;
  if (bounds.start && dateStr < bounds.start) return false;
  if (bounds.end && dateStr > bounds.end) return false;
  return true;
}

/**
 * Resolves display metadata for any readingId (loaded, preloaded, weekly Parsha,
 * single Aliyah, double Parsha, Chumash chapter, Holiday/Yom Tov, or custom).
 */
export function resolveReadingMeta(
  readingId: string,
  dataset: Pick<ProgressExportDataset, 'readings' | 'favorites' | 'pinnedVerses'>,
  fallbackTitle?: string
): ResolvedReadingMeta {
  // 1. Loaded or cached readings
  const loaded = dataset.readings.find((r) => r.id === readingId);
  if (loaded) {
    return {
      readingId,
      title: loaded.title,
      hebrewTitle: loaded.hebrewTitle,
      book: loaded.book,
      category: inferCategory(readingId, loaded.book, loaded.source),
    };
  }

  // 2. Preloaded starter readings
  const preloaded = PRELOADED_READINGS.find((r) => r.id === readingId);
  if (preloaded) {
    return {
      readingId,
      title: preloaded.title,
      hebrewTitle: preloaded.hebrewTitle,
      book: preloaded.book,
      category: preloaded.book === 'Blessings' ? 'Blessings' : 'Starter Passage',
    };
  }

  // 3. Single Chumash Chapter: torah-ch-{book}-{chapter}
  const chMatch = readingId.match(/^torah-ch-(bereshit|shemot|vayikra|bamidbar|devarim)-(\d+)$/);
  if (chMatch) {
    const bookMeta = CHUMASH_BOOKS.find((b) => b.key === chMatch[1]);
    if (bookMeta) {
      return {
        readingId,
        title: `${bookMeta.book} (${bookMeta.englishName}) Chapter ${chMatch[2]}`,
        hebrewTitle: `${bookMeta.hebrewName} פרק ${chMatch[2]}`,
        book: bookMeta.book,
        category: 'Chumash Chapter',
      };
    }
  }

  // 4. Double Parsha: torah-parsha-double-{first}-{second}
  if (readingId.startsWith('torah-parsha-double-')) {
    const rest = readingId.slice('torah-parsha-double-'.length);
    for (const first of PARSHA_CATALOG) {
      const prefix = `${first.id}-`;
      if (rest.startsWith(prefix)) {
        const secondId = rest.slice(prefix.length);
        const second = PARSHA_CATALOG.find((p) => p.id === secondId);
        if (second) {
          return {
            readingId,
            title: `Parashat ${first.name}–${second.name}`,
            hebrewTitle: `${first.hebrewName}־${second.hebrewName}`,
            book: first.book,
            category: 'Weekly Parsha',
          };
        }
      }
    }
  }

  // 5. Single Aliyah: torah-parsha-{id}-aliyah-{1..7}
  const aliyahMatch = readingId.match(/^torah-parsha-([a-z0-9-]+)-aliyah-(\d+)$/);
  if (aliyahMatch) {
    const parsha = PARSHA_CATALOG.find((p) => p.id === aliyahMatch[1]);
    if (parsha) {
      const idx = Number(aliyahMatch[2]) - 1;
      const aliyah = parsha.aliyot?.[idx];
      return {
        readingId,
        title: `Parashat ${parsha.name} — ${aliyah?.label ?? `Aliyah ${aliyahMatch[2]}`}`,
        hebrewTitle: `${parsha.hebrewName}${aliyah?.hebrewLabel ? ` · ${aliyah.hebrewLabel}` : ''}`,
        book: parsha.book,
        category: 'Aliyah',
      };
    }
  }

  // 6. Full Parsha: torah-parsha-{id}
  const parshaMatch = readingId.match(/^torah-parsha-([a-z0-9-]+)$/);
  if (parshaMatch) {
    const parsha = PARSHA_CATALOG.find((p) => p.id === parshaMatch[1]);
    if (parsha) {
      return {
        readingId,
        title: `Parashat ${parsha.name}`,
        hebrewTitle: parsha.hebrewName,
        book: parsha.book,
        category: 'Weekly Parsha',
      };
    }
  }

  // 7. Holiday / Yom Tov: torah-holiday-{id}[-secondary]
  if (readingId.startsWith('torah-holiday-')) {
    const isSecondary = readingId.endsWith('-secondary');
    const baseId = readingId.slice('torah-holiday-'.length).replace(/-secondary$/, '');
    const holiday = getHolidayCatalogEntryById(baseId);
    if (holiday) {
      const secondaryLabel =
        isSecondary && holiday.secondary ? ` (${holiday.secondary.label})` : '';
      const firstRef =
        isSecondary && holiday.secondary?.refs[0]
          ? holiday.secondary.refs[0]
          : holiday.refs[0];
      const parsedBook = firstRef ? parseTorahRef(firstRef)?.bookName : undefined;
      return {
        readingId,
        title: `${holiday.title}${secondaryLabel}`,
        hebrewTitle: holiday.hebrewTitle,
        book: parsedBook ?? 'Custom',
        category: 'Yom Tov / Holiday',
      };
    }
  }

  // 8. Favorite or Pinned fallback
  const fav = dataset.favorites.find((f) => f.readingId === readingId);
  if (fav) {
    return {
      readingId,
      title: fav.title,
      hebrewTitle: fav.hebrewTitle,
      book: fav.book,
      category: 'Saved Favorite',
    };
  }

  const pin = dataset.pinnedVerses.find((p) => p.readingId === readingId);
  if (pin) {
    return {
      readingId,
      title: pin.readingTitle,
      hebrewTitle: pin.readingHebrewTitle,
      book: pin.book,
      category: 'Pinned Passage',
    };
  }

  return {
    readingId,
    title: fallbackTitle || humanizeReadingId(readingId),
    hebrewTitle: '',
    book: 'Custom',
    category: 'Custom',
  };
}

function inferCategory(
  readingId: string,
  book: TorahReading['book'],
  source: TorahReading['source']
): string {
  if (readingId.startsWith('torah-holiday-')) return 'Yom Tov / Holiday';
  if (readingId.includes('-aliyah-')) return 'Aliyah';
  if (readingId.startsWith('torah-parsha-')) return 'Weekly Parsha';
  if (readingId.startsWith('torah-ch-')) return 'Chumash Chapter';
  if (book === 'Blessings') return 'Blessings';
  if (source === 'custom') return 'Custom Reading';
  return 'Torah Reading';
}

function humanizeReadingId(readingId: string): string {
  return readingId
    .replace(/^torah-/, '')
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Escapes a single CSV cell according to RFC 4180 and neutralizes spreadsheet
 * formula injection characters (=, +, -, @, tab, CR) so exported files are safe
 * to open directly in Excel, Google Sheets, and Apple Numbers.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (str.length > 0 && /^[=+\-@\t\r]/.test(str)) {
    // Allow plain numeric values like "-1" or ISO dates, guard anything else
    if (!/^-?\d+(\.\d+)?$/.test(str)) {
      str = `'${str}`;
    }
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes a CsvReportTable to an RFC-4180 CSV string with UTF-8 BOM
 * so Hebrew text opens cleanly in Microsoft Excel as well as Google Sheets.
 */
export function serializeCsvTable(table: CsvReportTable, includeUtf8Bom = true): string {
  const lines: string[] = [];
  lines.push(table.headers.map((h) => escapeCsvCell(h)).join(','));
  for (const row of table.rows) {
    lines.push(row.map((cell) => escapeCsvCell(cell)).join(','));
  }
  const csvBody = lines.join('\r\n');
  return includeUtf8Bom ? `\uFEFF${csvBody}` : csvBody;
}

/**
 * Builds the requested CSV progress report table with all selected filters applied.
 */
export function buildProgressCsvTable(
  dataset: ProgressExportDataset,
  options: ProgressCsvFilterOptions
): CsvReportTable {
  const todayStr = toLocalDateString(new Date());
  const bounds = getDateBounds(
    options.dateRange,
    options.customStartDate,
    options.customEndDate
  );

  const pinsByKey = new Map<string, PinnedVerse>();
  for (const pin of dataset.pinnedVerses) {
    pinsByKey.set(pin.id, pin);
  }

  const favReadingIds = new Set(dataset.favorites.map((f) => f.readingId));

  if (options.reportType === 'verse-progress') {
    const headers = [
      'Reading Title',
      ...(options.includeHebrewColumns ? ['Hebrew Title'] : []),
      'Book',
      'Category',
      'Chapter',
      'Verse',
      'Reference',
      'Mastery Status',
      'Practice Count',
      'Last Practiced Date',
      'Last Practiced Time',
      'Pinned',
      'Study Note',
      'Reading ID',
    ];

    interface VerseRowItem {
      sortTs: number;
      cells: string[];
    }

    const items: VerseRowItem[] = [];
    const seenKeys = new Set<string>();

    for (const entry of Object.values(dataset.progress)) {
      const parsed = parseVerseKey(entry.key);
      if (!parsed) continue;
      seenKeys.add(entry.key);

      if (options.statusFilter !== 'all' && entry.status !== options.statusFilter) {
        continue;
      }

      const meta = resolveReadingMeta(parsed.readingId, dataset);
      if (options.bookFilter !== 'all' && meta.book !== options.bookFilter) {
        continue;
      }

      const localDate = toLocalDateString(entry.lastPracticedAt);
      if (!isDateWithinBounds(localDate, bounds)) {
        continue;
      }

      const pin = pinsByKey.get(entry.key);
      const ts = new Date(entry.lastPracticedAt).getTime();

      items.push({
        sortTs: Number.isFinite(ts) ? ts : 0,
        cells: [
          meta.title,
          ...(options.includeHebrewColumns ? [meta.hebrewTitle] : []),
          meta.book,
          meta.category,
          String(parsed.chapter),
          String(parsed.verse),
          `${parsed.chapter}:${parsed.verse}`,
          MASTERY_LABELS[entry.status] ?? entry.status,
          String(entry.practiceCount ?? 0),
          localDate,
          toLocalTimeString(entry.lastPracticedAt),
          pin ? 'Yes' : 'No',
          pin?.note ?? '',
          parsed.readingId,
        ],
      });
    }

    // Optionally include pinned verses that haven't been practiced yet
    if (options.includePinnedUnpracticed) {
      for (const pin of dataset.pinnedVerses) {
        if (seenKeys.has(pin.id)) continue;
        if (options.statusFilter !== 'all' && options.statusFilter !== 'not_started') {
          continue;
        }
        const meta = resolveReadingMeta(pin.readingId, dataset, pin.readingTitle);
        if (options.bookFilter !== 'all' && meta.book !== options.bookFilter) {
          continue;
        }
        const pinDate = toLocalDateString(pin.pinnedAt);
        if (!isDateWithinBounds(pinDate, bounds)) {
          continue;
        }
        const ts = new Date(pin.pinnedAt).getTime();
        items.push({
          sortTs: Number.isFinite(ts) ? ts : 0,
          cells: [
            meta.title,
            ...(options.includeHebrewColumns ? [meta.hebrewTitle] : []),
            meta.book,
            meta.category,
            String(pin.chapter),
            String(pin.verse),
            `${pin.chapter}:${pin.verse}`,
            MASTERY_LABELS.not_started,
            '0',
            pinDate,
            toLocalTimeString(pin.pinnedAt),
            'Yes',
            pin.note ?? '',
            pin.readingId,
          ],
        });
      }
    }

    items.sort((a, b) => b.sortTs - a.sortTs);

    return {
      reportType: 'verse-progress',
      filename: `tikun-korim-verse-progress-${todayStr}.csv`,
      headers,
      rows: items.map((i) => i.cells),
    };
  }

  if (options.reportType === 'reading-summary') {
    const headers = [
      'Reading Title',
      ...(options.includeHebrewColumns ? ['Hebrew Title'] : []),
      'Book',
      'Category',
      'Verses Tracked',
      'Mastered',
      'Learning',
      'Needs Review',
      'Mastery Rate (%)',
      'Total Playbacks',
      'Pinned Verses',
      'Favorited',
      'Last Practiced Date',
      'Reading ID',
    ];

    interface SummaryBucket {
      meta: ResolvedReadingMeta;
      tracked: number;
      mastered: number;
      learning: number;
      review: number;
      playbacks: number;
      pinnedCount: number;
      lastPracticedTs: number;
      lastPracticedDate: string;
    }

    const buckets = new Map<string, SummaryBucket>();

    const ensureBucket = (readingId: string, fallbackTitle?: string): SummaryBucket => {
      const existing = buckets.get(readingId);
      if (existing) return existing;
      const bucket: SummaryBucket = {
        meta: resolveReadingMeta(readingId, dataset, fallbackTitle),
        tracked: 0,
        mastered: 0,
        learning: 0,
        review: 0,
        playbacks: 0,
        pinnedCount: 0,
        lastPracticedTs: 0,
        lastPracticedDate: '',
      };
      buckets.set(readingId, bucket);
      return bucket;
    };

    for (const entry of Object.values(dataset.progress)) {
      const parsed = parseVerseKey(entry.key);
      if (!parsed) continue;
      const localDate = toLocalDateString(entry.lastPracticedAt);
      if (!isDateWithinBounds(localDate, bounds)) continue;

      const bucket = ensureBucket(parsed.readingId);
      if (options.bookFilter !== 'all' && bucket.meta.book !== options.bookFilter) {
        continue;
      }

      bucket.tracked += 1;
      if (entry.status === 'mastered') bucket.mastered += 1;
      else if (entry.status === 'learning') bucket.learning += 1;
      else if (entry.status === 'review') bucket.review += 1;
      bucket.playbacks += entry.practiceCount ?? 0;

      const ts = new Date(entry.lastPracticedAt).getTime();
      if (Number.isFinite(ts) && ts > bucket.lastPracticedTs) {
        bucket.lastPracticedTs = ts;
        bucket.lastPracticedDate = localDate;
      }
    }

    for (const pin of dataset.pinnedVerses) {
      const bucket = buckets.get(pin.readingId);
      if (bucket) {
        bucket.pinnedCount += 1;
      } else if (options.includePinnedUnpracticed) {
        const pinDate = toLocalDateString(pin.pinnedAt);
        if (!isDateWithinBounds(pinDate, bounds)) continue;
        const created = ensureBucket(pin.readingId, pin.readingTitle);
        if (options.bookFilter !== 'all' && created.meta.book !== options.bookFilter) {
          buckets.delete(pin.readingId);
          continue;
        }
        created.pinnedCount += 1;
      }
    }

    const sorted = Array.from(buckets.values())
      .filter((b) => options.bookFilter === 'all' || b.meta.book === options.bookFilter)
      .filter((b) => b.tracked > 0 || b.pinnedCount > 0)
      .sort((a, b) => b.lastPracticedTs - a.lastPracticedTs || b.playbacks - a.playbacks);

    const rows = sorted.map((b) => {
      const masteryPct =
        b.tracked > 0 ? Math.round((b.mastered / b.tracked) * 100) : 0;
      return [
        b.meta.title,
        ...(options.includeHebrewColumns ? [b.meta.hebrewTitle] : []),
        b.meta.book,
        b.meta.category,
        String(b.tracked),
        String(b.mastered),
        String(b.learning),
        String(b.review),
        `${masteryPct}%`,
        String(b.playbacks),
        String(b.pinnedCount),
        favReadingIds.has(b.meta.readingId) ? 'Yes' : 'No',
        b.lastPracticedDate,
        b.meta.readingId,
      ];
    });

    return {
      reportType: 'reading-summary',
      filename: `tikun-korim-reading-summary-${todayStr}.csv`,
      headers,
      rows,
    };
  }

  if (options.reportType === 'learning-history') {
    const headers = [
      'Date',
      'Time',
      'Event Type',
      'Reading Title',
      ...(options.includeHebrewColumns ? ['Hebrew Title'] : []),
      'Book',
      'Reference',
      'Mastery Status',
      'Session Name',
      'Practice Mode',
      'Tempo',
      'Notes',
    ];

    // Merge recorded chronological events with synthesized historical records from
    // VerseProgress timestamps so pre-existing practice history is never omitted.
    const combined: PracticeLogEntry[] = [...dataset.practiceHistory];
    const loggedVerseDates = new Set<string>();
    for (const item of dataset.practiceHistory) {
      if (item.chapter !== undefined && item.verse !== undefined) {
        loggedVerseDates.add(`${item.readingId}:${item.chapter}:${item.verse}:${item.date}`);
      }
    }

    for (const vp of Object.values(dataset.progress)) {
      const parsed = parseVerseKey(vp.key);
      if (!parsed || !vp.lastPracticedAt) continue;
      const dateStr = toLocalDateString(vp.lastPracticedAt);
      const dedupeKey = `${parsed.readingId}:${parsed.chapter}:${parsed.verse}:${dateStr}`;
      if (loggedVerseDates.has(dedupeKey)) continue;
      combined.push({
        id: `legacy-${vp.key}`,
        timestamp: vp.lastPracticedAt,
        date: dateStr,
        eventType: vp.practiceCount > 0 ? 'playback' : 'mastery_change',
        readingId: parsed.readingId,
        chapter: parsed.chapter,
        verse: parsed.verse,
        status: vp.status,
        notes:
          vp.practiceCount > 1
            ? `Recorded from progress (${vp.practiceCount} total playbacks)`
            : undefined,
      });
    }

    const filtered = combined
      .filter((entry) => isDateWithinBounds(entry.date, bounds))
      .filter((entry) => {
        if (options.statusFilter !== 'all' && entry.status !== options.statusFilter) {
          return false;
        }
        if (options.bookFilter !== 'all') {
          const meta = resolveReadingMeta(entry.readingId, dataset, entry.readingTitle);
          if (meta.book !== options.bookFilter) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const rows = filtered.map((entry) => {
      const meta = resolveReadingMeta(entry.readingId, dataset, entry.readingTitle);
      const ref =
        entry.chapter !== undefined && entry.verse !== undefined
          ? `${entry.chapter}:${entry.verse}`
          : '';
      const pinNote =
        entry.chapter !== undefined && entry.verse !== undefined
          ? pinsByKey.get(`${entry.readingId}:${entry.chapter}:${entry.verse}`)?.note
          : undefined;
      return [
        entry.date || toLocalDateString(entry.timestamp),
        toLocalTimeString(entry.timestamp),
        EVENT_TYPE_LABELS[entry.eventType] ?? entry.eventType,
        meta.title,
        ...(options.includeHebrewColumns ? [meta.hebrewTitle] : []),
        meta.book,
        ref,
        entry.status ? MASTERY_LABELS[entry.status] ?? entry.status : '',
        entry.sessionName ?? '',
        entry.practiceMode ?? '',
        entry.tempo ? `${entry.tempo.toFixed(1)}x` : '',
        entry.notes ?? pinNote ?? '',
      ];
    });

    return {
      reportType: 'learning-history',
      filename: `tikun-korim-learning-history-${todayStr}.csv`,
      headers,
      rows,
    };
  }

  // Report 4: daily-activity
  const headers = [
    'Date',
    'Day of Week',
    'Active Practice Day',
    'Unique Verses Practiced',
    'Playbacks Logged',
    'Mastery Updates',
    'Sessions Launched',
    'Total Events',
    'Current Streak (Days)',
  ];

  interface DayBucket {
    date: string;
    active: boolean;
    verses: Set<string>;
    playbacks: number;
    masteryUpdates: number;
    sessionsLaunched: number;
  }

  const dayMap = new Map<string, DayBucket>();
  const ensureDay = (date: string): DayBucket => {
    const existing = dayMap.get(date);
    if (existing) return existing;
    const created: DayBucket = {
      date,
      active: false,
      verses: new Set<string>(),
      playbacks: 0,
      masteryUpdates: 0,
      sessionsLaunched: 0,
    };
    dayMap.set(date, created);
    return created;
  };

  for (const d of dataset.activityDays) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    ensureDay(d).active = true;
  }

  for (const entry of dataset.practiceHistory) {
    const d = entry.date || toLocalDateString(entry.timestamp);
    if (!d) continue;
    const b = ensureDay(d);
    b.active = true;
    if (entry.chapter !== undefined && entry.verse !== undefined) {
      b.verses.add(`${entry.readingId}:${entry.chapter}:${entry.verse}`);
    }
    if (entry.eventType === 'playback') b.playbacks += 1;
    else if (entry.eventType === 'mastery_change') b.masteryUpdates += 1;
    else if (entry.eventType === 'session_launch') b.sessionsLaunched += 1;
  }

  // Also include dates from VerseProgress where activity wasn't yet in practiceHistory
  for (const vp of Object.values(dataset.progress)) {
    const d = toLocalDateString(vp.lastPracticedAt);
    if (!d) continue;
    const b = ensureDay(d);
    b.active = true;
    b.verses.add(vp.key);
  }

  const sortedDays = Array.from(dayMap.values())
    .filter((b) => isDateWithinBounds(b.date, bounds))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const rows = sortedDays.map((b) => {
    const [y, m, d] = b.date.split('-').map(Number);
    const localObj = new Date(y, (m || 1) - 1, d || 1);
    const weekday = WEEKDAY_NAMES[localObj.getDay()] ?? '';
    const totalEvents = b.playbacks + b.masteryUpdates + b.sessionsLaunched;
    return [
      b.date,
      weekday,
      b.active ? 'Yes' : 'No',
      String(b.verses.size),
      String(b.playbacks),
      String(b.masteryUpdates),
      String(b.sessionsLaunched),
      String(totalEvents),
      String(dataset.streakDays),
    ];
  });

  return {
    reportType: 'daily-activity',
    filename: `tikun-korim-daily-activity-${todayStr}.csv`,
    headers,
    rows,
  };
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
