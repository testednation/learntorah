import { LayoutMode, NusachTradition, PracticeMode } from '../types/torah';

export interface ShareAssignmentParams {
  readingId: string;
  verseIndex?: number;
  startIndex?: number;
  endIndex?: number;
  layoutMode?: LayoutMode;
  practiceMode?: PracticeMode;
  nusach?: NusachTradition;
  label?: string;
}

const VALID_LAYOUTS: LayoutMode[] = ['tikkun', 'focus', 'column'];
const VALID_PRACTICE: PracticeMode[] = ['full', 'trope', 'vowels', 'scroll'];
const VALID_NUSACH: NusachTradition[] = ['ashkenaz', 'sephardi', 'yemenite', 'high_holiday'];

/**
 * Generates a clean shareable deep-link URL for Gabbaim, teachers, or Bar Mitzvah students
 * that opens directly to a specific reading, verse range, practice mode, and Nusach.
 */
export function buildShareAssignmentUrl(params: ShareAssignmentParams): string {
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://tikun-korim.local/';

  const query = new URLSearchParams();
  query.set('reading', params.readingId);
  if (typeof params.verseIndex === 'number' && params.verseIndex > 0) {
    query.set('verse', String(params.verseIndex));
  }
  if (typeof params.startIndex === 'number' && typeof params.endIndex === 'number') {
    query.set('start', String(params.startIndex));
    query.set('end', String(params.endIndex));
  }
  if (params.layoutMode) {
    query.set('layout', params.layoutMode);
  }
  if (params.practiceMode) {
    query.set('mode', params.practiceMode);
  }
  if (params.nusach) {
    query.set('nusach', params.nusach);
  }
  if (params.label && params.label.trim()) {
    query.set('label', params.label.trim().slice(0, 60));
  }

  return `${base}?${query.toString()}`;
}

/**
 * Parses an incoming assignment deep-link from window.location.search if present.
 */
export function parseShareAssignmentFromLocation(): ShareAssignmentParams | null {
  if (typeof window === 'undefined' || !window.location.search) return null;
  const query = new URLSearchParams(window.location.search);
  const readingId = query.get('reading')?.trim();
  if (!readingId) return null;

  const parseIntParam = (key: string): number | undefined => {
    const val = query.get(key);
    if (val === null || val === '') return undefined;
    const n = Number(val);
    return Number.isInteger(n) && n >= 0 ? n : undefined;
  };

  const layoutRaw = query.get('layout') as LayoutMode | null;
  const modeRaw = query.get('mode') as PracticeMode | null;
  const nusachRaw = query.get('nusach') as NusachTradition | null;

  return {
    readingId,
    verseIndex: parseIntParam('verse'),
    startIndex: parseIntParam('start'),
    endIndex: parseIntParam('end'),
    layoutMode: layoutRaw && VALID_LAYOUTS.includes(layoutRaw) ? layoutRaw : undefined,
    practiceMode: modeRaw && VALID_PRACTICE.includes(modeRaw) ? modeRaw : undefined,
    nusach: nusachRaw && VALID_NUSACH.includes(nusachRaw) ? nusachRaw : undefined,
    label: query.get('label')?.trim() || undefined,
  };
}

/**
 * Copies text to clipboard with an offline textarea fallback for iframe sandboxes.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
