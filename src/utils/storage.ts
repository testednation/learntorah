import {
  AppSettings,
  AutosaveState,
  FavoriteItem,
  PinnedVerse,
  PracticeLogEntry,
  PracticeSession,
  TorahReading,
  VerseProgress,
} from '../types/torah';
import { VALID_SCROLL_FONTS } from './hebrewParser';

const SETTINGS_KEY = 'tikun_korim_settings_v1';
const PROGRESS_KEY = 'tikun_korim_progress_v1';
const SESSIONS_KEY = 'tikun_korim_sessions_v1';
const ACTIVITY_DAYS_KEY = 'tikun_korim_activity_days_v1';
const FAVORITES_KEY = 'tikun_korim_favorites_v1';
const PINNED_VERSES_KEY = 'tikun_korim_pinned_verses_v1';
const AUTOSAVE_KEY = 'tikun_korim_autosave_v1';
const HISTORY_LOG_KEY = 'tikun_korim_history_log_v1';
const VERSE_NOTES_KEY = 'tikun_korim_verse_notes_v1';
const MAX_HISTORY_ENTRIES = 5000;

const DB_NAME = 'tikun_korim_offline_db';
const DB_VERSION = 1;
const STORE_READINGS = 'cachedReadings';
const STORE_RECORDINGS = 'recordings';

export interface StoredRecording {
  key: string; // `${readingId}:${chapter}:${verse}`
  blob: Blob;
  durationSec: number;
  createdAt: string;
}

function detectDefaultIsraelSchedule(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz === 'Asia/Jerusalem' || tz === 'Asia/Tel_Aviv';
  } catch {
    return false;
  }
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  paperSurface: 'klaf',
  language: 'en',
  israelSchedule: detectDefaultIsraelSchedule(),
  synagogueOfflineMode: false,
  layoutMode: 'tikkun',
  practiceMode: 'full',
  colorCodeTropes: true,
  useStamFont: true,
  scrollFont: 'stam',
  clearNikud: true,
  nikudContrastStyle: 'vivid',
  highlightBegedkefet: true,
  showAliyot: true,
  ishMatzliachMarks: true,
  justifyTikkun: true,
  swapTikkunColumns: false,
  hideVerseBoxes: false,
  infiniteScroll: true,
  hebrewFontScale: 1.0,
  hebrewTracking: 0.035,
  hebrewLeading: 2.2,
  verseSpacing: 16,
  hebrewWordSpacing: 0.1,
  columnGap: 32,
  tempo: 1.0,
  vocalRegister: 'baritone',
  nusach: 'ashkenaz',
  showEnglish: true,
  veilStudyColumn: false,
  highlightMasteryVerses: true,
  inlineWordPopover: true,
};

const VALID_NIKUD_STYLES = new Set(['vivid', 'cobalt', 'extra-clear', 'monochrome']);
const VALID_UI_LANGUAGES = new Set(['en', 'he', 'es', 'ru', 'fr']);
const VALID_NUSACH = new Set(['ashkenaz', 'sephardi', 'yemenite', 'high_holiday']);
const VALID_PAPER_SURFACES = new Set(['klaf', 'chumash', 'sepia', 'obsidian']);

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const merged: AppSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    if (!VALID_SCROLL_FONTS.has(merged.scrollFont)) {
      merged.scrollFont = merged.useStamFont ? 'stam' : 'classic';
    }
    if (!VALID_NIKUD_STYLES.has(merged.nikudContrastStyle)) {
      merged.nikudContrastStyle = DEFAULT_SETTINGS.nikudContrastStyle;
    }
    if (!VALID_UI_LANGUAGES.has(merged.language)) {
      merged.language = DEFAULT_SETTINGS.language;
    }
    if (!VALID_NUSACH.has(merged.nusach)) {
      merged.nusach = DEFAULT_SETTINGS.nusach;
    }
    if (!VALID_PAPER_SURFACES.has(merged.paperSurface)) {
      merged.paperSurface = DEFAULT_SETTINGS.paperSurface;
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota error
  }
}

export function loadProgress(): Record<string, VerseProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: Record<string, VerseProgress>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function loadSessions(): PracticeSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw) return JSON.parse(raw);
    // Seed 2 helpful reusable starter sessions on first visit
    const now = new Date().toISOString();
    return [
      {
        id: 'starter-bereshit-daily',
        name: 'Bereshit Rishon — Daily Warmup',
        readingId: 'bereshit-rishon',
        startIndex: 0,
        endIndex: 4,
        layoutMode: 'focus',
        practiceMode: 'full',
        tempo: 0.9,
        vocalRegister: 'baritone',
        notes: 'Focus on Tifcho → Esnachta rhythm and double Pashto in verse 2.',
        createdAt: now,
        lastUsedAt: now,
      },
      {
        id: 'starter-shema-scroll',
        name: 'Shema & V\'ahavta — Sefer Torah Test',
        readingId: 'shema-veahavta',
        startIndex: 0,
        endIndex: 5,
        layoutMode: 'tikkun',
        practiceMode: 'scroll',
        tempo: 1.0,
        vocalRegister: 'baritone',
        notes: 'Read from the right-hand Sefer Torah column first; peek only if unsure on Kamatz Katan.',
        createdAt: now,
        lastUsedAt: now,
      },
    ];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: PracticeSession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // ignore
  }
}

