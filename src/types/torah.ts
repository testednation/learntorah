export type TropeFamily = 'emperor' | 'king' | 'duke' | 'servant';

export interface TropeNote {
  /** Semitone offset relative to tonic (0 = tonic, e.g., D4) */
  semitone: number;
  /** Relative beat duration (1.0 = quarter note) */
  beats: number;
}

export interface TropeInfo {
  id: string;
  codePoints: number[];
  symbolSample: string;
  hebrewName: string;
  ashkenazName: string;
  standardName: string;
  family: TropeFamily;
  familyLabel: string;
  familyGlyph: string;
  pauseStrength: 'Full Stop' | 'Half-Verse Stop' | 'Major Clause' | 'Minor Clause' | 'Connector';
  shortSummary: string;
  chabadTip: string;
  exampleWord: string;
  exampleRef: string;
  melody: TropeNote[];
}

export interface TorahVerse {
  chapter: number;
  verse: number;
  /** Full vocalized + cantillated Hebrew text */
  hebrew: string;
  /** Optional plain-English translation or meaning snippet */
  english?: string;
  /** Beginner Ashkenazic / Chabad reading tip for this verse */
  chabadNote?: string;
  /** Traditional Torah scroll paragraph break after this verse */
  parshaBreak?: 'petucha' | 'setuma';
}

export interface TorahReading {
  id: string;
  title: string;
  hebrewTitle: string;
  book: 'Bereshit' | 'Shemot' | 'Vayikra' | 'Bamidbar' | 'Devarim' | 'Blessings' | 'Custom';
  subtitle: string;
  sefariaRef?: string;
  source: 'preloaded' | 'sefaria' | 'custom';
  cachedAt: string;
  verses: TorahVerse[];
}

export interface ParsedWord {
  index: number;
  full: string;
  tropeOnly: string;
  vowelsOnly: string;
  scroll: string;
  tropeIds: string[];
  primaryTropeId: string | null;
  hasSofPasuk: boolean;
  pronunciationHints: string[];
}

export interface ClauseSegment {
  id: string;
  words: ParsedWord[];
  endingTropeId: string | null;
  endingFamily: TropeFamily | null;
}

export type LayoutMode = 'tikkun' | 'focus' | 'column';
export type PracticeMode = 'full' | 'trope' | 'vowels' | 'scroll';
export type MasteryStatus = 'not_started' | 'learning' | 'review' | 'mastered';
export type VocalRegister = 'bass' | 'baritone' | 'tenor';
export type AppView = 'practice' | 'generator' | 'tropes' | 'halachot' | 'library' | 'sessions' | 'export';

export interface AnnotatedCluster {
  text: string;
  base: string;
  shvaNa: boolean;
  kamatzKatan: boolean;
  dageshChazak: boolean;
  begedkefetHard: boolean;
  begedkefetSoft: boolean;
  letterHint?: string;
}

export interface VerseProgress {
  key: string; // `${readingId}:${chapter}:${verse}`
  status: MasteryStatus;
  practiceCount: number;
  lastPracticedAt: string;
}

export type PracticeEventType = 'playback' | 'mastery_change' | 'session_launch';

export interface PracticeLogEntry {
  id: string;
  timestamp: string; // ISO-8601 timestamp
  date: string; // Local civil YYYY-MM-DD
  eventType: PracticeEventType;
  readingId: string;
  readingTitle?: string;
  chapter?: number;
  verse?: number;
  status?: MasteryStatus;
  sessionName?: string;
  tempo?: number;
  practiceMode?: PracticeMode;
  notes?: string;
}

export interface PracticeSession {
  id: string;
  name: string;
  readingId: string;
  startIndex: number;
  endIndex: number;
  layoutMode: LayoutMode;
  practiceMode: PracticeMode;
  tempo: number;
  vocalRegister: VocalRegister;
  notes: string;
  createdAt: string;
  lastUsedAt: string;
}

