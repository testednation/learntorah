import { MasteryStatus, TorahReading, VerseProgress } from '../types/torah';
import { parseVerseKey } from './progressCsvExporter';

const PARSHA_GOAL_KEY = 'tikun_parsha_goal_v1';

export interface ParshaCountdownGoal {
  readingId: string;
  readingTitle: string;
  targetDate: string; // YYYY-MM-DD
  eventLabel: string; // e.g., "Shabbat Reading" or "Bar Mitzvah"
}

export interface SmartReviewItem {
  verseKey: string;
  readingId: string;
  readingTitle: string;
  chapter: number;
  verse: number;
  status: MasteryStatus;
  practiceCount: number;
  daysSincePracticed: number;
  priorityScore: number;
  reason: string;
  verseIndex: number | null;
}

export function loadParshaGoal(): ParshaCountdownGoal | null {
  try {
    const raw = localStorage.getItem(PARSHA_GOAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ParshaCountdownGoal>;
    if (!parsed.readingId || !parsed.targetDate) return null;
    return {
      readingId: parsed.readingId,
      readingTitle: parsed.readingTitle || parsed.readingId,
      targetDate: parsed.targetDate,
      eventLabel: parsed.eventLabel || 'Target Shabbat',
    };
  } catch {
    return null;
  }
}

export function saveParshaGoal(goal: ParshaCountdownGoal): void {
  try {
    localStorage.setItem(PARSHA_GOAL_KEY, JSON.stringify(goal));
  } catch {
    // ignore storage errors
  }
}

export function clearParshaGoal(): void {
  try {
    localStorage.removeItem(PARSHA_GOAL_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Returns the next upcoming Saturday as YYYY-MM-DD in local time.
 */
export function getNextShabbatDateString(from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const day = d.getDay(); // 0=Sun ... 6=Sat
  const daysUntilSat = day === 6 ? 7 : 6 - day;
  d.setDate(d.getDate() + daysUntilSat);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

/**
 * Computes days remaining from today (local midnight) until target YYYY-MM-DD.
 */
export function computeDaysUntil(targetDateStr: string): number {
  const parts = targetDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return 0;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Builds a spaced-repetition review queue from VerseProgress, prioritizing:
 * 1. Verses explicitly flagged "Needs Review"
 * 2. High-rep "Learning" verses (3+ reps still not mastered)
 * 3. Active "Learning" verses not practiced recently
 * 4. "Mastered" verses due for a 3+ day retention refresher
 */
export function buildSmartReviewQueue(
  progress: Record<string, VerseProgress>,
  readings: TorahReading[],
  now = new Date()
): SmartReviewItem[] {
  const readingById = new Map<string, TorahReading>();
  for (const r of readings) {
    readingById.set(r.id, r);
  }

  const nowMs = now.getTime();
  const items: SmartReviewItem[] = [];

  for (const [key, entry] of Object.entries(progress)) {
    if (!entry || entry.status === 'not_started') continue;
    const parsed = parseVerseKey(key);
    if (!parsed) continue;

    const lastMs = entry.lastPracticedAt ? new Date(entry.lastPracticedAt).getTime() : 0;
    const daysSince = lastMs > 0 ? Math.max(0, Math.floor((nowMs - lastMs) / 86_400_000)) : 7;

    let priorityScore = 0;
    let reason = '';

    if (entry.status === 'review') {
      priorityScore = 100 + Math.min(30, daysSince * 3);
      reason = daysSince > 0 ? `Needs Review · ${daysSince}d ago` : 'Needs Review';
    } else if (entry.status === 'learning' && (entry.practiceCount || 0) >= 3) {
      priorityScore = 75 + Math.min(20, daysSince * 2);
      reason = `High-Focus Learning · ${entry.practiceCount} reps`;
    } else if (entry.status === 'learning') {
      priorityScore = 50 + Math.min(25, daysSince * 3);
      reason = daysSince >= 2 ? `Learning · ${daysSince}d since practice` : 'In Progress';
    } else if (entry.status === 'mastered' && daysSince >= 3) {
      priorityScore = 25 + Math.min(40, daysSince * 2);
      reason = `Retention Check · ${daysSince}d ago`;
    } else {
      continue;
    }

    const reading = readingById.get(parsed.readingId);
    const verseIndex = reading
      ? reading.verses.findIndex(
          (v) => v.chapter === parsed.chapter && v.verse === parsed.verse
        )
      : -1;

    items.push({
      verseKey: key,
      readingId: parsed.readingId,
      readingTitle: reading?.title ?? parsed.readingId,
      chapter: parsed.chapter,
      verse: parsed.verse,
      status: entry.status,
      practiceCount: entry.practiceCount || 0,
      daysSincePracticed: daysSince,
      priorityScore,
      reason,
      verseIndex: verseIndex >= 0 ? verseIndex : null,
    });
  }

  return items.sort((a, b) => b.priorityScore - a.priorityScore);
}
