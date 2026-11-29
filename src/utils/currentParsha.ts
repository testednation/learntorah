import { HDate, Sedra } from '@hebcal/core';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { ParshaCatalogEntry, TorahReading } from '../types/torah';
import {
  getCurrentAndUpcomingHoliday,
  getHolidayReadingForHDate,
  HolidayReadingEntry,
} from './holidayReadings';
import { loadParshaReading, loadTorahReadingFromRef } from './wholeTorah';

const HEBCAL_TO_CATALOG_ID: Record<string, string> = {
  achreimot: 'acharei-mot',
  achareimot: 'acharei-mot',
  nasso: 'naso',
  vezothaberakhah: 'vezot-haberachah',
  vezothaberachah: 'vezot-haberachah',
};

function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z]/g, '');
}

const CATALOG_BY_NORM = new Map<string, ParshaCatalogEntry>(
  PARSHA_CATALOG.map((p) => [normalizeName(p.name), p])
);

const CATALOG_BY_ID = new Map<string, ParshaCatalogEntry>(
  PARSHA_CATALOG.map((p) => [p.id, p])
);

function findCatalogEntry(hebcalParshaName: string): ParshaCatalogEntry | null {
  const norm = normalizeName(hebcalParshaName);
  const aliasId = HEBCAL_TO_CATALOG_ID[norm];
  if (aliasId) return CATALOG_BY_ID.get(aliasId) ?? null;
  return CATALOG_BY_NORM.get(norm) ?? null;
}

export interface CurrentWeeklyParshaInfo {
  entries: ParshaCatalogEntry[];
  primary: ParshaCatalogEntry;
  isDouble: boolean;
  displayName: string;
  hebrewName: string;
  readingId: string;
  ref: string;
  shabbatDateLabel: string;
  /** Formatted current Hebrew date (English & Hebrew gematriya) */
  hebrewDateEn: string;
  hebrewDateHe: string;
  israelSchedule: boolean;
  /** True when THIS exact upcoming Shabbat is a Yom Tov / Chol HaMoed (no regular weekly parsha) */
  thisShabbatIsChag: boolean;
  thisShabbatChagName?: string;
  thisShabbatDateLabel: string;
  /** Any Yom Tov, Chanukah, Rosh Chodesh, or Arba Parshiyot reading occurring ON this upcoming Shabbat */
  thisShabbatHoliday: HolidayReadingEntry | null;
  /** Active Yom Tov / Chanukah / Holiday reading for TODAY (or starting tonight after sunset) */
  activeHoliday: HolidayReadingEntry | null;
  /** Next upcoming Yom Tov / Chanukah / Holiday reading when today has no active holiday */
  upcomingHoliday: HolidayReadingEntry | null;
}

/**
 * Computes the current week's Torah reading (upcoming Shabbat) AND current/upcoming Yom Tov
 * readings 100% offline using @hebcal/core.
 *
 * Fixes:
 * - Uses strict local civil calendar dates (no UTC shift).
 * - Advances past Shabbat on Motzei Shabbat (Saturday >= 18:00 local time) so Saturday night
 *   immediately displays the NEW week's Parsha instead of the Shabbat that already ended.
 * - Supports both Diaspora (חו״ל) and Israel (א״י) schedules.
 * - Detects Yom Tov Shabbatot (chag), Special Shabbat Maftir (e.g. Shabbat Chanukah, Zachor),
 *   today's active Yom Tov / Chanukah day, and the next upcoming holiday.
 */