export function loadFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as FavoriteItem[]) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: FavoriteItem[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // ignore
  }
}

export function loadPinnedVerses(): PinnedVerse[] {
  try {
    const raw = localStorage.getItem(PINNED_VERSES_KEY);
    return raw ? (JSON.parse(raw) as PinnedVerse[]) : [];
  } catch {
    return [];
  }
}

export function savePinnedVerses(pins: PinnedVerse[]): void {
  try {
    localStorage.setItem(PINNED_VERSES_KEY, JSON.stringify(pins));
  } catch {
    // ignore
  }
}

export function loadAutosaveState(): AutosaveState | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AutosaveState;
    if (!parsed || typeof parsed.readingId !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveAutosaveState(state: AutosaveState): void {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadActivityDays(): string[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_DAYS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordPracticeActivityToday(): string[] {
  const days = new Set(loadActivityDays());
  days.add(getTodayKey());
  const list = Array.from(days).sort();
  try {
    localStorage.setItem(ACTIVITY_DAYS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function loadPracticeHistory(): PracticeLogEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PracticeLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function savePracticeHistory(entries: PracticeLogEntry[]): void {
  try {
    const trimmed =
      entries.length > MAX_HISTORY_ENTRIES
        ? entries.slice(entries.length - MAX_HISTORY_ENTRIES)
        : entries;
    localStorage.setItem(HISTORY_LOG_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota error
  }
}

export function appendPracticeHistory(
  draft: Omit<PracticeLogEntry, 'id' | 'timestamp' | 'date'> & { timestamp?: string }
): PracticeLogEntry[] {
  const now = draft.timestamp ? new Date(draft.timestamp) : new Date();
  const timestamp = now.toISOString();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const entry: PracticeLogEntry = {
    ...draft,
    id: `log-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    date,
  };
  const next = [...loadPracticeHistory(), entry];
  const trimmed =
    next.length > MAX_HISTORY_ENTRIES
      ? next.slice(next.length - MAX_HISTORY_ENTRIES)
      : next;
  savePracticeHistory(trimmed);
  return trimmed;
}

export function calculateStreak(days: string[]): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  const d = new Date();
  let streak = 0;

  // Check if practiced today; if not, allow streak up to yesterday
  const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!set.has(todayStr)) {
    d.setDate(d.getDate() - 1);
  }

  while (true) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (set.has(key)) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// IndexedDB for Offline Cached Readings & Voice Recordings
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_READINGS)) {
        db.createObjectStore(STORE_READINGS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_RECORDINGS)) {
        db.createObjectStore(STORE_RECORDINGS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllCachedReadings(): Promise<TorahReading[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_READINGS, 'readonly');
      const req = tx.objectStore(STORE_READINGS).getAll();
      req.onsuccess = () => resolve((req.result as TorahReading[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCachedReading(reading: TorahReading): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_READINGS, 'readwrite');
    tx.objectStore(STORE_READINGS).put(reading);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCachedReading(id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_READINGS, 'readwrite');
    tx.objectStore(STORE_READINGS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getRecording(key: string): Promise<StoredRecording | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_RECORDINGS, 'readonly');
      const req = tx.objectStore(STORE_RECORDINGS).get(key);
      req.onsuccess = () => resolve((req.result as StoredRecording) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveRecording(rec: StoredRecording): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_RECORDINGS, 'readwrite');
    tx.objectStore(STORE_RECORDINGS).put(rec);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteRecording(key: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_RECORDINGS, 'readwrite');
    tx.objectStore(STORE_RECORDINGS).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function loadVerseNotes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(VERSE_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveVerseNotes(notes: Record<string, string>): void {
  try {
    localStorage.setItem(VERSE_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage quota errors
  }
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  progress: Record<string, VerseProgress>;
  sessions: PracticeSession[];
  activityDays: string[];
  favorites?: FavoriteItem[];
  pinnedVerses?: PinnedVerse[];
  practiceHistory?: PracticeLogEntry[];
  verseNotes?: Record<string, string>;
}

export function createBackupPayload(): BackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: loadSettings(),
    progress: loadProgress(),
    sessions: loadSessions(),
    activityDays: loadActivityDays(),
    favorites: loadFavorites(),
    pinnedVerses: loadPinnedVerses(),
    practiceHistory: loadPracticeHistory(),
    verseNotes: loadVerseNotes(),
  };
}

export function restoreBackupPayload(payload: BackupPayload): void {
  if (payload.settings) saveSettings(payload.settings);
  if (payload.progress) saveProgress(payload.progress);
  if (Array.isArray(payload.sessions)) saveSessions(payload.sessions);
  if (Array.isArray(payload.favorites)) saveFavorites(payload.favorites);
  if (Array.isArray(payload.pinnedVerses)) savePinnedVerses(payload.pinnedVerses);
  if (Array.isArray(payload.practiceHistory)) savePracticeHistory(payload.practiceHistory);
  if (payload.verseNotes && typeof payload.verseNotes === 'object') {
    saveVerseNotes(payload.verseNotes);
  }
  if (Array.isArray(payload.activityDays)) {
    try {
      localStorage.setItem(ACTIVITY_DAYS_KEY, JSON.stringify(payload.activityDays));
    } catch {
      // ignore
    }
  }
}
