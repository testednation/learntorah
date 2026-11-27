import { HDate, Sedra } from '@hebcal/core';
import { PARSHA_CATALOG } from '../data/parshaCatalog';
import { ParshaCatalogEntry, TorahReading } from '../types/torah';
import { loadParshaReading, loadTorahReadingFromRef } from './wholeTorah';

const HEBCAL_TO_CATALOG_ID: Record<string, string> = {
  achreimot: 'acharei-mot',
  nasso: 'naso',
  vezothaberakhah: 'vezot-haberachah',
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
}

/**
 * Computes the current week's Torah reading (upcoming Shabbat in Diaspora schedule)
 * 100% offline using @hebcal/core. Automatically skips holiday Shabbatot (chag)
 * to find the next regular Parashat HaShavua, and supports double parshiyot.
 */
export function getCurrentWeeklyParshaInfo(now: Date = new Date()): CurrentWeeklyParshaInfo {
  const fallback = PARSHA_CATALOG[0];
  try {
    let shabbat = new HDate(now).onOrAfter(6); // 6 = Saturday (Shabbat)

    for (let attempt = 0; attempt < 4; attempt++) {
      const sedra = new Sedra(shabbat.getFullYear(), false);
      const lookup = sedra.lookup(shabbat);

      if (!lookup.chag && Array.isArray(lookup.parsha) && lookup.parsha.length > 0) {
        const entries = lookup.parsha
          .map((name) => findCatalogEntry(name))
          .filter((e): e is ParshaCatalogEntry => e !== null);

        if (entries.length > 0) {
          const primary = entries[0];
          const isDouble = entries.length > 1;
          const shabbatDate = shabbat.greg();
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
          };
        }
      }

      shabbat = shabbat.add(7, 'days');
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
  };
}

/**
 * Loads the complete current week's Torah portion directly from the bundled offline Chumash.
 */
export async function loadCurrentWeeklyParshaReading(
  now: Date = new Date()
): Promise<{ info: CurrentWeeklyParshaInfo; reading: TorahReading }> {
  const info = getCurrentWeeklyParshaInfo(now);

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