export function getCurrentWeeklyParshaInfo(
  now: Date = new Date(),
  israelSchedule: boolean = false
): CurrentWeeklyParshaInfo {
  const fallback = PARSHA_CATALOG[0];

  const civilToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isEvening = now.getHours() >= 18;
  const isMotzeiShabbat = now.getDay() === 6 && isEvening;

  // Build today's HDate cleanly from local civil date; on Motzei Shabbat (Sat evening)
  // the Jewish calendar has already entered Sunday, so advance 1 day for both Hebrew date & next Shabbat.
  let todayHd = new HDate(civilToday);
  if (isMotzeiShabbat) {
    todayHd = todayHd.add(1, 'days');
  }

  const hebrewDateEn = todayHd.toString();
  const hebrewDateHe = todayHd.renderGematriya();

  const { activeHoliday, upcomingHoliday } = getCurrentAndUpcomingHoliday(now, israelSchedule);

  const firstShabbat = todayHd.onOrAfter(6); // 6 = Saturday (Shabbat)
  const thisShabbatDateLabel = firstShabbat.greg().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const thisShabbatHoliday = getHolidayReadingForHDate(firstShabbat, israelSchedule);

  let thisShabbatIsChag = false;
  let thisShabbatChagName: string | undefined;

  try {
    let probeShabbat = firstShabbat;

    for (let attempt = 0; attempt < 5; attempt++) {
      const sedra = new Sedra(probeShabbat.getFullYear(), israelSchedule);
      const lookup = sedra.lookup(probeShabbat);

      if (attempt === 0 && lookup.chag) {
        thisShabbatIsChag = true;
        thisShabbatChagName =
          thisShabbatHoliday?.shortTitle ||
          (Array.isArray(lookup.parsha) && lookup.parsha.length > 0
            ? lookup.parsha.join(' / ')
            : 'Yom Tov');
      }

      if (!lookup.chag && Array.isArray(lookup.parsha) && lookup.parsha.length > 0) {
        const entries = lookup.parsha
          .map((name) => findCatalogEntry(name))
          .filter((e): e is ParshaCatalogEntry => e !== null);

        if (entries.length > 0) {
          const primary = entries[0];
          const isDouble = entries.length > 1;
          const shabbatDate = probeShabbat.greg();
          const shabbatDateLabel = shabbatDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          });

          if (isDouble) {
            const first = entries[0];
            const second = entries[1];
            const startPart = first.ref.split('-')[0].trim();
            const endPart = second.ref.split('-')[1]?.trim() ?? '';
            const combinedRef = endPart ? `${startPart}-${endPart}` : first.ref;
            return {
              entries,
              primary,
              isDouble: true,
              displayName: `Parashat ${first.name}–${second.name}`,
              hebrewName: `${first.hebrewName}־${second.hebrewName}`,
              readingId: `torah-parsha-double-${first.id}-${second.id}`,
              ref: combinedRef,
              shabbatDateLabel,
              hebrewDateEn,
              hebrewDateHe,
              israelSchedule,
              thisShabbatIsChag,
              thisShabbatChagName,
              thisShabbatDateLabel,
              thisShabbatHoliday,
              activeHoliday,
              upcomingHoliday,
            };
          }

          return {
            entries,
            primary,
            isDouble: false,
            displayName: `Parashat ${primary.name}`,
            hebrewName: primary.hebrewName,
            readingId: `torah-parsha-${primary.id}`,
            ref: primary.ref,
            shabbatDateLabel,
            hebrewDateEn,
            hebrewDateHe,
            israelSchedule,
            thisShabbatIsChag,
            thisShabbatChagName,
            thisShabbatDateLabel,
            thisShabbatHoliday,
            activeHoliday,
            upcomingHoliday,
          };
        }
      }

      probeShabbat = probeShabbat.add(7, 'days');
    }
  } catch {
    // Fallback below if date conversion ever fails
  }

  return {
    entries: [fallback],
    primary: fallback,
    isDouble: false,
    displayName: `Parashat ${fallback.name}`,
    hebrewName: fallback.hebrewName,
    readingId: `torah-parsha-${fallback.id}`,
    ref: fallback.ref,
    shabbatDateLabel: 'This Shabbat',
    hebrewDateEn,
    hebrewDateHe,
    israelSchedule,
    thisShabbatIsChag,
    thisShabbatChagName,
    thisShabbatDateLabel,
    thisShabbatHoliday,
    activeHoliday,
    upcomingHoliday,
  };
}

/**
 * Loads the complete current week's Torah portion directly from the bundled offline Chumash.
 */
export async function loadCurrentWeeklyParshaReading(
  now: Date = new Date(),
  israelSchedule: boolean = false
): Promise<{ info: CurrentWeeklyParshaInfo; reading: TorahReading }> {
  const info = getCurrentWeeklyParshaInfo(now, israelSchedule);

  if (info.isDouble) {
    const reading = await loadTorahReadingFromRef(info.ref, {
      id: info.readingId,
      title: info.displayName,
      hebrewTitle: info.hebrewName,
      subtitle: `${info.ref} · Double Parsha (${info.shabbatDateLabel}) · Built-in Offline`,
    });
    return { info, reading };
  }

  const reading = await loadParshaReading(info.primary);
  return { info, reading };
}