export interface FavoriteItem {
  readingId: string;
  title: string;
  hebrewTitle: string;
  book: TorahReading['book'];
  sefariaRef?: string;
  verseCount: number;
  addedAt: string;
}

export interface PinnedVerse {
  /** Unique key `${readingId}:${chapter}:${verse}` */
  id: string;
  readingId: string;
  readingTitle: string;
  readingHebrewTitle: string;
  book: TorahReading['book'];
  sefariaRef?: string;
  chapter: number;
  verse: number;
  /** Short vocalized Hebrew snippet for quick recognition */
  hebrewSnippet: string;
  /** Optional personal study note */
  note?: string;
  pinnedAt: string;
}

export interface AutosaveState {
  readingId: string;
  verseIndex: number;
  rangeLimit: { start: number; end: number } | null;
  activeSessionName: string | null;
  activeView: AppView;
  savedAt: string;
  wasAutoCurrentParsha?: boolean;
}

export type ScrollFont =
  | 'stam'
  | 'arizal'
  | 'sepharadi'
  | 'yemenite'
  | 'taamey-ashkenaz'
  | 'vilna'
  | 'shofar'
  | 'rashi'
  | 'classic';

export type NikudContrastStyle = 'vivid' | 'cobalt' | 'extra-clear' | 'monochrome';
export type UiLanguage = 'en' | 'he' | 'es' | 'ru' | 'fr';
export type NusachTradition = 'ashkenaz' | 'sephardi' | 'yemenite' | 'high_holiday';
export type PaperSurface = 'klaf' | 'chumash' | 'sepia' | 'obsidian';

export interface AppSettings {
  theme: 'light' | 'dark';
  paperSurface: PaperSurface;
  language: UiLanguage;
  israelSchedule: boolean;
  synagogueOfflineMode: boolean;
  layoutMode: LayoutMode;
  practiceMode: PracticeMode;
  colorCodeTropes: boolean;
  useStamFont: boolean;
  scrollFont: ScrollFont;
  clearNikud: boolean;
  nikudContrastStyle: NikudContrastStyle;
  highlightBegedkefet: boolean;
  showAliyot: boolean;
  ishMatzliachMarks: boolean;
  justifyTikkun: boolean;
  swapTikkunColumns: boolean;
  hideVerseBoxes: boolean;
  infiniteScroll: boolean;
  hebrewFontScale: number; // 0.75 to 1.60
  hebrewTracking: number; // letter-spacing in em (-0.02 to 0.16)
  hebrewLeading: number; // line-height multiplier (1.5 to 2.8)
  verseSpacing: number; // vertical spacing between verses in px (0 to 56)
  hebrewWordSpacing: number; // word-spacing in em (-0.05 to 0.5)
  columnGap: number; // px (16 to 64)
  tempo: number; // 0.6 to 1.4
  vocalRegister: VocalRegister;
  nusach: NusachTradition;
  showEnglish: boolean;
  veilStudyColumn: boolean;
  highlightMasteryVerses: boolean;
  inlineWordPopover: boolean;
}

export interface PrintConfig {
  layout: 'tikkun' | 'study';
  scrollFont: ScrollFont;
  includeNikud: boolean;
  includeTropes: boolean;
  includeIshMatzliach: boolean;
  highlightBegedkefet: boolean;
  includeAliyot: boolean;
  includeTropeLegend: boolean;
  includeVerseNumbers: boolean;
  includeChabadNotes: boolean;
  justifyTikkun: boolean;
  swapColumns: boolean;
  hideBoxes: boolean;
  startIndex: number;
  endIndex: number;
}

export interface AliyahRange {
  label: string;
  hebrewLabel: string;
  ref: string;
}

export interface ParshaCatalogEntry {
  id: string;
  name: string;
  hebrewName: string;
  book: 'Bereshit' | 'Shemot' | 'Vayikra' | 'Bamidbar' | 'Devarim';
  ref: string;
  aliyot?: AliyahRange[];
}
