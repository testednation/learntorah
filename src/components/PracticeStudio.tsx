import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignJustify,
  ArrowLeftRight,
  BookmarkPlus,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Columns2,
  Contrast,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Flag,
  GraduationCap,
  Headphones,
  HelpCircle,
  Highlighter,
  Infinity as InfinityIcon,
  Link2,
  ListTree,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  MoveVertical,
  Pin,
  Play,
  Pointer,
  Repeat,
  RotateCcw,
  ScrollText,
  Settings,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Star,
  StickyNote,
  Sun,
  TrendingUp,
  Type,
  Unlink,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { TROPE_BY_ID, TROPE_FAMILY_META } from '../data/tropes';
import { useWakeLock } from '../hooks/useWakeLock';
import {
  AppSettings,
  FavoriteItem,
  LayoutMode,
  MasteryStatus,
  ParsedWord,
  PinnedVerse,
  PracticeMode,
  PracticeSession,
  ScrollFont,
  TorahReading,
  VerseProgress,
  VocalRegister,
} from '../types/torah';
import { CurrentWeeklyParshaInfo } from '../utils/currentParsha';
import { HolidayReadingEntry } from '../utils/holidayReadings';
import { getPaperSurfaceOption, PAPER_SURFACE_OPTIONS } from '../utils/paperSurfaces';
import { ProgressCsvReportType } from '../utils/progressCsvExporter';
import { JewishCalendarStrip } from './JewishCalendarStrip';
import {
  extractBegedkefetLetters,
  formatWordForMode,
  getHebrewFontClass,
  getScrollFontLabel,
  parseHebrewVerse,
  SCROLL_FONT_OPTIONS,
  segmentIntoClauses,
  stripToScroll,
  toHebrewNumeral,
} from '../utils/hebrewParser';
import { NUSACH_OPTIONS, tropeAudio } from '../utils/tropeAudio';
import {
  findParshaContextForReading,
  getAliyahStartingAt,
  getParshaStartingAt,
  isTorahBook,
  loadNextTorahChunk,
  loadParshaReading,
  loadTorahChapter,
  parseTorahRef,
  toSimpleHebrewChapter,
} from '../utils/wholeTorah';
import { useI18n } from '../i18n/I18nContext';
import { BeginnerGuideBanner, STUDY_PRESETS, StudyPresetId } from './BeginnerGuideBanner';
import { BeginnerTooltip, StepBadge } from './BeginnerTooltip';
import { HebrewRichWord, NIKUD_CONTRAST_STYLE_OPTIONS } from './HebrewRichWord';
import { InlineWordPopover, WordPopoverAnchor } from './InlineWordPopover';
import { KeyboardShortcutsTrigger } from './KeyboardShortcutsModal';
import { SingleTropeContour, VerseContour } from './MelodicContour';
import { PinnedVersesDrawer, PinnedVersesQuickCard } from './PinnedVersesDrawer';
import { MinimapAliyahMarker, ReadingMinimapRail } from './ReadingMinimapRail';
import { SeferTorahColumnView } from './SeferTorahColumnView';
import { SettingsModal } from './SettingsModal';
import { TorahBlessingsModal } from './TorahBlessingsModal';
import { TorahTocDrawer } from './TorahTocDrawer';
import { TrickyWordsPanel } from './TrickyWordsPanel';
import { VoiceRecorder } from './VoiceRecorder';
import { BrowseMode, WholeTorahPickerModal } from './WholeTorahPickerModal';
import { buildShareAssignmentUrl, copyTextToClipboard } from '../utils/shareLink';

interface StreamVerseItem {
  streamIndex: number;
  baseVerseIdx: number | null;
  book: TorahReading['book'];
  chapter: number;
  verse: number;
  hebrew: string;
  english?: string;
  chabadNote?: string;
  parshaBreak?: 'petucha' | 'setuma';
  verseKey: string;
}

interface PracticeStudioProps {
  readings: TorahReading[];
  activeReading: TorahReading;
  activeVerseIndex: number;
  rangeLimit: { start: number; end: number } | null;
  activeSessionName: string | null;
  currentParsha: CurrentWeeklyParshaInfo;
  favorites: FavoriteItem[];
  pinnedVerses: PinnedVerse[];
  jumpScrollNonce: number;
  lastAutosavedAt: string | null;
  settings: AppSettings;
  progress: Record<string, VerseProgress>;
  streakDays: number;
  isOnline: boolean;
  externalOverlayOpen?: boolean;
  onOpenShortcuts: () => void;
  onOpenCsvExport?: (reportType?: ProgressCsvReportType) => void;
  onOpenFavoritesDrawer?: (tab: 'favorites' | 'pins') => void;
  onSelectReading: (readingId: string) => void;
  onOpenBuiltInTorah: (reading: TorahReading) => void;
  onOpenFavorite: (fav: FavoriteItem) => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onTogglePinVerse: (draft: Omit<PinnedVerse, 'pinnedAt'>) => void;
  onUpdatePinNote: (pinId: string, note: string) => void;
  onRemovePinVerse: (pinId: string) => void;
  onJumpToPinnedVerse: (pin: PinnedVerse) => void;
  onJumpToCurrentParsha: () => void;
  onOpenHolidayReading: (entry: HolidayReadingEntry, part?: 'primary' | 'secondary') => void;
  onSelectVerseIndex: (idx: number) => void;
  onClearRangeLimit: () => void;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onSetMastery: (verseKey: string, status: MasteryStatus) => void;
  onRecordPractice: (verseKey: string) => void;
  onCreateSession: (session: Omit<PracticeSession, 'id' | 'createdAt' | 'lastUsedAt'>) => void;
  verseNotes?: Record<string, string>;
  onSaveVerseNote?: (verseKey: string, note: string) => void;
}

const PRACTICE_MODES: Array<{ id: PracticeMode; label: string }> = [
  { id: 'full', label: 'Full Study' },
  { id: 'trope', label: 'Trope Only' },
  { id: 'vowels', label: 'Vowels Only' },
  { id: 'scroll', label: 'Sefer Torah' },
];

const MASTERY_OPTIONS: Array<{
  id: MasteryStatus;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeClass: string;
}> = [
  {
    id: 'not_started',
    label: 'New',
    icon: Circle,
    activeClass:
      'border-[#696054] bg-[#696054]/10 text-[#1C1917] dark:border-[#A69C8E] dark:bg-[#A69C8E]/15 dark:text-[#F2ECE1]',
  },
  {
    id: 'learning',
    label: 'Learning',
    icon: Clock,
    activeClass:
      'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]',
  },
  {
    id: 'review',
    label: 'Needs Review',
    icon: HelpCircle,
    activeClass:
      'border-[#9A6B26] bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365] dark:bg-[#E2B365]/15 dark:text-[#FCD34D]',
  },
  {
    id: 'mastered',
    label: 'Mastered',
    icon: CheckCircle2,
    activeClass:
      'border-[#166534] bg-[#166534]/10 text-[#166534] dark:border-[#4ADE80] dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]',
  },
];

export const PracticeStudio: React.FC<PracticeStudioProps> = ({
  readings,
  activeReading,
  activeVerseIndex,
  rangeLimit,
  activeSessionName,
  currentParsha,
  favorites,
  pinnedVerses,
  jumpScrollNonce,
  lastAutosavedAt,
  settings,
  progress,
  streakDays,
  isOnline,
  externalOverlayOpen = false,
  onOpenShortcuts,
  onOpenCsvExport,
  onOpenFavoritesDrawer,
  onSelectReading,
  onOpenBuiltInTorah,
  onOpenFavorite,
  onToggleFavorite,
  onTogglePinVerse,
  onUpdatePinNote,
  onRemovePinVerse,
  onJumpToPinnedVerse,
  onJumpToCurrentParsha,
  onOpenHolidayReading,
  onSelectVerseIndex,
  onClearRangeLimit,
  onUpdateSettings,
  onSetMastery,
  onRecordPractice,
  onCreateSession,
  verseNotes = {},
  onSaveVerseNote,
}) => {
  const { t } = useI18n();
  const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null);
  const [playingWordIndex, setPlayingWordIndex] = useState<number | null>(null);
  const [isPlayingVerse, setIsPlayingVerse] = useState(false);
  const [loopVerse, setLoopVerse] = useState(false);
  const [callAndResponse, setCallAndResponse] = useState(false);
  const [autoRampTempo, setAutoRampTempo] = useState(false);
  const [echoCountdown, setEchoCountdown] = useState<{
    remainingMs: number;
    totalMs: number;
  } | null>(null);
  const [peekedWordKey, setPeekedWordKey] = useState<string | null>(null);
  const [peekedVerseIdx, setPeekedVerseIdx] = useState<number | null>(null);
  const [showSaveSessionModal, setShowSaveSessionModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showBlessingsModal, setShowBlessingsModal] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [verseNoteDraft, setVerseNoteDraft] = useState('');
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [showWholeTorahModal, setShowWholeTorahModal] = useState(false);
  const [wholeTorahInitialTab, setWholeTorahInitialTab] = useState<BrowseMode>('toc');
  const [showTocDrawer, setShowTocDrawer] = useState(false);
  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);
  const [masteryHighlightFilter, setMasteryHighlightFilter] = useState<'all' | 'review' | 'learning'>(
    'all'
  );
  const [zenMode, setZenMode] = useState(false);
  const [yadMode, setYadMode] = useState(false);
  const [yadWordIndex, setYadWordIndex] = useState(0);
  const [showTrickyWords, setShowTrickyWords] = useState(false);
  const [wordPopover, setWordPopover] = useState<{
    item: StreamVerseItem;
    word: ParsedWord;
    anchor: WordPopoverAnchor;
  } | null>(null);
  const echoTimerRef = useRef<number | null>(null);
  const echoIntervalRef = useRef<number | null>(null);
  const isDrillActiveRef = useRef(false);
  const playbackConfigRef = useRef({
    tempo: settings.tempo,
    vocalRegister: settings.vocalRegister,
    nusach: settings.nusach,
    loopVerse,
    callAndResponse,
    autoRampTempo,
    yadMode,
  });
  playbackConfigRef.current = {
    tempo: settings.tempo,
    vocalRegister: settings.vocalRegister,
    nusach: settings.nusach,
    loopVerse,
    callAndResponse,
    autoRampTempo,
    yadMode,
  };

  const clearEchoTimers = useCallback(() => {
    if (echoTimerRef.current !== null) {
      window.clearTimeout(echoTimerRef.current);
      echoTimerRef.current = null;
    }
    if (echoIntervalRef.current !== null) {
      window.clearInterval(echoIntervalRef.current);
      echoIntervalRef.current = null;
    }
    setEchoCountdown(null);
  }, []);
  const wakeLock = useWakeLock();
  const activePaperSurface = useMemo(
    () => getPaperSurfaceOption(settings.paperSurface),
    [settings.paperSurface]
  );
  const activeNusachMeta = useMemo(
    () => NUSACH_OPTIONS.find((n) => n.id === settings.nusach) ?? NUSACH_OPTIONS[0],
    [settings.nusach]
  );
  const [shortcutToast, setShortcutToast] = useState<{ key: string; label: string } | null>(null);
  const shortcutToastTimerRef = useRef<number | null>(null);

  const flashShortcutToast = useCallback((key: string, label: string) => {
    setShortcutToast({ key, label });
    if (shortcutToastTimerRef.current !== null) {
      window.clearTimeout(shortcutToastTimerRef.current);
    }
    shortcutToastTimerRef.current = window.setTimeout(() => {
      setShortcutToast(null);
      shortcutToastTimerRef.current = null;
    }, 1700);
  }, []);

  useEffect(() => {
    return () => {
      if (shortcutToastTimerRef.current !== null) {
        window.clearTimeout(shortcutToastTimerRef.current);
      }
    };
  }, []);

  // Infinite scroll & progressive rendering state
  const [appendedItems, setAppendedItems] = useState<StreamVerseItem[]>([]);
  const [renderedCount, setRenderedCount] = useState<number>(40);
  const [isLoadingNextChunk, setIsLoadingNextChunk] = useState(false);
  const [reachedEndOfTorah, setReachedEndOfTorah] = useState(false);
  const [selectedAppendedIndex, setSelectedAppendedIndex] = useState<number | null>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);
  const isLoadingChunkRef = useRef(false);
  const parsedCacheRef = useRef<Map<string, ParsedWord[]>>(new Map());

  // Quick Save Session form state
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionStart, setSessionStart] = useState(0);
  const [sessionEnd, setSessionEnd] = useState(Math.max(0, activeReading.verses.length - 1));
  const [sessionNotes, setSessionNotes] = useState('');

  // Tikkun studio dynamic scale slider: optionally scales line height proportionally with font size
  const [syncLeadingWithScale, setSyncLeadingWithScale] = useState(true);

  // Beginner onboarding guide, toolbar secondary options tray, and numbered sidebar setting groups
  const [showBeginnerGuide, setShowBeginnerGuide] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tikun_korim_guide_dismissed_v1') !== '1';
    } catch {
      return true;
    }
  });
  const [presetNotice, setPresetNotice] = useState<string | null>(null);
  const [showMoreToolbarOptions, setShowMoreToolbarOptions] = useState(false);
  const [openSettingsGroup, setOpenSettingsGroup] = useState<
    'script' | 'aids' | 'layout' | 'spacing' | null
  >(null);

  const handleDismissGuide = () => {
    setShowBeginnerGuide(false);
    try {
      localStorage.setItem('tikun_korim_guide_dismissed_v1', '1');
    } catch {
      // ignore
    }
  };

  const handleToggleGuide = () => {
    setShowBeginnerGuide((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('tikun_korim_guide_dismissed_v1', next ? '0' : '1');
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleApplyStudyPreset = (presetId: StudyPresetId, partial: Partial<AppSettings>) => {
    onUpdateSettings(partial);
    const meta = STUDY_PRESETS.find((p) => p.id === presetId);
    setPresetNotice(`Applied "${meta?.label ?? presetId}" preset.`);
    window.setTimeout(() => setPresetNotice(null), 3500);
  };

  const visibleStart = rangeLimit ? Math.max(0, rangeLimit.start) : 0;
  const visibleEnd = rangeLimit
    ? Math.min(activeReading.verses.length - 1, rangeLimit.end)
    : activeReading.verses.length - 1;

  const safeVerseIndex = Math.max(visibleStart, Math.min(activeVerseIndex, visibleEnd));
  const canInfiniteExtend =
    settings.infiniteScroll && !rangeLimit && isTorahBook(activeReading.book);

  const baseStreamItems = useMemo<StreamVerseItem[]>(() => {
    const list: StreamVerseItem[] = [];
    for (let i = visibleStart; i <= visibleEnd; i++) {
      const v = activeReading.verses[i];
      if (!v) continue;
      list.push({
        streamIndex: list.length,
        baseVerseIdx: i,
        book: activeReading.book,
        chapter: v.chapter,
        verse: v.verse,
        hebrew: v.hebrew,
        english: v.english,
        chabadNote: v.chabadNote,
        parshaBreak: v.parshaBreak,
        verseKey: `${activeReading.id}:${v.chapter}:${v.verse}`,
      });
    }
    return list;
  }, [activeReading, visibleStart, visibleEnd]);

  const streamItems = useMemo<StreamVerseItem[]>(() => {
    if (appendedItems.length === 0) return baseStreamItems;
    const baseLen = baseStreamItems.length;
    return [
      ...baseStreamItems,
      ...appendedItems.map((item, idx) => ({
        ...item,
        streamIndex: baseLen + idx,
      })),
    ];
  }, [baseStreamItems, appendedItems]);

  // Reset infinite-scroll appended chapters whenever reading, range, or infiniteScroll toggle changes
  useEffect(() => {
    setAppendedItems([]);
    setReachedEndOfTorah(false);
    setSelectedAppendedIndex(null);
    isLoadingChunkRef.current = false;
    setIsLoadingNextChunk(false);
    const totalBase = Math.max(1, visibleEnd - visibleStart + 1);
    if (settings.infiniteScroll) {
      setRenderedCount(Math.min(totalBase, Math.max(40, safeVerseIndex - visibleStart + 24)));
    } else {
      setRenderedCount(totalBase);
    }
  }, [activeReading.id, visibleStart, visibleEnd, settings.infiniteScroll]);

  // Clear appended selection when external activeVerseIndex changes
  useEffect(() => {
    setSelectedAppendedIndex(null);
  }, [activeVerseIndex, activeReading.id]);

  const activeStreamIdx =
    selectedAppendedIndex !== null && selectedAppendedIndex < streamItems.length
      ? selectedAppendedIndex
      : Math.max(0, Math.min(safeVerseIndex - visibleStart, Math.max(0, streamItems.length - 1)));

  const currentVerse: StreamVerseItem = streamItems[activeStreamIdx] ??
    baseStreamItems[0] ?? {
      streamIndex: 0,
      baseVerseIdx: 0,
      book: activeReading.book,
      chapter: 1,
      verse: 1,
      hebrew: '',
      verseKey: `${activeReading.id}:1:1`,
    };
  const currentVerseKey = currentVerse.verseKey;

  // Smooth-scroll to the jumped verse row whenever a pinned bookmark jump is requested
  useEffect(() => {
    if (jumpScrollNonce === 0) return;
    setSelectedAppendedIndex(null);
    const targetStreamIdx = Math.max(
      0,
      Math.min(safeVerseIndex - visibleStart, Math.max(0, streamItems.length - 1))
    );
    setRenderedCount((prev) => Math.max(prev, targetStreamIdx + 20));
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`verse-row-${targetStreamIdx}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [jumpScrollNonce, safeVerseIndex, visibleStart, streamItems.length]);

  const pinnedIdSet = useMemo(() => new Set(pinnedVerses.map((p) => p.id)), [pinnedVerses]);

  const getPinIdForStreamVerse = (v: StreamVerseItem): string => {
    const rid =
      v.baseVerseIdx !== null
        ? activeReading.id
        : isTorahBook(v.book)
          ? `torah-ch-${v.book.toLowerCase()}-${v.chapter}`
          : activeReading.id;
    return `${rid}:${v.chapter}:${v.verse}`;
  };

  const buildPinDraftForVerse = (v: StreamVerseItem): Omit<PinnedVerse, 'pinnedAt'> => {
    const isAppendedChapter = v.baseVerseIdx === null && isTorahBook(v.book);
    const rid = isAppendedChapter
      ? `torah-ch-${v.book.toLowerCase()}-${v.chapter}`
      : activeReading.id;
    const words = v.hebrew.trim().split(/\s+/);
    const snippet = words.slice(0, 6).join(' ') + (words.length > 6 ? '…' : '');
    return {
      id: `${rid}:${v.chapter}:${v.verse}`,
      readingId: rid,
      readingTitle: isAppendedChapter ? `${v.book} — Chapter ${v.chapter}` : activeReading.title,
      readingHebrewTitle: isAppendedChapter ? `${v.book} ${v.chapter}` : activeReading.hebrewTitle,
      book: v.book,
      sefariaRef: isAppendedChapter ? `${v.book} ${v.chapter}` : activeReading.sefariaRef,
      chapter: v.chapter,
      verse: v.verse,
      hebrewSnippet: snippet,
    };
  };

  const isCurrentVersePinned = pinnedIdSet.has(getPinIdForStreamVerse(currentVerse));

  const effectiveRenderedCount = settings.infiniteScroll
    ? Math.min(streamItems.length, Math.max(renderedCount, activeStreamIdx + 12))
    : baseStreamItems.length;

  const renderedStreamItems = useMemo(
    () => streamItems.slice(0, effectiveRenderedCount),
    [streamItems, effectiveRenderedCount]
  );

  const loadNextChunk = useCallback(async (): Promise<number> => {
    if (!canInfiniteExtend || reachedEndOfTorah || isLoadingChunkRef.current) return 0;
    const last = streamItems[streamItems.length - 1];
    if (!last || !isTorahBook(last.book)) return 0;

    isLoadingChunkRef.current = true;
    setIsLoadingNextChunk(true);
    try {
      const nextChunk = await loadNextTorahChunk(last.book, last.chapter, last.verse);
      if (!nextChunk || nextChunk.verses.length === 0) {
        setReachedEndOfTorah(true);
        return 0;
      }

      const existingKeys = new Set(streamItems.map((s) => `${s.book}:${s.chapter}:${s.verse}`));
      const freshItems: StreamVerseItem[] = [];
      for (const v of nextChunk.verses) {
        const dedup = `${v.book}:${v.chapter}:${v.verse}`;
        if (existingKeys.has(dedup)) continue;
        existingKeys.add(dedup);
        freshItems.push({
          streamIndex: 0,
          baseVerseIdx: null,
          book: v.book,
          chapter: v.chapter,
          verse: v.verse,
          hebrew: v.hebrew,
          english: v.english,
          chabadNote: v.chabadNote,
          parshaBreak: v.parshaBreak,
          verseKey: `torah-${v.book.toLowerCase()}:${v.chapter}:${v.verse}`,
        });
      }

      if (freshItems.length > 0) {
        setAppendedItems((prev) => [...prev, ...freshItems]);
        setRenderedCount((prev) => prev + freshItems.length);
      }
      return freshItems.length;
    } catch {
      return 0;
    } finally {
      isLoadingChunkRef.current = false;
      setIsLoadingNextChunk(false);
    }
  }, [canInfiniteExtend, reachedEndOfTorah, streamItems]);

  const maybeExtendInfiniteStream = useCallback(() => {
    if (!settings.infiniteScroll) return;
    if (effectiveRenderedCount < streamItems.length) {
      setRenderedCount((prev) => Math.min(streamItems.length, prev + 36));
    } else if (canInfiniteExtend && !reachedEndOfTorah) {
      void loadNextChunk();
    }
  }, [
    settings.infiniteScroll,
    effectiveRenderedCount,
    streamItems.length,
    canInfiniteExtend,
    reachedEndOfTorah,
    loadNextChunk,
  ]);

  // IntersectionObserver + scroll fallback for rock-solid automatic infinite scroll in Two-Column Tikkun view
  useEffect(() => {
    if (settings.layoutMode !== 'tikkun' || !settings.infiniteScroll) return;
    const sentinel = loadMoreSentinelRef.current;

    let observer: IntersectionObserver | null = null;
    if (sentinel && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            maybeExtendInfiniteStream();
          }
        },
        { rootMargin: '650px 0px' }
      );
      observer.observe(sentinel);
    }

    let rafId: number | null = null;
    const checkNearBottom = () => {
      rafId = null;
      const docHeight = document.documentElement.scrollHeight;
      const scrollBottom = window.innerHeight + window.scrollY;
      if (scrollBottom >= docHeight - 800) {
        maybeExtendInfiniteStream();
      }
    };

    const handleScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(checkNearBottom);
    };

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    // If current reading is short enough that the bottom is already near viewport, auto-fill smoothly
    const initialCheckTimer = window.setTimeout(checkNearBottom, 180);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(initialCheckTimer);
    };
  }, [
    settings.layoutMode,
    settings.infiniteScroll,
    maybeExtendInfiniteStream,
  ]);

  const parsedCurrentWords = useMemo(() => {
    const cacheKey = `${currentVerse.verseKey}:${currentVerse.hebrew.length}`;
    const cached = parsedCacheRef.current.get(cacheKey);
    if (cached) return cached;
    const parsed = parseHebrewVerse(currentVerse?.hebrew ?? '');
    parsedCacheRef.current.set(cacheKey, parsed);
    return parsed;
  }, [currentVerse]);

  const clauses = useMemo(() => segmentIntoClauses(parsedCurrentWords), [parsedCurrentWords]);

  const parsedRenderedMap = useMemo(() => {
    const map = new Map<number, ParsedWord[]>();
    for (const item of renderedStreamItems) {
      const cacheKey = `${item.verseKey}:${item.hebrew.length}`;
      let parsed = parsedCacheRef.current.get(cacheKey);
      if (!parsed) {
        parsed = parseHebrewVerse(item.hebrew);
        parsedCacheRef.current.set(cacheKey, parsed);
      }
      map.set(item.streamIndex, parsed);
    }
    return map;
  }, [renderedStreamItems]);

  const minimapAliyahMarkers = useMemo<MinimapAliyahMarker[]>(() => {
    const labelToShort: Record<string, string> = {
      ראשון: 'א׳',
      שני: 'ב׳',
      שלישי: 'ג׳',
      רביעי: 'ד׳',
      חמישי: 'ה׳',
      שישי: 'ו׳',
      שביעי: 'ז׳',
      מפטיר: 'מ׳',
    };
    const markers: MinimapAliyahMarker[] = [];
    for (const item of streamItems) {
      if (!isTorahBook(item.book)) continue;
      const boundary = getAliyahStartingAt(item.book, item.chapter, item.verse);
      if (boundary) {
        markers.push({
          index: item.streamIndex,
          shortHebrew: labelToShort[boundary.hebrewLabel] ?? toHebrewNumeral(markers.length + 1),
          label: `${boundary.label} (${item.chapter}:${item.verse})`,
        });
      }
    }
    return markers;
  }, [streamItems]);

  // Stop audio and echo drills when changing verse or reading
  useEffect(() => {
    isDrillActiveRef.current = false;
    clearEchoTimers();
    tropeAudio.stop();
    setIsPlayingVerse(false);
    setPlayingWordIndex(null);
    setSelectedWordIndex(0);
    setYadWordIndex(0);
    setPeekedWordKey(null);
    setWordPopover(null);
  }, [activeReading.id, activeStreamIdx, clearEchoTimers]);

  // Sync personal verse note editor with the active verse
  useEffect(() => {
    setVerseNoteDraft(verseNotes[currentVerseKey] ?? '');
    setNoteSavedFlash(false);
  }, [currentVerseKey, verseNotes]);

  useEffect(() => {
    setWordPopover(null);
  }, [settings.layoutMode]);

  useEffect(() => {
    return () => {
      isDrillActiveRef.current = false;
      clearEchoTimers();
      tropeAudio.stop();
    };
  }, [clearEchoTimers]);

  // Reading mastery tally (mastered, learning, high-rep learning, and flagged for review)
  const HIGH_LEARNING_REP_THRESHOLD = 3;

  const readingStats = useMemo(() => {
    let mastered = 0;
    let learning = 0;
    let highLearning = 0;
    let review = 0;
    let total = 0;
    for (let i = visibleStart; i <= visibleEnd; i++) {
      const v = activeReading.verses[i];
      if (!v) continue;
      total += 1;
      const k = `${activeReading.id}:${v.chapter}:${v.verse}`;
      const entry = progress[k];
      if (!entry) continue;
      if (entry.status === 'mastered') {
        mastered += 1;
      } else if (entry.status === 'review') {
        review += 1;
      } else if (entry.status === 'learning') {
        learning += 1;
        if (entry.practiceCount >= HIGH_LEARNING_REP_THRESHOLD) {
          highLearning += 1;
        }
      }
    }
    return { mastered, learning, highLearning, review, total };
  }, [activeReading, progress, visibleStart, visibleEnd]);

  const getVerseHighlightTier = useCallback(
    (verseKey: string): 'review' | 'high-learning' | 'learning' | null => {
      if (!settings.highlightMasteryVerses) return null;
      const entry = progress[verseKey];
      if (!entry) return null;
      if (entry.status === 'review') {
        return masteryHighlightFilter === 'learning' ? null : 'review';
      }
      if (entry.status === 'learning') {
        if (masteryHighlightFilter === 'review') return null;
        return entry.practiceCount >= HIGH_LEARNING_REP_THRESHOLD ? 'high-learning' : 'learning';
      }
      return null;
    },
    [settings.highlightMasteryVerses, progress, masteryHighlightFilter]
  );

  const highlightedStreamIndices = useMemo(() => {
    const indices: number[] = [];
    for (const item of streamItems) {
      if (getVerseHighlightTier(item.verseKey) !== null) {
        indices.push(item.streamIndex);
      }
    }
    return indices;
  }, [streamItems, getVerseHighlightTier]);

  const inspectedWord =
    selectedWordIndex !== null && parsedCurrentWords[selectedWordIndex]
      ? parsedCurrentWords[selectedWordIndex]
      : parsedCurrentWords[0] ?? null;

  const inspectedTrope =
    inspectedWord?.primaryTropeId ? TROPE_BY_ID[inspectedWord.primaryTropeId] ?? null : null;

  const currentMastery: MasteryStatus = progress[currentVerseKey]?.status ?? 'not_started';

  const selectStreamItem = (item: StreamVerseItem) => {
    if (item.baseVerseIdx !== null) {
      setSelectedAppendedIndex(null);
      onSelectVerseIndex(item.baseVerseIdx);
    } else {
      setSelectedAppendedIndex(item.streamIndex);
    }
  };

  const handleCycleVerseMastery = (verseKey: string) => {
    const cur = progress[verseKey]?.status ?? 'not_started';
    const next: MasteryStatus =
      cur === 'not_started'
        ? 'learning'
        : cur === 'learning'
          ? 'review'
          : cur === 'review'
            ? 'mastered'
            : 'not_started';
    onSetMastery(verseKey, next);
  };

  const handleQuickToggleReview = (verseKey: string) => {
    const cur = progress[verseKey]?.status ?? 'not_started';
    onSetMastery(verseKey, cur === 'review' ? 'not_started' : 'review');
  };

  const startVerseRep = (wordsToPlay: ParsedWord[], tempoOverride?: number) => {
    const cfg = playbackConfigRef.current;
    const effectiveTempo = tempoOverride ?? cfg.tempo;
    clearEchoTimers();
    isDrillActiveRef.current = true;
    setIsPlayingVerse(true);

    tropeAudio.playVerse(wordsToPlay, {
      tempo: effectiveTempo,
      register: cfg.vocalRegister,
      nusach: cfg.nusach,
      loop: cfg.loopVerse && !cfg.callAndResponse && !cfg.autoRampTempo,
      onWordChange: (idx) => {
        setPlayingWordIndex(idx);
        if (idx !== null) {
          setSelectedWordIndex(idx);
          if (playbackConfigRef.current.yadMode) setYadWordIndex(idx);
        }
      },
      onComplete: () => {
        if (!isDrillActiveRef.current) {
          setIsPlayingVerse(false);
          setPlayingWordIndex(null);
          return;
        }
        const liveCfg = playbackConfigRef.current;
        const nextTempo = liveCfg.autoRampTempo
          ? Math.min(1.3, Number((effectiveTempo + 0.1).toFixed(1)))
          : liveCfg.tempo;

        if (liveCfg.callAndResponse) {
          setPlayingWordIndex(null);
          const totalMs = Math.max(
            2400,
            Math.min(14000, wordsToPlay.length * Math.round(720 / effectiveTempo))
          );
          const startedAt = Date.now();
          setEchoCountdown({ remainingMs: totalMs, totalMs });
          echoIntervalRef.current = window.setInterval(() => {
            const left = Math.max(0, totalMs - (Date.now() - startedAt));
            setEchoCountdown({ remainingMs: left, totalMs });
          }, 100);
          echoTimerRef.current = window.setTimeout(() => {
            clearEchoTimers();
            if (!isDrillActiveRef.current) {
              setIsPlayingVerse(false);
              return;
            }
            const afterCfg = playbackConfigRef.current;
            if (afterCfg.loopVerse) {
              const rampTempo = afterCfg.autoRampTempo
                ? Math.min(1.3, Number((effectiveTempo + 0.1).toFixed(1)))
                : afterCfg.tempo;
              if (afterCfg.autoRampTempo && rampTempo > effectiveTempo) {
                onUpdateSettings({ tempo: rampTempo });
              }
              startVerseRep(wordsToPlay, rampTempo);
            } else {
              isDrillActiveRef.current = false;
              setIsPlayingVerse(false);
              setPlayingWordIndex(null);
            }
          }, totalMs);
          return;
        }

        if (liveCfg.loopVerse && liveCfg.autoRampTempo) {
          setPlayingWordIndex(null);
          if (nextTempo > effectiveTempo) {
            onUpdateSettings({ tempo: nextTempo });
          }
          echoTimerRef.current = window.setTimeout(() => {
            echoTimerRef.current = null;
            if (!isDrillActiveRef.current) {
              setIsPlayingVerse(false);
              return;
            }
            startVerseRep(wordsToPlay, nextTempo);
          }, 450);
          return;
        }

        isDrillActiveRef.current = false;
        setIsPlayingVerse(false);
        setPlayingWordIndex(null);
      },
    });
  };

  const handleTogglePlayVerse = () => {
    if (isPlayingVerse || echoCountdown !== null) {
      isDrillActiveRef.current = false;
      clearEchoTimers();
      tropeAudio.stop();
      setIsPlayingVerse(false);
      setPlayingWordIndex(null);
      return;
    }

    onRecordPractice(currentVerseKey);
    startVerseRep(parsedCurrentWords);
  };

  const handleShareCurrentReading = async () => {
    const url = buildShareAssignmentUrl({
      readingId: activeReading.id,
      verseIndex: currentVerse.baseVerseIdx ?? activeVerseIndex,
      startIndex: rangeLimit?.start,
      endIndex: rangeLimit?.end,
      layoutMode: settings.layoutMode,
      practiceMode: settings.practiceMode,
      nusach: settings.nusach,
      label: activeSessionName || activeReading.title,
    });
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setShareLinkCopied(true);
      flashShortcutToast('Link', 'Copied shareable assignment link');
      window.setTimeout(() => setShareLinkCopied(false), 2200);
    }
  };

  const handleCommitVerseNote = (value: string) => {
    if (!onSaveVerseNote) return;
    const prev = verseNotes[currentVerseKey] ?? '';
    if (value.trim() === prev.trim()) return;
    onSaveVerseNote(currentVerseKey, value);
    setNoteSavedFlash(true);
    window.setTimeout(() => setNoteSavedFlash(false), 1800);
  };

  const handleWordClick = (
    item: StreamVerseItem,
    word: ParsedWord,
    anchorEl?: HTMLElement | null
  ) => {
    if (item.streamIndex !== activeStreamIdx) {
      selectStreamItem(item);
    }
    setSelectedWordIndex(word.index);
    if (yadMode) {
      setYadWordIndex(word.index);
    }

    // In scroll test mode or veiled study mode, clicking peeks this exact word
    const wKey = `${item.streamIndex}:${word.index}`;
    setPeekedWordKey((prev) => (prev === wKey ? null : wKey));

    // Anchor inline word inspector popover if enabled (or in Zen mode where right sidebar is hidden)
    if ((settings.inlineWordPopover || zenMode) && anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      setWordPopover({
        item,
        word,
        anchor: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          top: rect.top,
          bottom: rect.bottom,
        },
      });
    }

    // Stop verse playback if running, then play clicked word's trope motif
    isDrillActiveRef.current = false;
    clearEchoTimers();
    setIsPlayingVerse(false);
    setPlayingWordIndex(word.index);
    tropeAudio.playWord(word, {
      tempo: settings.tempo,
      register: settings.vocalRegister,
      nusach: settings.nusach,
      onComplete: () => {
        setPlayingWordIndex(null);
      },
    });
  };

  const handleStepYadWord = useCallback(
    (delta: 1 | -1) => {
      if (parsedCurrentWords.length === 0) return;
      const nextIdx = yadWordIndex + delta;
      if (nextIdx >= 0 && nextIdx < parsedCurrentWords.length) {
        setYadWordIndex(nextIdx);
        setSelectedWordIndex(nextIdx);
        const targetWord = parsedCurrentWords[nextIdx];
        if (targetWord) {
          setPlayingWordIndex(targetWord.index);
          tropeAudio.playWord(targetWord, {
            tempo: settings.tempo,
            register: settings.vocalRegister,
            nusach: settings.nusach,
            onComplete: () => setPlayingWordIndex(null),
          });
        }
      } else if (delta === 1 && activeStreamIdx < streamItems.length - 1) {
        const nextVerseItem = streamItems[activeStreamIdx + 1];
        if (nextVerseItem) {
          selectStreamItem(nextVerseItem);
          setYadWordIndex(0);
          if (settings.layoutMode === 'tikkun') {
            window.requestAnimationFrame(() => {
              document
                .getElementById(`verse-row-${nextVerseItem.streamIndex}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
          }
        }
      } else if (delta === -1 && activeStreamIdx > 0) {
        const prevVerseItem = streamItems[activeStreamIdx - 1];
        if (prevVerseItem) {
          selectStreamItem(prevVerseItem);
          setYadWordIndex(0);
        }
      }
    },
    [
      parsedCurrentWords,
      yadWordIndex,
      settings.tempo,
      settings.vocalRegister,
      settings.nusach,
      settings.layoutMode,
      activeStreamIdx,
      streamItems,
    ]
  );

  const handleJumpToTrickyWord = (verseIdx: number, wordIdx: number, tropeId?: string) => {
    const targetItem = streamItems.find((item) => item.baseVerseIdx === verseIdx);
    if (targetItem) {
      if (settings.infiniteScroll && targetItem.streamIndex >= effectiveRenderedCount) {
        setRenderedCount(Math.min(streamItems.length, targetItem.streamIndex + 24));
      }
      selectStreamItem(targetItem);
      window.setTimeout(() => {
        setSelectedWordIndex(wordIdx);
        if (yadMode) setYadWordIndex(wordIdx);
        if (settings.layoutMode === 'tikkun') {
          scrollStreamVerseIntoView(targetItem.streamIndex);
        }
      }, 60);
    } else {
      onSelectVerseIndex(verseIdx);
      window.setTimeout(() => setSelectedWordIndex(wordIdx), 60);
    }
    if (tropeId) {
      tropeAudio.playTrope(tropeId, {
        tempo: settings.tempo,
        register: settings.vocalRegister,
        nusach: settings.nusach,
      });
    }
  };

  const handleAdvanceFocusVerse = async () => {
    if (activeStreamIdx < streamItems.length - 1) {
      selectStreamItem(streamItems[activeStreamIdx + 1]);
      return;
    }
    if (canInfiniteExtend && !reachedEndOfTorah) {
      const nextIdx = streamItems.length;
      const added = await loadNextChunk();
      if (added > 0) {
        setSelectedAppendedIndex(nextIdx);
      }
    }
  };

  const scrollStreamVerseIntoView = useCallback((idx: number) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`verse-row-${idx}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, []);

  const jumpToHighlightedVerse = (direction: 1 | -1) => {
    if (highlightedStreamIndices.length === 0) return;
    let targetStreamIdx: number;
    if (direction === 1) {
      const next = highlightedStreamIndices.find((idx) => idx > activeStreamIdx);
      targetStreamIdx = next !== undefined ? next : highlightedStreamIndices[0];
    } else {
      const prevCandidates = highlightedStreamIndices.filter((idx) => idx < activeStreamIdx);
      targetStreamIdx =
        prevCandidates.length > 0
          ? prevCandidates[prevCandidates.length - 1]
          : highlightedStreamIndices[highlightedStreamIndices.length - 1];
    }
    const targetItem = streamItems[targetStreamIdx];
    if (!targetItem) return;
    if (settings.infiniteScroll && targetStreamIdx >= effectiveRenderedCount) {
      setRenderedCount(Math.min(streamItems.length, targetStreamIdx + 20));
    }
    selectStreamItem(targetItem);
    if (settings.layoutMode === 'tikkun') {
      window.setTimeout(() => scrollStreamVerseIntoView(targetStreamIdx), 60);
    }
  };

  const stepVerseByKeyboard = useCallback(
    async (delta: 1 | -1) => {
      if (delta === -1) {
        if (activeStreamIdx > 0) {
          const prevIdx = activeStreamIdx - 1;
          selectStreamItem(streamItems[prevIdx]);
          if (settings.layoutMode === 'tikkun') {
            scrollStreamVerseIntoView(prevIdx);
          }
        }
        return;
      }

      // Stepping forward (+1)
      const nextIdx = activeStreamIdx + 1;
      if (nextIdx < streamItems.length) {
        if (settings.infiniteScroll && nextIdx >= effectiveRenderedCount - 6) {
          setRenderedCount((prev) => Math.min(streamItems.length, Math.max(prev + 36, nextIdx + 16)));
        }
        selectStreamItem(streamItems[nextIdx]);
        if (settings.layoutMode === 'tikkun') {
          scrollStreamVerseIntoView(nextIdx);
        }
        // Pre-fetch next Torah chapter when within 6 verses of the end
        if (nextIdx >= streamItems.length - 6 && canInfiniteExtend && !reachedEndOfTorah) {
          void loadNextChunk();
        }
        return;
      }

      if (canInfiniteExtend && !reachedEndOfTorah) {
        const appendedStartIdx = streamItems.length;
        const added = await loadNextChunk();
        if (added > 0) {
          setSelectedAppendedIndex(appendedStartIdx);
          if (settings.layoutMode === 'tikkun') {
            window.setTimeout(() => scrollStreamVerseIntoView(appendedStartIdx), 80);
          }
        }
      }
    },
    [
      activeStreamIdx,
      streamItems,
      settings.layoutMode,
      settings.infiniteScroll,
      effectiveRenderedCount,
      canInfiniteExtend,
      reachedEndOfTorah,
      loadNextChunk,
      scrollStreamVerseIntoView,
    ]
  );

  // Global keyboard shortcuts: navigation, Tikkun layout & script, playback, reading controls, and bookmarking
  const keyboardStateRef = useRef({
    otherModalsOpen: false,
    showPinnedDrawer: false,
    showTocDrawer: false,
    externalOverlayOpen: false,
    layoutMode: settings.layoutMode,
    practiceMode: settings.practiceMode,
    scrollFont: settings.scrollFont,
    swapTikkunColumns: settings.swapTikkunColumns,
    hideVerseBoxes: settings.hideVerseBoxes,
    theme: settings.theme,
    infiniteScroll: settings.infiniteScroll,
    canInfiniteExtend,
    reachedEndOfTorah,
    effectiveRenderedCount,
    streamItems,
    currentVerse,
    veilStudyColumn: settings.veilStudyColumn,
    colorCodeTropes: settings.colorCodeTropes,
    clearNikud: settings.clearNikud,
    highlightMasteryVerses: settings.highlightMasteryVerses,
    zenMode,
    yadMode,
    wordPopoverOpen: wordPopover !== null,
    hebrewFontScale: settings.hebrewFontScale,
    syncLeadingWithScale,
    tempo: settings.tempo,
    isPlayingVerse,
    stepVerseByKeyboard,
    handleStepYadWord,
    maybeExtendInfiniteStream,
    selectStreamItem,
    scrollStreamVerseIntoView,
    onTogglePinVerse,
    buildPinDraftForVerse,
    onUpdateSettings,
    handleTogglePlayVerse,
    flashShortcutToast,
  });

  keyboardStateRef.current = {
    otherModalsOpen:
      showSettingsModal || showSaveSessionModal || showWholeTorahModal || showBlessingsModal,
    showPinnedDrawer,
    showTocDrawer,
    externalOverlayOpen,
    layoutMode: settings.layoutMode,
    practiceMode: settings.practiceMode,
    scrollFont: settings.scrollFont,
    swapTikkunColumns: settings.swapTikkunColumns,
    hideVerseBoxes: settings.hideVerseBoxes,
    theme: settings.theme,
    infiniteScroll: settings.infiniteScroll,
    canInfiniteExtend,
    reachedEndOfTorah,
    effectiveRenderedCount,
    streamItems,
    currentVerse,
    veilStudyColumn: settings.veilStudyColumn,
    colorCodeTropes: settings.colorCodeTropes,
    clearNikud: settings.clearNikud,
    highlightMasteryVerses: settings.highlightMasteryVerses,
    zenMode,
    yadMode,
    wordPopoverOpen: wordPopover !== null,
    hebrewFontScale: settings.hebrewFontScale,
    syncLeadingWithScale,
    tempo: settings.tempo,
    isPlayingVerse,
    stepVerseByKeyboard,
    handleStepYadWord,
    maybeExtendInfiniteStream,
    selectStreamItem,
    scrollStreamVerseIntoView,
    onTogglePinVerse,
    buildPinDraftForVerse,
    onUpdateSettings,
    handleTogglePlayVerse,
    flashShortcutToast,
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const ctx = keyboardStateRef.current;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      const key = e.key;
      const isInteractiveTarget =
        target !== null &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.getAttribute('role') === 'button');

      // Esc -> close any open studio modal/drawer, or stop active cantillation playback
      if (key === 'Escape') {
        if (ctx.externalOverlayOpen) return;
        if (ctx.showTocDrawer) {
          e.preventDefault();
          setShowTocDrawer(false);
          return;
        }
        if (ctx.showPinnedDrawer) {
          e.preventDefault();
          setShowPinnedDrawer(false);
          return;
        }
        if (ctx.otherModalsOpen) {
          e.preventDefault();
          setShowSettingsModal(false);
          setShowSaveSessionModal(false);
          setShowWholeTorahModal(false);
          setShowBlessingsModal(false);
          return;
        }
        if (ctx.wordPopoverOpen) {
          e.preventDefault();
          setWordPopover(null);
          return;
        }
        if (ctx.isPlayingVerse) {
          e.preventDefault();
          isDrillActiveRef.current = false;
          clearEchoTimers();
          tropeAudio.stop();
          setIsPlayingVerse(false);
          setPlayingWordIndex(null);
          return;
        }
        if (ctx.zenMode) {
          e.preventDefault();
          setZenMode(false);
          ctx.flashShortcutToast('Esc', 'Exited Zen Mode');
          return;
        }
      }

      // O -> Toggle Table of Contents (TOC) Drawer
      if (
        (key === 'o' || key === 'O') &&
        !isInteractiveTarget &&
        !ctx.otherModalsOpen &&
        !ctx.showPinnedDrawer &&
        !ctx.externalOverlayOpen
      ) {
        e.preventDefault();
        const nextOpen = !ctx.showTocDrawer;
        setShowTocDrawer(nextOpen);
        ctx.flashShortcutToast('O', nextOpen ? 'Table of Contents' : 'Closed Table of Contents');
        return;
      }

      if (ctx.otherModalsOpen || ctx.showPinnedDrawer || ctx.showTocDrawer || ctx.externalOverlayOpen) return;

      // ArrowLeft / ArrowRight -> Step word-by-word when Yad Pointer mode is active (RTL: Left advances, Right goes back)
      if (ctx.yadMode && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        e.preventDefault();
        ctx.handleStepYadWord(key === 'ArrowLeft' ? 1 : -1);
        return;
      }

      // ArrowDown / j -> next verse (auto-loads next Torah chapter with infinite scroll)
      if (key === 'ArrowDown' || key === 'j' || key === 'J') {
        e.preventDefault();
        void ctx.stepVerseByKeyboard(1);
        return;
      }

      // ArrowUp / k -> previous verse
      if (key === 'ArrowUp' || key === 'k' || key === 'K') {
        e.preventDefault();
        void ctx.stepVerseByKeyboard(-1);
        return;
      }

      // PageDown or Space (when not focused on a button/link) -> smooth scroll down + trigger infinite scroll
      if (key === 'PageDown' || (key === ' ' && !e.shiftKey && !isInteractiveTarget)) {
        e.preventDefault();
        if (ctx.layoutMode === 'tikkun') {
          const stepPx = Math.max(280, Math.round(window.innerHeight * 0.78));
          window.scrollBy({ top: stepPx, behavior: 'smooth' });
          const projectedBottom = window.innerHeight + window.scrollY + stepPx;
          if (ctx.infiniteScroll && projectedBottom >= document.documentElement.scrollHeight - 1000) {
            ctx.maybeExtendInfiniteStream();
          }
        } else {
          void ctx.stepVerseByKeyboard(1);
        }
        return;
      }

      // PageUp or Shift+Space -> smooth scroll up
      if (key === 'PageUp' || (key === ' ' && e.shiftKey && !isInteractiveTarget)) {
        e.preventDefault();
        if (ctx.layoutMode === 'tikkun') {
          const stepPx = Math.max(280, Math.round(window.innerHeight * 0.78));
          window.scrollBy({ top: -stepPx, behavior: 'smooth' });
        } else {
          void ctx.stepVerseByKeyboard(-1);
        }
        return;
      }

      // Home -> jump to first verse
      if (key === 'Home') {
        e.preventDefault();
        if (ctx.streamItems.length > 0) {
          ctx.selectStreamItem(ctx.streamItems[0]);
          if (ctx.layoutMode === 'tikkun') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
        return;
      }

      // End -> jump to end of loaded stream and trigger infinite extension
      if (key === 'End') {
        e.preventDefault();
        const lastIdx = Math.max(0, ctx.effectiveRenderedCount - 1);
        if (ctx.streamItems[lastIdx]) {
          ctx.selectStreamItem(ctx.streamItems[lastIdx]);
          if (ctx.layoutMode === 'tikkun') {
            ctx.scrollStreamVerseIntoView(lastIdx);
          }
        }
        if (ctx.infiniteScroll) {
          ctx.maybeExtendInfiniteStream();
        }
        return;
      }

      // A or Enter (when not on a button/link) -> Play / Stop active verse cantillation
      if ((key === 'a' || key === 'A' || key === 'Enter') && !isInteractiveTarget) {
        e.preventDefault();
        ctx.handleTogglePlayVerse();
        return;
      }

      // L -> Toggle verse audio loop
      if ((key === 'l' || key === 'L') && !isInteractiveTarget) {
        e.preventDefault();
        setLoopVerse((prev) => !prev);
        return;
      }

      // [ / ] -> Decrease / Increase cantillation tempo
      if (key === '[' && !isInteractiveTarget) {
        e.preventDefault();
        const nextTempo = Math.max(0.6, Number((ctx.tempo - 0.1).toFixed(1)));
        ctx.onUpdateSettings({ tempo: nextTempo });
        return;
      }

      if (key === ']' && !isInteractiveTarget) {
        e.preventDefault();
        const nextTempo = Math.min(1.4, Number((ctx.tempo + 0.1).toFixed(1)));
        ctx.onUpdateSettings({ tempo: nextTempo });
        return;
      }

      // T -> Cycle layout: Two-Column Tikkun -> Verse Focus -> Full Sefer Torah Column
      if ((key === 't' || key === 'T') && !isInteractiveTarget) {
        e.preventDefault();
        const nextLayout: LayoutMode =
          ctx.layoutMode === 'tikkun'
            ? 'focus'
            : ctx.layoutMode === 'focus'
              ? 'column'
              : 'tikkun';
        ctx.onUpdateSettings({ layoutMode: nextLayout });
        ctx.flashShortcutToast(
          'T',
          nextLayout === 'tikkun'
            ? 'Two-Column Tikkun'
            : nextLayout === 'column'
              ? 'Sefer Torah Column (Amud)'
              : 'Verse Focus View'
        );
        return;
      }

      // G -> Toggle Full Sefer Torah Column (Amud) view directly
      if ((key === 'g' || key === 'G') && !isInteractiveTarget) {
        e.preventDefault();
        const nextLayout: LayoutMode = ctx.layoutMode === 'column' ? 'tikkun' : 'column';
        ctx.onUpdateSettings({ layoutMode: nextLayout });
        ctx.flashShortcutToast(
          'G',
          nextLayout === 'column' ? 'Sefer Torah Column (Amud)' : 'Two-Column Tikkun'
        );
        return;
      }

      // F / Shift+F -> Cycle Hebrew script font forward / backward across all 9 scripts
      if ((key === 'f' || key === 'F') && !isInteractiveTarget) {
        e.preventDefault();
        const idx = SCROLL_FONT_OPTIONS.findIndex((opt) => opt.id === ctx.scrollFont);
        const step = e.shiftKey ? -1 : 1;
        const nextIdx =
          ((idx >= 0 ? idx : 0) + step + SCROLL_FONT_OPTIONS.length) %
          SCROLL_FONT_OPTIONS.length;
        const nextFont = SCROLL_FONT_OPTIONS[nextIdx];
        ctx.onUpdateSettings({
          scrollFont: nextFont.id,
          useStamFont: nextFont.id !== 'classic',
        });
        ctx.flashShortcutToast(e.shiftKey ? 'Shift+F' : 'F', `Script: ${nextFont.label}`);
        return;
      }

      // 1 / 2 / 3 / 4 -> Switch Practice Mode (Full Study, Trope Only, Vowels Only, Sefer Torah)
      if ((key === '1' || key === '2' || key === '3' || key === '4') && !isInteractiveTarget) {
        e.preventDefault();
        const modeMap: Record<string, { id: PracticeMode; label: string }> = {
          '1': { id: 'full', label: 'Full Study' },
          '2': { id: 'trope', label: 'Trope Only' },
          '3': { id: 'vowels', label: 'Vowels Only' },
          '4': { id: 'scroll', label: 'Sefer Torah' },
        };
        const chosen = modeMap[key];
        ctx.onUpdateSettings({ practiceMode: chosen.id });
        ctx.flashShortcutToast(key, `Mode: ${chosen.label}`);
        return;
      }

      // S -> Swap Left / Right Tikkun Columns
      if ((key === 's' || key === 'S') && !isInteractiveTarget) {
        e.preventDefault();
        const nextSwap = !ctx.swapTikkunColumns;
        ctx.onUpdateSettings({ swapTikkunColumns: nextSwap });
        ctx.flashShortcutToast(
          'S',
          nextSwap ? 'Columns Swapped (Scroll Left)' : 'Standard Columns (Scroll Right)'
        );
        return;
      }

      // X -> Toggle Verse Boxes in Tikkun view
      if ((key === 'x' || key === 'X') && !isInteractiveTarget) {
        e.preventDefault();
        const nextHide = !ctx.hideVerseBoxes;
        ctx.onUpdateSettings({ hideVerseBoxes: nextHide });
        ctx.flashShortcutToast('X', nextHide ? 'Verse Boxes Hidden' : 'Verse Boxes Shown');
        return;
      }

      // I -> Toggle Infinite Scroll
      if ((key === 'i' || key === 'I') && !isInteractiveTarget) {
        e.preventDefault();
        const nextInf = !ctx.infiniteScroll;
        ctx.onUpdateSettings({ infiniteScroll: nextInf });
        ctx.flashShortcutToast('I', nextInf ? 'Infinite Scroll: On' : 'Infinite Scroll: Off');
        return;
      }

      // D -> Toggle Parchment Light / Dark Theme
      if ((key === 'd' || key === 'D') && !isInteractiveTarget) {
        e.preventDefault();
        const nextTheme = ctx.theme === 'dark' ? 'light' : 'dark';
        ctx.onUpdateSettings({ theme: nextTheme });
        ctx.flashShortcutToast('D', nextTheme === 'dark' ? 'Dark Mode' : 'Parchment Light');
        return;
      }

      // P -> toggle pin on active verse
      if ((key === 'p' || key === 'P') && !isInteractiveTarget) {
        e.preventDefault();
        ctx.onTogglePinVerse(ctx.buildPinDraftForVerse(ctx.currentVerse));
        return;
      }

      // V -> toggle Veil Study Column in Tikkun mode
      if ((key === 'v' || key === 'V') && ctx.layoutMode === 'tikkun' && !isInteractiveTarget) {
        e.preventDefault();
        const nextVeil = !ctx.veilStudyColumn;
        ctx.onUpdateSettings({ veilStudyColumn: nextVeil });
        ctx.flashShortcutToast('V', nextVeil ? 'Study Column Veiled' : 'Study Column Revealed');
        return;
      }

      // C -> toggle Trope Colors
      if ((key === 'c' || key === 'C') && !isInteractiveTarget) {
        e.preventDefault();
        const nextColor = !ctx.colorCodeTropes;
        ctx.onUpdateSettings({ colorCodeTropes: nextColor });
        ctx.flashShortcutToast('C', nextColor ? 'Trope Colors: On' : 'Trope Colors: Off');
        return;
      }

      // N -> toggle High-Contrast Nikud
      if ((key === 'n' || key === 'N') && !isInteractiveTarget) {
        e.preventDefault();
        const nextNikud = !ctx.clearNikud;
        ctx.onUpdateSettings({ clearNikud: nextNikud });
        ctx.flashShortcutToast(
          'N',
          nextNikud ? 'High-Contrast Nikud: On' : 'High-Contrast Nikud: Off'
        );
        return;
      }

      // H -> toggle Learning & Review verse highlights
      if ((key === 'h' || key === 'H') && !isInteractiveTarget) {
        e.preventDefault();
        const nextHighlight = !ctx.highlightMasteryVerses;
        ctx.onUpdateSettings({ highlightMasteryVerses: nextHighlight });
        ctx.flashShortcutToast(
          'H',
          nextHighlight ? 'Mastery Highlights: On' : 'Mastery Highlights: Off'
        );
        return;
      }

      // Z -> toggle Zen / Bimah Reading Mode
      if ((key === 'z' || key === 'Z') && !isInteractiveTarget) {
        e.preventDefault();
        const nextZen = !ctx.zenMode;
        setZenMode(nextZen);
        ctx.flashShortcutToast('Z', nextZen ? 'Zen / Bimah Mode' : 'Standard Studio View');
        return;
      }

      // Y -> toggle Yad Pointer (Word-by-Word Blind Reveal)
      if ((key === 'y' || key === 'Y') && !isInteractiveTarget) {
        e.preventDefault();
        const nextYad = !ctx.yadMode;
        setYadMode(nextYad);
        if (nextYad) setYadWordIndex(0);
        ctx.flashShortcutToast('Y', nextYad ? 'Yad Pointer: On (← / →)' : 'Yad Pointer: Off');
        return;
      }

      // 0 -> Reset Hebrew text size and line height to default (100%)
      if (key === '0' && !isInteractiveTarget) {
        e.preventDefault();
        ctx.onUpdateSettings({ hebrewFontScale: 1.0, hebrewLeading: 2.2 });
        ctx.flashShortcutToast('0', 'Text Size Reset (100%)');
        return;
      }

      // + / = and - -> scale Hebrew text size
      if ((key === '+' || key === '=' || key === '-') && !isInteractiveTarget) {
        e.preventDefault();
        const delta = key === '-' ? -0.1 : 0.1;
        const clampedScale = Math.max(
          0.75,
          Math.min(1.6, Number((ctx.hebrewFontScale + delta).toFixed(2)))
        );
        if (ctx.syncLeadingWithScale) {
          const syncedLeading = Math.max(
            1.5,
            Math.min(2.8, Number((2.2 + (clampedScale - 1.0) * 0.6).toFixed(2)))
          );
          ctx.onUpdateSettings({
            hebrewFontScale: clampedScale,
            hebrewLeading: syncedLeading,
          });
        } else {
          ctx.onUpdateSettings({ hebrewFontScale: clampedScale });
        }
        ctx.flashShortcutToast(key === '-' ? '-' : '+', `Text Size: ${Math.round(clampedScale * 100)}%`);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRestartFromBereshit = async () => {
    try {
      const bereshit1 = await loadTorahChapter('bereshit', 1);
      onOpenBuiltInTorah(bereshit1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // ignore
    }
  };

  const getWordToneClass = (word: ParsedWord, isDarkMode: boolean): string => {
    if (!settings.colorCodeTropes || settings.practiceMode === 'scroll' || settings.practiceMode === 'vowels') {
      return settings.clearNikud
        ? 'text-[#050505] dark:text-[#FFFFFF]'
        : 'text-[#1C1917] dark:text-[#F2ECE1]';
    }
    // When High-Contrast Nikud uses color-separated vowels/dagesh/tropes, keep consonants
    // in pure stark ink so colored nikud dots always retain maximum contrast
    if (settings.clearNikud && settings.nikudContrastStyle !== 'monochrome') {
      return 'text-[#050505] dark:text-[#FFFFFF]';
    }
    const trope = word.primaryTropeId ? TROPE_BY_ID[word.primaryTropeId] : null;
    if (!trope) {
      return settings.clearNikud
        ? 'text-[#050505] dark:text-[#FFFFFF]'
        : 'text-[#1C1917] dark:text-[#F2ECE1]';
    }
    const meta = TROPE_FAMILY_META[trope.family];
    return isDarkMode ? meta.darkText : meta.lightText;
  };

  const openSaveSession = () => {
    setSessionTitle(`${activeReading.title.split('—')[0].trim()} Practice`);
    setSessionStart(visibleStart);
    setSessionEnd(visibleEnd);
    setSessionNotes('');
    setShowSaveSessionModal(true);
  };

  const submitSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim()) return;
    onCreateSession({
      name: sessionTitle.trim(),
      readingId: activeReading.id,
      startIndex: Math.min(sessionStart, sessionEnd),
      endIndex: Math.max(sessionStart, sessionEnd),
      layoutMode: settings.layoutMode,
      practiceMode: settings.practiceMode,
      tempo: settings.tempo,
      vocalRegister: settings.vocalRegister,
      notes: sessionNotes.trim(),
    });
    setShowSaveSessionModal(false);
  };

  const isDark = settings.theme === 'dark';
  const hebrewFontPx = Math.round(31 * settings.hebrewFontScale);
  const tikkunFontPx = Math.round(25 * settings.hebrewFontScale);
  const clarityClass = settings.clearNikud
    ? `nikud-clarity nikud-style-${settings.nikudContrastStyle}`
    : '';
  const scrollFontClass = `${getHebrewFontClass(settings.scrollFont, 'scroll')} ${
    settings.clearNikud ? 'nikud-clarity' : ''
  }`.trim();
  const studyFontClass = `${getHebrewFontClass(settings.scrollFont, 'study')} ${clarityClass}`.trim();
  const effectiveHebrewLeading =
    settings.clearNikud && settings.nikudContrastStyle === 'extra-clear'
      ? Math.max(settings.hebrewLeading, 2.35)
      : settings.hebrewLeading;
  const hebrewTypoStyle: React.CSSProperties = {
    letterSpacing: `${settings.hebrewTracking}em`,
    lineHeight: effectiveHebrewLeading,
    wordSpacing: `${settings.hebrewWordSpacing}em`,
  };
  const activeNikudStyleMeta =
    NIKUD_CONTRAST_STYLE_OPTIONS.find((opt) => opt.id === settings.nikudContrastStyle) ??
    NIKUD_CONTRAST_STYLE_OPTIONS[0];
  const activeNikudSwatches = isDark
    ? activeNikudStyleMeta.swatchDark
    : activeNikudStyleMeta.swatchLight;

  const parshaContext = useMemo(
    () => findParshaContextForReading(activeReading),
    [activeReading]
  );

  const inspectedBegedkefet = useMemo(
    () => (inspectedWord ? extractBegedkefetLetters(inspectedWord.full) : []),
    [inspectedWord]
  );

  // Determine which Aliyah contains the currently selected verse
  const activeAliyahIndex = useMemo<number | null>(() => {
    if (!parshaContext?.parsha.aliyot) return null;
    if (parshaContext.activeAliyahIndex !== null) return parshaContext.activeAliyahIndex;
    const ch = currentVerse.chapter;
    const v = currentVerse.verse;
    for (let idx = 0; idx < parshaContext.parsha.aliyot.length; idx++) {
      const parsed = parseTorahRef(parshaContext.parsha.aliyot[idx].ref);
      if (!parsed) continue;
      if (ch < parsed.startChapter || ch > parsed.endChapter) continue;
      if (ch === parsed.startChapter && v < parsed.startVerse) continue;
      if (ch === parsed.endChapter && parsed.endVerse !== null && v > parsed.endVerse) continue;
      return idx;
    }
    return null;
  }, [parshaContext, currentVerse.chapter, currentVerse.verse]);

  const handleSelectScriptFont = (font: ScrollFont) => {
    onUpdateSettings({
      scrollFont: font,
      useStamFont: font !== 'classic',
    });
  };

  const handleDynamicScaleChange = (nextScale: number) => {
    const clampedScale = Math.max(0.75, Math.min(1.6, Number(nextScale.toFixed(2))));
    if (syncLeadingWithScale) {
      const syncedLeading = Math.max(
        1.5,
        Math.min(2.8, Number((2.2 + (clampedScale - 1.0) * 0.6).toFixed(2)))
      );
      onUpdateSettings({
        hebrewFontScale: clampedScale,
        hebrewLeading: syncedLeading,
      });
    } else {
      onUpdateSettings({ hebrewFontScale: clampedScale });
    }
  };

  const handleSelectAliyah = async (aliyahIdx: number | null) => {
    if (!parshaContext) return;
    if (aliyahIdx === null) {
      try {
        const fullReading = await loadParshaReading(parshaContext.parsha);
        onOpenBuiltInTorah(fullReading);
      } catch {
        // ignore
      }
      return;
    }

    const aliyah = parshaContext.parsha.aliyot?.[aliyahIdx];
    if (!aliyah) return;

    // If viewing the full parsha (or a range containing this aliyah), jump smoothly to its starting verse
    const parsed = parseTorahRef(aliyah.ref);
    if (parsed && parshaContext.activeAliyahIndex === null && !rangeLimit) {
      const targetItem = streamItems.find(
        (item) =>
          item.book === parsed.bookName &&
          item.chapter === parsed.startChapter &&
          item.verse === parsed.startVerse
      );
      if (targetItem) {
        if (settings.infiniteScroll && targetItem.streamIndex >= renderedCount - 6) {
          setRenderedCount(Math.min(streamItems.length, targetItem.streamIndex + 30));
        }
        selectStreamItem(targetItem);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            const el = document.getElementById(`verse-row-${targetItem.streamIndex}`);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
        });
        return;
      }
    }

    // Otherwise load that specific Aliyah directly offline
    try {
      const aliyahReading = await loadParshaReading(parshaContext.parsha, aliyahIdx);
      onOpenBuiltInTorah(aliyahReading);
    } catch {
      // ignore
    }
  };

  const handleOpenSingleAliyah = async (aliyahIdx: number) => {
    if (!parshaContext) return;
    try {
      const aliyahReading = await loadParshaReading(parshaContext.parsha, aliyahIdx);
      onOpenBuiltInTorah(aliyahReading);
    } catch {
      // ignore
    }
  };

  const renderControlDeck = () => (
    <aside className="space-y-5 lg:sticky lg:top-20">
      {/* Quick-Jump Pinned Verses Sidebar Card */}
      <PinnedVersesQuickCard
        pinnedVerses={pinnedVerses}
        activeReadingId={activeReading.id}
        currentVerseRefLabel={`${currentVerse.chapter}:${currentVerse.verse}`}
        isCurrentVersePinned={isCurrentVersePinned}
        onPinCurrentVerse={() => onTogglePinVerse(buildPinDraftForVerse(currentVerse))}
        onJumpToPin={onJumpToPinnedVerse}
        onRemovePin={onRemovePinVerse}
        onOpenDrawer={() =>
          onOpenFavoritesDrawer ? onOpenFavoritesDrawer('pins') : setShowPinnedDrawer(true)
        }
      />

      {/* Cantillation Playback Card */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {t.studio.playbackTitle}
            </h3>
            <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
              {activeNusachMeta.label} · {currentVerse.chapter}:{currentVerse.verse}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
            {settings.tempo.toFixed(1)}x
          </span>
        </div>

        {/* Play / Stop / Loop controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlayVerse}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            {isPlayingVerse ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{t.studio.stopVerse}</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{t.studio.playVerse}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setLoopVerse((prev) => !prev)}
            aria-pressed={loopVerse}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              loopVerse
                ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loopVerse ? t.studio.loopOn : t.studio.loop}</span>
          </button>
        </div>

        {/* Call-and-Response ("Listen & Repeat") & Auto-Ramp Tempo Drills */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setCallAndResponse((prev) => !prev)}
            aria-pressed={callAndResponse}
            title="Chants the verse, then pauses silently for your turn to chant back before repeating"
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
              callAndResponse
                ? 'border-[#166534]/55 bg-[#166534]/10 text-[#166534] dark:border-[#4ADE80]/50 dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]'
                : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Listen &amp; Repeat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoRampTempo((prev) => {
                const next = !prev;
                if (next && !loopVerse) setLoopVerse(true);
                return next;
              });
            }}
            aria-pressed={autoRampTempo}
            title="Automatically increases playback tempo by +0.1x on each loop up to 1.3x"
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
              autoRampTempo
                ? 'border-[#9A6B26]/55 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/55 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Auto-Ramp +0.1x</span>
          </button>
        </div>

        {/* Live Call-and-Response Echo Window */}
        {echoCountdown && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-lg border border-[#166534]/40 bg-[#166534]/8 px-3 py-2.5 dark:border-[#4ADE80]/35 dark:bg-[#4ADE80]/12"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#166534] dark:text-[#86EFAC]">
                Your Turn to Chant…
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#166534] dark:text-[#86EFAC]">
                {(echoCountdown.remainingMs / 1000).toFixed(1)}s
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#166534]/15 dark:bg-[#4ADE80]/20">
              <div
                className="h-full rounded-full bg-[#166534] transition-[width] duration-100 dark:bg-[#4ADE80]"
                style={{
                  width: `${Math.max(0, Math.min(100, (echoCountdown.remainingMs / Math.max(1, echoCountdown.totalMs)) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Nusach Cantillation Tradition Selector */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-[#696054] dark:text-[#A69C8E]">
              Cantillation Tradition (Nusach)
            </span>
            <span dir="rtl" className="text-[11px] text-[#9A6B26] dark:text-[#E2B365]">
              {activeNusachMeta.hebrewLabel}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
            {NUSACH_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.description}
                onClick={() => onUpdateSettings({ nusach: opt.id })}
                className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  settings.nusach === opt.id
                    ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Tempo Slider with explicit label and numeric unit */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="tempo-slider" className="font-medium text-[#696054] dark:text-[#A69C8E]">
              {t.studio.tempoPace}
            </label>
            <span className="font-mono-tabular text-[#1C1917] dark:text-[#F2ECE1]">
              {settings.tempo.toFixed(1)}x (
              {settings.tempo < 0.85
                ? t.studio.slow
                : settings.tempo > 1.15
                  ? t.studio.brisk
                  : t.studio.steady}
              )
            </span>
          </div>
          <input
            id="tempo-slider"
            type="range"
            min="0.6"
            max="1.4"
            step="0.1"
            value={settings.tempo}
            onChange={(e) => onUpdateSettings({ tempo: Number(e.target.value) })}
            className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
          />
          <div className="flex justify-between font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
            <span>0.6x</span>
            <span>1.0x</span>
            <span>1.4x</span>
          </div>
        </div>

        {/* Vocal Register Selector */}
        <div className="mt-4">
          <span className="mb-1.5 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
            {t.studio.vocalRegister}
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
            {(['bass', 'baritone', 'tenor'] as VocalRegister[]).map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => onUpdateSettings({ vocalRegister: reg })}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  settings.vocalRegister === reg
                    ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {reg === 'bass'
                  ? t.studio.bass
                  : reg === 'baritone'
                    ? t.studio.baritone
                    : t.studio.tenor}
              </button>
            ))}
          </div>
        </div>

        <hr className="my-4 border-[#E4DCCB] dark:border-[#332E27]" />

        {/* Voice Self-Recorder */}
        <VoiceRecorder verseKey={currentVerseKey} />
      </section>

      {/* Word & Trope Beginner Inspector */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {t.studio.inspectorTitle}
            </h3>
            <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.studio.inspectorSubtitle}
            </p>
          </div>
          {inspectedWord && (
            <button
              type="button"
              onClick={() => handleWordClick(currentVerse, inspectedWord)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#141311] dark:text-[#60A5FA] dark:hover:bg-[#26231F]"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.studio.hearWord}</span>
            </button>
          )}
        </div>

        {inspectedWord ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-4 py-3 dark:border-[#332E27] dark:bg-[#141311]">
              <div>
                <div className="text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  {inspectedTrope ? inspectedTrope.ashkenazName : 'Unaccented / Connector'}
                </div>
                <div className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                  {inspectedTrope ? (
                    <>
                      <span>
                        {inspectedTrope.familyGlyph} {inspectedTrope.familyLabel}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{inspectedTrope.pauseStrength}</span>
                    </>
                  ) : (
                    <span>Flows into the next word</span>
                  )}
                </div>
              </div>
              <div
                dir="rtl"
                className={`font-hebrew-study-classic ${
                  settings.clearNikud
                    ? `nikud-clarity nikud-style-${settings.nikudContrastStyle} text-[#050505] dark:text-[#FFFFFF]`
                    : 'text-[#1C1917] dark:text-[#F2ECE1]'
                } text-3xl font-normal`}
              >
                <HebrewRichWord
                  text={inspectedWord.full}
                  showIshMatzliach={settings.ishMatzliachMarks}
                  highlightBegedkefet={settings.highlightBegedkefet}
                  highContrastNikud={settings.clearNikud}
                  nikudContrastStyle={settings.nikudContrastStyle}
                  clusterTrackingEm={settings.hebrewTracking}
                />
              </div>
            </div>

            {inspectedBegedkefet.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/70 px-3 py-2 text-xs dark:border-[#332E27] dark:bg-[#141311]/70">
                <span className="font-medium text-[#696054] dark:text-[#A69C8E]">Letters:</span>
                {inspectedBegedkefet.map((item, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                      item.isHard
                        ? 'bg-[#9A6B26]/14 text-[#854D0E] dark:bg-[#E2B365]/22 dark:text-[#FCD34D]'
                        : 'bg-[#F3EDE1] text-[#696054] dark:bg-[#26231F] dark:text-[#A69C8E]'
                    }`}
                  >
                    <span dir="rtl" className="font-hebrew-study-classic text-sm leading-none">
                      {item.glyph}
                    </span>
                    <span>{item.label.split(' ')[0]}</span>
                  </span>
                ))}
              </div>
            )}

            {inspectedTrope && (
              <>
                <div className="px-1">
                  <SingleTropeContour
                    melody={inspectedTrope.melody}
                    strokeColor={
                      isDark
                        ? TROPE_FAMILY_META[inspectedTrope.family].strokeDark
                        : TROPE_FAMILY_META[inspectedTrope.family].strokeLight
                    }
                  />
                </div>
                <div className="space-y-2 text-sm leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]">
                  <p>{inspectedTrope.shortSummary}</p>
                  <p className="text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                    <strong className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      Ashkenaz / Chabad Tip:{' '}
                    </strong>
                    {inspectedTrope.chabadTip}
                  </p>
                </div>
              </>
            )}

            {inspectedWord.pronunciationHints.length > 0 && (
              <div className="space-y-1.5 border-t border-[#E4DCCB] pt-3 dark:border-[#332E27]">
                <div className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Reading Cues on This Word
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                  {inspectedWord.pronunciationHints.map((hint, idx) => (
                    <li key={idx}>• {hint}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#696054] dark:text-[#A69C8E]">
            Select any Hebrew word in the verse to inspect its cantillation mark and beginner reading notes.
          </p>
        )}
      </section>

      {/* Mastery Tracker */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            {t.studio.masteryTitle} ({currentVerse.chapter}:{currentVerse.verse})
          </h3>
          <span className="font-mono-tabular text-xs text-[#696054] dark:text-[#A69C8E]">
            {progress[currentVerseKey]?.practiceCount ?? 0} {t.studio.reps}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {MASTERY_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = currentMastery === opt.id;
            const localizedLabel =
              opt.id === 'not_started'
                ? t.studio.masteryNew
                : opt.id === 'learning'
                  ? t.studio.masteryLearning
                  : opt.id === 'review'
                    ? t.studio.masteryReview
                    : t.studio.masteryMastered;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSetMastery(currentVerseKey, opt.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? opt.activeClass
                    : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{localizedLabel}</span>
              </button>
            );
          })}
        </div>
        {onOpenCsvExport && (
          <div className="mt-3 flex items-center justify-between border-t border-[#E4DCCB] pt-2.5 dark:border-[#332E27]">
            <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
              {Object.keys(progress).length} tracked · {streakDays}d streak
            </span>
            <button
              type="button"
              onClick={() => onOpenCsvExport('verse-progress')}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#166534] transition-colors hover:bg-[#166534]/10 dark:text-[#86EFAC] dark:hover:bg-[#4ADE80]/15"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        )}
      </section>

      {/* Personal Verse Study Note */}
      {onSaveVerseNote && (
        <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              <StickyNote className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <span>Verse Study Note ({currentVerse.chapter}:{currentVerse.verse})</span>
            </h3>
            {noteSavedFlash && (
              <span className="text-[11px] font-medium text-[#166534] dark:text-[#86EFAC]">
                Saved
              </span>
            )}
          </div>
          <label htmlFor="personal-verse-note" className="sr-only">
            Personal study note for {currentVerse.chapter}:{currentVerse.verse}
          </label>
          <textarea
            id="personal-verse-note"
            rows={2}
            value={verseNoteDraft}
            onChange={(e) => setVerseNoteDraft(e.target.value)}
            onBlur={() => handleCommitVerseNote(verseNoteDraft)}
            placeholder="e.g., Pause on Zakef, watch Kamatz Katan, soft Vet…"
            className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs leading-relaxed text-[#1C1917] placeholder:text-[#696054]/70 focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:placeholder:text-[#A69C8E]/70 dark:focus:border-[#60A5FA]"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
              Saved locally &amp; included in backups
            </span>
            <div className="flex items-center gap-1.5">
              {verseNoteDraft.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setVerseNoteDraft('');
                    handleCommitVerseNote('');
                  }}
                  className="rounded-md px-2 py-1 text-[11px] font-medium text-[#696054] hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => handleCommitVerseNote(verseNoteDraft)}
                className="rounded-md border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#60A5FA] dark:hover:bg-[#26231F]"
              >
                Save Note
              </button>
            </div>
          </div>
        </section>
      )}
    </aside>
  );

  return (
    <div
      className={`mx-auto px-4 sm:px-6 lg:px-8 ${
        zenMode ? 'max-w-[1200px] py-4 pb-24' : 'max-w-[1360px] py-6'
      }`}
    >
      {/* Beginner Quick-Start Guide & Glossary Banner */}
      {!zenMode && showBeginnerGuide && (
        <BeginnerGuideBanner
          onApplyPreset={handleApplyStudyPreset}
          onDismiss={handleDismissGuide}
          activePresetNotice={presetNotice}
        />
      )}

      {/* Live Jewish Calendar Strip: Current Hebrew Date, This Shabbat's Parsha & Current/Upcoming Yom Tov */}
      {!zenMode && (
        <JewishCalendarStrip
          currentParsha={currentParsha}
          activeReadingId={activeReading.id}
          onJumpToCurrentParsha={onJumpToCurrentParsha}
          onOpenHolidayReading={onOpenHolidayReading}
          onToggleIsraelSchedule={() =>
            onUpdateSettings({ israelSchedule: !settings.israelSchedule })
          }
          onOpenHolidaysBrowser={() => {
            setWholeTorahInitialTab('holidays');
            setShowWholeTorahModal(true);
          }}
        />
      )}

      {/* Workspace Toolbar — Organized into 4 Numbered Beginner-Friendly Step Groups */}
      {!zenMode && (
      <div className="mb-6 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
          {/* Group 1: Passage */}
          <div className="rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/55 p-2.5 xl:col-span-3 dark:border-[#332E27] dark:bg-[#141311]/55">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#696054] dark:text-[#A69C8E]">
                <StepBadge step={1} active />
                <span>{t.studio.step1}</span>
                <BeginnerTooltip
                  title="Step 1: Choose Your Reading"
                  content="Pick any saved reading from the dropdown, or click Whole Torah to browse all 5 books, 54 Parshiyot, and 378 Aliyot offline."
                  tip="Star a reading to keep it in your Favorites."
                  align="left"
                />
              </span>
              <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                {readingStats.mastered}/{readingStats.total} · {streakDays}d
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="min-w-[125px] flex-1">
                <label htmlFor="active-reading-select" className="sr-only">
                  {t.studio.step1}
                </label>
                <select
                  id="active-reading-select"
                  value={activeReading.id}
                  onChange={(e) => onSelectReading(e.target.value)}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:focus:border-[#60A5FA]"
                >
                  {readings.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowTocDrawer(true)}
                title="Open Table of Contents — Whole Torah & Current Reading Outline (Shortcut: O)"
                className="inline-flex items-center gap-1 rounded-lg border border-[#9A6B26]/45 bg-[#9A6B26]/10 px-2.5 py-1.5 text-xs font-semibold text-[#854D0E] transition-colors hover:bg-[#9A6B26]/18 whitespace-nowrap shrink-0 dark:border-[#E2B365]/45 dark:bg-[#E2B365]/15 dark:text-[#FCD34D] dark:hover:bg-[#E2B365]/22"
              >
                <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
                <span>TOC</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setWholeTorahInitialTab('toc');
                  setShowWholeTorahModal(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A8A]/35 bg-[#1E3A8A]/8 px-2.5 py-1.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/15 whitespace-nowrap shrink-0 dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/14 dark:text-[#93C5FD] dark:hover:bg-[#60A5FA]/22"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studio.wholeTorah}</span>
              </button>

              <button
                type="button"
                aria-label={
                  favorites.some((f) => f.readingId === activeReading.id)
                    ? `Remove ${activeReading.title} from favorites`
                    : `Add ${activeReading.title} to favorites`
                }
                aria-pressed={favorites.some((f) => f.readingId === activeReading.id)}
                title={
                  favorites.some((f) => f.readingId === activeReading.id)
                    ? 'Favorited (click to remove)'
                    : 'Save reading to Favorites'
                }
                onClick={() =>
                  onToggleFavorite({
                    readingId: activeReading.id,
                    title: activeReading.title,
                    hebrewTitle: activeReading.hebrewTitle,
                    book: activeReading.book,
                    sefariaRef: activeReading.sefariaRef,
                    verseCount: activeReading.verses.length,
                    addedAt: new Date().toISOString(),
                  })
                }
                className={`inline-flex items-center justify-center rounded-lg border p-1.5 text-xs font-medium transition-colors shrink-0 ${
                  favorites.some((f) => f.readingId === activeReading.id)
                    ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                    : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#9A6B26] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    favorites.some((f) => f.readingId === activeReading.id) ? 'fill-current' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {activeReading.id !== currentParsha.readingId && (
                <button
                  type="button"
                  onClick={onJumpToCurrentParsha}
                  title={`Jump to ${currentParsha.displayName} (${currentParsha.shabbatDateLabel})`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#9A6B26]/40 bg-[#9A6B26]/10 px-2 py-1.5 text-xs font-medium text-[#854D0E] transition-colors hover:bg-[#9A6B26]/18 whitespace-nowrap shrink-0 dark:border-[#E2B365]/40 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentParsha.displayName.replace(/^Parashat\s+/, '')}</span>
                </button>
              )}
            </div>
          </div>

          {/* Group 2: Practice View & Guidance Level */}
          <div className="rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/55 p-2.5 xl:col-span-3 dark:border-[#332E27] dark:bg-[#141311]/55">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#696054] dark:text-[#A69C8E]">
              <StepBadge step={2} active />
              <span>{t.studio.step2}</span>
              <BeginnerTooltip
                title="Step 2: How You Practice"
                content="Tikkun shows vocalized Study text beside the unpointed Torah Scroll. Focus zooms into one verse at a time. Full → Trope → Vowels → Scroll gradually removes training wheels."
                tip="Start on Two-Column Tikkun + Full."
                align="left"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="group"
                aria-label={t.studio.step2}
                className="inline-flex items-center rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#1E1C19]"
              >
                {(
                  [
                    {
                      id: 'tikkun' as LayoutMode,
                      label: t.studio.tikkun,
                      title: 'Two-Column Tikkun Korim side-by-side view (Shortcut: T)',
                    },
                    {
                      id: 'focus' as LayoutMode,
                      label: t.studio.focus,
                      title: 'Verse-by-verse single-verse zoom view (Shortcut: T)',
                    },
                    {
                      id: 'column' as LayoutMode,
                      label: t.studio.column,
                      title: 'Full 42-line Sefer Torah Column (Amud) with marked start & surrounding context (Shortcut: G)',
                    },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    title={mode.title}
                    onClick={() => onUpdateSettings({ layoutMode: mode.id })}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      settings.layoutMode === mode.id
                        ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Guidance visibility preset"
                className="inline-flex items-center rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#1E1C19]"
              >
                {PRACTICE_MODES.map((m, idx) => {
                  const localizedModeLabel =
                    m.id === 'full'
                      ? t.studio.fullStudy
                      : m.id === 'trope'
                        ? t.studio.tropeOnly
                        : m.id === 'vowels'
                          ? t.studio.vowelsOnly
                          : t.studio.seferTorah;
                  const hotkeyNum = idx + 1;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      title={
                        m.id === 'full'
                          ? `Show both vowels (nikud) and cantillation marks (tropes) (Shortcut: ${hotkeyNum})`
                          : m.id === 'trope'
                            ? `Show melody marks only (hide vowels) (Shortcut: ${hotkeyNum})`
                            : m.id === 'vowels'
                              ? `Show vowels only (hide melody marks) (Shortcut: ${hotkeyNum})`
                              : `Hide all marks like a real Sefer Torah (Shortcut: ${hotkeyNum})`
                      }
                      onClick={() => onUpdateSettings({ practiceMode: m.id })}
                      className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        settings.practiceMode === m.id
                          ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                          : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                      }`}
                    >
                      {localizedModeLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Group 3: Script & Readability */}
          <div className="rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/55 p-2.5 xl:col-span-3 dark:border-[#332E27] dark:bg-[#141311]/55">
            <div className="mb-2 flex items-center justify-between gap-1.5 text-[11px] font-semibold tracking-wide text-[#696054] dark:text-[#A69C8E]">
              <span className="inline-flex items-center gap-1.5">
                <StepBadge step={3} active />
                <span>{t.studio.step3}</span>
                <BeginnerTooltip
                  title="Step 3: Pick Your Script & Text Size"
                  content="Switch between 9 Hebrew fonts (including Clear Nikud for beginners, Ashkenaz, Arizal, Sepharadi, and Yemenite) and adjust letter size with A-/A+."
                  tip="Press F (or Shift+F) anytime to cycle scripts quickly."
                  align="center"
                />
              </span>
              <button
                type="button"
                aria-expanded={showMoreToolbarOptions}
                onClick={() => setShowMoreToolbarOptions((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                  showMoreToolbarOptions
                    ? 'bg-[#1E3A8A]/12 text-[#1E3A8A] dark:bg-[#60A5FA]/18 dark:text-[#93C5FD]'
                    : 'text-[#1E3A8A] hover:underline dark:text-[#60A5FA]'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>{showMoreToolbarOptions ? t.studio.hideMore : t.studio.more}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <select
                aria-label="Hebrew script font (9 scripts)"
                value={settings.scrollFont}
                onChange={(e) => handleSelectScriptFont(e.target.value as ScrollFont)}
                title="Choose from all 9 Hebrew scripts (Shortcut: F / Shift+F)"
                className="min-w-[130px] flex-1 cursor-pointer rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
              >
                {SCROLL_FONT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {/* Font Scale Stepper */}
              <div
                dir="ltr"
                className="inline-flex items-center rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]"
              >
                <button
                  type="button"
                  aria-label="Decrease Hebrew text size"
                  title="Make Hebrew text smaller (-)"
                  onClick={() => handleDynamicScaleChange(settings.hebrewFontScale - 0.1)}
                  className="px-2 py-1 text-xs font-semibold text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
                >
                  A-
                </button>
                <span className="border-x border-[#E4DCCB] px-1.5 text-[11px] text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
                  <Type className="h-3 w-3" aria-hidden="true" />
                </span>
                <button
                  type="button"
                  aria-label="Increase Hebrew text size"
                  title="Make Hebrew text larger (+)"
                  onClick={() => handleDynamicScaleChange(settings.hebrewFontScale + 0.1)}
                  className="px-2 py-1 text-xs font-semibold text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
                >
                  A+
                </button>
              </div>

              {/* 1-Click High-Contrast Nikud Toggle */}
              <button
                type="button"
                onClick={() => onUpdateSettings({ clearNikud: !settings.clearNikud })}
                aria-pressed={settings.clearNikud}
                title={
                  settings.clearNikud
                    ? `High-Contrast Nikud is ON (${activeNikudStyleMeta.label}) — press N to toggle`
                    : 'Turn ON High-Contrast Nikud (N)'
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  settings.clearNikud
                    ? 'border-[#C81E1E]/45 bg-[#C81E1E]/10 text-[#991B1B] hover:bg-[#C81E1E]/16 dark:border-[#FDE047]/45 dark:bg-[#FDE047]/14 dark:text-[#FEF08A] dark:hover:bg-[#FDE047]/22'
                    : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studio.nikudPlus}</span>
              </button>
            </div>
          </div>

          {/* Group 4: Bookmarks, Settings & Beginner Guide */}
          <div className="rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/55 p-2.5 xl:col-span-3 dark:border-[#332E27] dark:bg-[#141311]/55">
            <div className="mb-2 flex items-center justify-between gap-1 text-[11px] font-semibold tracking-wide text-[#696054] dark:text-[#A69C8E]">
              <span className="inline-flex items-center gap-1.5">
                <StepBadge step={4} active />
                <span>{t.studio.step4}</span>
              </span>
              {lastAutosavedAt && (
                <span
                  className="text-[10px] font-normal text-[#696054] dark:text-[#A69C8E]"
                  title={`Autosaved at ${new Date(lastAutosavedAt).toLocaleTimeString()}`}
                >
                  {t.studio.saved}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onOpenFavoritesDrawer
                    ? onOpenFavoritesDrawer('pins')
                    : setShowPinnedDrawer(true)
                }
                title="Jump to your pinned verses (press P to pin, B to open)"
                aria-label={`${t.studio.pins} (${pinnedVerses.length})`}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pinnedVerses.length > 0
                    ? 'border-[#9A6B26]/50 bg-[#9A6B26]/10 text-[#854D0E] hover:bg-[#9A6B26]/18 dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                    : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                }`}
              >
                <Pin
                  className={`h-3.5 w-3.5 ${pinnedVerses.length > 0 ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.studio.pins}</span>
                {pinnedVerses.length > 0 && (
                  <span className="font-mono-tabular text-[11px] font-semibold">
                    {pinnedVerses.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                title={t.settingsModal.title}
                aria-label={t.settingsModal.title}
                className="inline-flex items-center justify-center rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] p-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleToggleGuide}
                aria-pressed={showBeginnerGuide}
                title={t.beginnerGuide.title}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showBeginnerGuide
                    ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                    : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studio.guide}</span>
              </button>

              <KeyboardShortcutsTrigger
                onOpenModal={onOpenShortcuts}
                variant="toolbar"
                align="right"
              />
            </div>
          </div>
        </div>

        {/* Expandable Secondary Tray: Extra Reading Aids, Quick Script Shortcuts, Session & Theme */}
        {showMoreToolbarOptions && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E4DCCB] pt-3 dark:border-[#332E27]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#696054] dark:text-[#A69C8E]">
                {t.studio.quickAids}
              </span>

              <button
                type="button"
                onClick={() => onUpdateSettings({ colorCodeTropes: !settings.colorCodeTropes })}
                aria-pressed={settings.colorCodeTropes}
                title="Color-code words by cantillation pause strength (C)"
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  settings.colorCodeTropes
                    ? 'border-[#1E3A8A]/40 bg-[#1E3A8A]/8 text-[#1E3A8A] dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/14 dark:text-[#93C5FD]'
                    : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
                }`}
              >
                {t.studio.tropeColors}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ highlightBegedkefet: !settings.highlightBegedkefet })
                }
                aria-pressed={settings.highlightBegedkefet}
                title="Highlight dotted Begedkefet letters (Bet בּ, Kaf כּ, Pey פּ, Tav תּ)"
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  settings.highlightBegedkefet
                    ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/45 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                    : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
                }`}
              >
                <span dir="rtl" className="font-hebrew-study-classic text-sm leading-none">
                  בּ/ב
                </span>{' '}
                <span>{t.studio.betVet}</span>
              </button>

              <div
                role="group"
                aria-label="Popular Hebrew scripts"
                className="inline-flex items-center gap-0.5 rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#141311]"
              >
                {(
                  [
                    { id: 'stam' as ScrollFont, label: 'Ashkenaz' },
                    { id: 'arizal' as ScrollFont, label: 'Arizal' },
                    { id: 'sepharadi' as ScrollFont, label: 'Sepharadi' },
                    { id: 'yemenite' as ScrollFont, label: 'Yemenite' },
                    { id: 'classic' as ScrollFont, label: 'Clear Nikud' },
                  ] as const
                ).map((fontOpt) => (
                  <button
                    key={fontOpt.id}
                    type="button"
                    onClick={() => handleSelectScriptFont(fontOpt.id)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      settings.scrollFont === fontOpt.id
                        ? 'bg-[#FFFFFF] text-[#854D0E] shadow-xs dark:bg-[#26231F] dark:text-[#FCD34D]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    {fontOpt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openSaveSession}
                title="Save a custom verse range and audio speed as a reusable practice session"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
              >
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studio.saveSession}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ synagogueOfflineMode: !settings.synagogueOfflineMode })
                }
                aria-pressed={settings.synagogueOfflineMode}
                title="Synagogue Offline Mode blocks external web requests and uses only bundled offline Torah data"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  settings.synagogueOfflineMode
                    ? 'border-[#9A6B26] bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365] dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                    : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {settings.synagogueOfflineMode ? t.studio.shulOffline : t.studio.offlineMode}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                }
                aria-label={`Switch to ${settings.theme === 'dark' ? 'parchment light' : 'dim-light dark'} mode`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
              >
                {settings.theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#E2B365]" aria-hidden="true" />
                    <span>{t.studio.parchment}</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#1E3A8A]" aria-hidden="true" />
                    <span>{t.studio.dark}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Active Session Filter Banner if launched from Saved Sessions */}
        {rangeLimit && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DCCB] pt-3 text-xs text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
            <div>
              {t.studio.activeSession}{' '}
              <strong className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {activeSessionName || 'Custom Range'}
              </strong>{' '}
              · {activeReading.verses[visibleStart]?.chapter}:
              {activeReading.verses[visibleStart]?.verse}–{activeReading.verses[visibleEnd]?.chapter}:
              {activeReading.verses[visibleEnd]?.verse}
            </div>
            <button
              type="button"
              onClick={onClearRangeLimit}
              className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t.studio.showFullReading}</span>
            </button>
          </div>
        )}
      </div>
      )}

      {/* Customize Studio — Positioned on Top for Instant Access to Script, Aids, Layout & Spacing */}
      {!zenMode && (
      <section
        aria-label={t.settingsModal.title}
        className="mb-6 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {t.studio.customizeTitle}
            </h2>
            <span className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
              {t.studio.customizeSubtitle}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Paper Surface Swatches */}
            <div
              role="group"
              aria-label="Reading paper surface theme"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-1.5 py-1 dark:border-[#332E27] dark:bg-[#141311]"
            >
              {PAPER_SURFACE_OPTIONS.map((surf) => {
                const isSelected = settings.paperSurface === surf.id;
                return (
                  <button
                    key={surf.id}
                    type="button"
                    title={`${surf.label} — ${surf.description}`}
                    aria-label={surf.label}
                    aria-pressed={isSelected}
                    onClick={() =>
                      onUpdateSettings({
                        paperSurface: surf.id,
                        ...(surf.preferredTheme ? { theme: surf.preferredTheme } : {}),
                      })
                    }
                    className={`flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-bold transition-transform ${
                      isSelected
                        ? 'scale-110 ring-2 ring-[#1E3A8A] ring-offset-1 dark:ring-[#60A5FA]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: surf.swatchBg,
                      color: surf.swatchText,
                      borderColor: surf.swatchBorder,
                    }}
                  >
                    א
                  </button>
                );
              })}
            </div>

            {wakeLock.isSupported && (
              <button
                type="button"
                onClick={() => void wakeLock.toggle()}
                aria-pressed={wakeLock.isActive}
                title="Keep screen awake during hands-free reading practice"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  wakeLock.isActive
                    ? 'border-[#166534]/50 bg-[#166534]/12 text-[#166534] dark:border-[#4ADE80]/50 dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]'
                    : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                <Smartphone className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{wakeLock.isActive ? 'Screen Awake' : 'Keep Awake'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowTrickyWords((prev) => !prev)}
              aria-pressed={showTrickyWords}
              title="Scan current reading for Keri/Ketiv, oversized letters, rare tropes, and dikduk traps"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                showTrickyWords
                  ? 'border-[#9A6B26]/55 bg-[#9A6B26]/14 text-[#854D0E] dark:border-[#E2B365]/55 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
              }`}
            >
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Tricky Words</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setYadMode((prev) => {
                  const next = !prev;
                  if (next) setYadWordIndex(0);
                  return next;
                });
              }}
              aria-pressed={yadMode}
              title="Yad Pointer: hide vowels/tropes across the verse and reveal one word at a time (Shortcut: Y)"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                yadMode
                  ? 'border-[#1E3A8A]/55 bg-[#1E3A8A]/12 text-[#1E3A8A] dark:border-[#60A5FA]/55 dark:bg-[#60A5FA]/18 dark:text-[#93C5FD]'
                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
              }`}
            >
              <Pointer className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Yad Pointer</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBlessingsModal(true)}
              title="Torah Reading Blessings & Gabbai Bimah Quick-Reference"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <ScrollText className="h-3 w-3 shrink-0 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <span>Blessings</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShareCurrentReading()}
              title="Copy a shareable assignment link to this exact reading, verse, mode, and nusach"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                shareLinkCopied
                  ? 'border-[#166534]/50 bg-[#166534]/10 text-[#166534] dark:border-[#4ADE80]/50 dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]'
                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
              }`}
            >
              {shareLinkCopied ? (
                <>
                  <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Share Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setZenMode(true)}
              title="Enter full-width distraction-free Zen / Bimah Reading Mode (Shortcut: Z)"
              className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A8A]/40 bg-[#1E3A8A]/8 px-2 py-1 text-[11px] font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/15 whitespace-nowrap shrink-0 dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/14 dark:text-[#93C5FD] dark:hover:bg-[#60A5FA]/22"
            >
              <Maximize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Zen Mode</span>
            </button>

            {openSettingsGroup !== null && (
              <button
                type="button"
                onClick={() => setOpenSettingsGroup(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#696054] hover:text-[#1C1917] whitespace-nowrap dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Collapse</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              className="text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap dark:text-[#60A5FA]"
            >
              {t.studio.allSettings}
            </button>
          </div>
        </div>

        {/* 4 Numbered Group Selector Triggers */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {(
            [
              {
                id: 'script' as const,
                step: 1,
                title: t.studio.group1Title,
                summary: `${getScrollFontLabel(settings.scrollFont)} · Bet/Vet · Nikud`,
              },
              {
                id: 'aids' as const,
                step: 2,
                title: t.studio.group2Title,
                summary: 'Trope colors · Ish Matzliach · Aliyot · Highlights',
              },
              {
                id: 'layout' as const,
                step: 3,
                title: t.studio.group3Title,
                summary: 'Columns · Boxes · Justify · Infinite Scroll',
              },
              {
                id: 'spacing' as const,
                step: 4,
                title: t.studio.group4Title,
                summary: `${Math.round(settings.hebrewFontScale * 100)}% size · ${settings.hebrewLeading.toFixed(1)}× lines`,
              },
            ] as const
          ).map((grp) => {
            const isOpen = openSettingsGroup === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenSettingsGroup((prev) => (prev === grp.id ? null : grp.id))
                }
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start transition-colors ${
                  isOpen
                    ? 'border-[#1E3A8A]/50 bg-[#1E3A8A]/6 dark:border-[#60A5FA]/50 dark:bg-[#60A5FA]/12'
                    : 'border-[#E4DCCB] bg-[#FAF7F0]/55 hover:bg-[#F3EDE1]/70 dark:border-[#332E27] dark:bg-[#141311]/55 dark:hover:bg-[#26231F]/60'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <StepBadge step={grp.step} active={isOpen} />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      {grp.title}
                    </span>
                    <span className="block truncate text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      {grp.summary}
                    </span>
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#696054] transition-transform dark:text-[#A69C8E] ${
                    isOpen ? 'rotate-180 text-[#1E3A8A] dark:text-[#60A5FA]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Expanded Panel for Group 1: Script & Letter Clarity */}
        {openSettingsGroup === 'script' && (
          <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[#E4DCCB] pt-4 lg:grid-cols-12 dark:border-[#332E27]">
            {/* Script Font Selector (9 Scripts) */}
            <div className="space-y-2 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="practice-setting-stam"
                    className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    Hebrew Script Font
                  </label>
                  <BeginnerTooltip
                    title="Hebrew Script Styles"
                    content="Stam fonts look like a real handwritten Torah scroll. Choose Clear Nikud (Frank) if you are just learning to recognize letters and vowels."
                    align="left"
                  />
                </div>
                <button
                  id="practice-setting-stam"
                  type="button"
                  role="switch"
                  aria-checked={settings.useStamFont}
                  onClick={() => {
                    const next = !settings.useStamFont;
                    onUpdateSettings({
                      useStamFont: next,
                      scrollFont: next ? 'stam' : 'classic',
                    });
                  }}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#60A5FA] ${
                    settings.useStamFont
                      ? 'bg-[#1E3A8A] dark:bg-[#60A5FA]'
                      : 'bg-[#D6CCB8] dark:bg-[#332E27]'
                  }`}
                >
                  <span className="sr-only">Toggle Stam font</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform dark:bg-[#141311] ${
                      settings.useStamFont ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F3EDE1] p-1 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 dark:bg-[#141311]">
                {SCROLL_FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.description}
                    onClick={() => handleSelectScriptFont(opt.id)}
                    className={`flex flex-col items-center rounded-md px-1.5 py-1.5 text-center transition-colors ${
                      settings.scrollFont === opt.id
                        ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    <span
                      dir="rtl"
                      className={`${getHebrewFontClass(opt.id, 'study')} text-base leading-snug`}
                    >
                      {opt.hebrewSample}
                    </span>
                    <span className="mt-0.5 text-[10px] font-medium leading-tight whitespace-nowrap">
                      {opt.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bet / Vet & High-Contrast Nikud */}
            <div className="space-y-3 lg:col-span-6 lg:border-s lg:border-[#E4DCCB] lg:ps-4 dark:lg:border-[#332E27]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1">
                    <label
                      htmlFor="practice-setting-begedkefet"
                      className="text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      Bet / Vet &amp; Dagesh Clarity
                    </label>
                    <BeginnerTooltip
                      title="Bet (בּ) vs. Vet (ב)"
                      content="Softly highlights dotted letters (Bet, Kaf, Pey, Tav) so you can tell at a glance whether to pronounce 'b' vs 'v' or 'p' vs 'f'."
                      align="left"
                    />
                  </div>
                  <span className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    Highlight dotted בּ, כּ, פּ, תּ vs soft ב, כ, פ, ת
                  </span>
                </div>
                <button
                  id="practice-setting-begedkefet"
                  type="button"
                  role="switch"
                  aria-checked={settings.highlightBegedkefet}
                  onClick={() =>
                    onUpdateSettings({ highlightBegedkefet: !settings.highlightBegedkefet })
                  }
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    settings.highlightBegedkefet
                      ? 'bg-[#1E3A8A] dark:bg-[#60A5FA]'
                      : 'bg-[#D6CCB8] dark:bg-[#332E27]'
                  }`}
                >
                  <span className="sr-only">Toggle Bet / Vet clarity</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform dark:bg-[#141311] ${
                      settings.highlightBegedkefet ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-2.5 border-t border-[#E4DCCB] pt-3 dark:border-[#332E27]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label
                      htmlFor="practice-setting-clear-nikud"
                      className="block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      High-Contrast Nikud
                    </label>
                    <span className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      Separates vowels, dagesh &amp; tropes in stark high-contrast ink
                    </span>
                  </div>
                  <button
                    id="practice-setting-clear-nikud"
                    type="button"
                    role="switch"
                    aria-checked={settings.clearNikud}
                    onClick={() => onUpdateSettings({ clearNikud: !settings.clearNikud })}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      settings.clearNikud
                        ? 'bg-[#1E3A8A] dark:bg-[#60A5FA]'
                        : 'bg-[#D6CCB8] dark:bg-[#332E27]'
                    }`}
                  >
                    <span className="sr-only">Toggle High-Contrast Nikud</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform dark:bg-[#141311] ${
                        settings.clearNikud ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {settings.clearNikud && (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div
                      role="group"
                      aria-label="High-contrast nikud color style"
                      className="grid flex-1 grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]"
                    >
                      {NIKUD_CONTRAST_STYLE_OPTIONS.map((opt) => {
                        const sw = isDark ? opt.swatchDark : opt.swatchLight;
                        const isSelected = settings.nikudContrastStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateSettings({ nikudContrastStyle: opt.id })}
                            title={opt.description}
                            className={`flex items-center justify-between gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                              isSelected
                                ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                                : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                            }`}
                          >
                            <span>{opt.shortLabel}</span>
                            <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: sw.vowel }}
                              />
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: sw.dagesh }}
                              />
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: sw.trope }}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      dir="rtl"
                      className={`flex items-center justify-between gap-2 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0]/60 px-3 py-1.5 dark:border-[#332E27] dark:bg-[#100F0D] ${studyFontClass} text-xl`}
                    >
                      <HebrewRichWord
                        text="בְּרֵאשִׁ֖ית בָּרָ֣א"
                        showIshMatzliach={false}
                        highlightBegedkefet={false}
                        highContrastNikud
                        nikudContrastStyle={settings.nikudContrastStyle}
                        clusterTrackingEm={settings.hebrewTracking}
                      />
                      <span
                        dir="ltr"
                        className="font-sans text-[10px] text-[#696054] dark:text-[#A69C8E]"
                      >
                        {activeNikudStyleMeta.shortLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Expanded Panel for Group 2: Study Marks & Beginner Aids */}
        {openSettingsGroup === 'aids' && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E4DCCB] pt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 dark:border-[#332E27]">
            {[
              {
                id: 'practice-setting-colors',
                label: 'Trope Colors',
                sub: 'Tint words by melody pause strength',
                tip: 'Colors group cantillation marks into Major Stops, Mid-Verse Stops, Sub-Clauses, and Connectors so you know when to pause.',
                checked: settings.colorCodeTropes,
                onToggle: () =>
                  onUpdateSettings({ colorCodeTropes: !settings.colorCodeTropes }),
              },
              {
                id: 'practice-setting-ish-matzliach',
                label: 'Ish Matzliach Marks',
                sub: 'Shva Na, Kamatz Katan & Dagesh cues',
                tip: 'Marks mobile Shva Na (pronounced "eh") with an overline and Kamatz Katan (short "o") with a dotted underline.',
                checked: settings.ishMatzliachMarks,
                onToggle: () =>
                  onUpdateSettings({ ishMatzliachMarks: !settings.ishMatzliachMarks }),
              },
              {
                id: 'practice-setting-aliyot',
                label: 'Show Aliyot',
                sub: '7-Aliyah quick-jump bar & inline markers',
                tip: 'Each weekly Torah portion is split into 7 sections (Aliyot) so you can practice one section at a time.',
                checked: settings.showAliyot,
                onToggle: () => onUpdateSettings({ showAliyot: !settings.showAliyot }),
              },
              {
                id: 'practice-setting-english',
                label: 'English Translation',
                sub: 'Display meaning below verses when available',
                checked: settings.showEnglish,
                onToggle: () => onUpdateSettings({ showEnglish: !settings.showEnglish }),
              },
              {
                id: 'practice-setting-mastery-highlights',
                label: 'Highlight Learning & Review',
                sub: 'Tint & label Learning and Needs Review verses',
                tip: 'Highlights verses flagged for Review in warm amber and Learning verses in cobalt (with stronger focus for verses practiced 3+ times). Shortcut: H.',
                checked: settings.highlightMasteryVerses,
                onToggle: () =>
                  onUpdateSettings({ highlightMasteryVerses: !settings.highlightMasteryVerses }),
              },
            ].map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/45 px-3 py-2.5 dark:border-[#332E27] dark:bg-[#141311]/55"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <label
                      htmlFor={item.id}
                      className="text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      {item.label}
                    </label>
                    {item.tip && (
                      <BeginnerTooltip title={item.label} content={item.tip} align="left" />
                    )}
                  </div>
                  <span className="block text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    {item.sub}
                  </span>
                </div>
                <button
                  id={item.id}
                  type="button"
                  role="switch"
                  aria-checked={item.checked}
                  onClick={item.onToggle}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    item.checked
                      ? 'bg-[#1E3A8A] dark:bg-[#60A5FA]'
                      : 'bg-[#D6CCB8] dark:bg-[#332E27]'
                  }`}
                >
                  <span className="sr-only">Toggle {item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform dark:bg-[#141311] ${
                      item.checked ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Expanded Panel for Group 3: Page Layout & Scrolling */}
        {openSettingsGroup === 'layout' && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E4DCCB] pt-4 sm:grid-cols-2 xl:grid-cols-4 dark:border-[#332E27]">
            {[
              {
                id: 'practice-setting-swap-columns',
                label: 'Switch Columns',
                sub: settings.swapTikkunColumns
                  ? 'Scroll Left · Study Right'
                  : 'Study Left · Scroll Right',
                tip: 'Swap which side shows the vocalized Study text vs. the unpointed Sefer Torah scroll.',
                checked: settings.swapTikkunColumns,
                onToggle: () =>
                  onUpdateSettings({ swapTikkunColumns: !settings.swapTikkunColumns }),
              },
              {
                id: 'practice-setting-justify',
                label: 'Justify Scroll Column',
                sub: 'Flush Sefer Torah column edges',
                checked: settings.justifyTikkun,
                onToggle: () => onUpdateSettings({ justifyTikkun: !settings.justifyTikkun }),
              },
              {
                id: 'practice-setting-hide-boxes',
                label: 'Remove Boxes',
                sub: 'Hide verse dividers & column borders',
                checked: settings.hideVerseBoxes,
                onToggle: () =>
                  onUpdateSettings({ hideVerseBoxes: !settings.hideVerseBoxes }),
              },
              {
                id: 'practice-setting-infinite-scroll',
                label: 'Infinite Scroll',
                sub: 'Continue seamlessly across Torah chapters',
                tip: 'Automatically appends the next chapter offline as you scroll down by mouse or keyboard.',
                checked: settings.infiniteScroll,
                onToggle: () =>
                  onUpdateSettings({ infiniteScroll: !settings.infiniteScroll }),
              },
            ].map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/45 px-3 py-2.5 dark:border-[#332E27] dark:bg-[#141311]/55"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <label
                      htmlFor={item.id}
                      className="text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      {item.label}
                    </label>
                    {item.tip && (
                      <BeginnerTooltip title={item.label} content={item.tip} align="left" />
                    )}
                  </div>
                  <span className="block text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    {item.sub}
                  </span>
                </div>
                <button
                  id={item.id}
                  type="button"
                  role="switch"
                  aria-checked={item.checked}
                  onClick={item.onToggle}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    item.checked
                      ? 'bg-[#1E3A8A] dark:bg-[#60A5FA]'
                      : 'bg-[#D6CCB8] dark:bg-[#332E27]'
                  }`}
                >
                  <span className="sr-only">Toggle {item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform dark:bg-[#141311] ${
                      item.checked ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Expanded Panel for Group 4: Text Size & Fine Spacing */}
        {openSettingsGroup === 'spacing' && (
          <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[#E4DCCB] pt-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-[#332E27]">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label
                  htmlFor="practice-setting-font-size"
                  className="font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Hebrew Font Size
                </label>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F2ECE1]">
                  {Math.round(settings.hebrewFontScale * 100)}% (
                  {settings.layoutMode === 'tikkun' ? tikkunFontPx : hebrewFontPx}px)
                </span>
              </div>
              <input
                id="practice-setting-font-size"
                type="range"
                min="0.75"
                max="1.6"
                step="0.05"
                value={settings.hebrewFontScale}
                onChange={(e) => onUpdateSettings({ hebrewFontScale: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label
                  htmlFor="practice-setting-tracking"
                  className="inline-flex items-center gap-1 font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  <span>Tracking (Letters)</span>
                  <BeginnerTooltip
                    title="Tracking (Letter Spacing)"
                    content="Adds extra breathing room between Hebrew letters so vowel dots never feel crowded."
                    align="left"
                  />
                </label>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F2ECE1]">
                  {settings.hebrewTracking >= 0 ? '+' : ''}
                  {settings.hebrewTracking.toFixed(2)}em
                </span>
              </div>
              <input
                id="practice-setting-tracking"
                type="range"
                min="-0.02"
                max="0.16"
                step="0.01"
                value={settings.hebrewTracking}
                onChange={(e) => onUpdateSettings({ hebrewTracking: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label
                  htmlFor="practice-setting-leading"
                  className="inline-flex items-center gap-1 font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  <span>Leading (Line Height)</span>
                  <BeginnerTooltip
                    title="Leading (Line Height)"
                    content="Controls vertical space between lines so cantillation marks above and vowels below stay crisp."
                    align="left"
                  />
                </label>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F2ECE1]">
                  {settings.hebrewLeading.toFixed(2)}×
                </span>
              </div>
              <input
                id="practice-setting-leading"
                type="range"
                min="1.5"
                max="2.8"
                step="0.05"
                value={settings.hebrewLeading}
                onChange={(e) => onUpdateSettings({ hebrewLeading: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label
                  htmlFor="practice-setting-verse-spacing"
                  className="font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Gap Between Verses
                </label>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F2ECE1]">
                  {settings.verseSpacing}px
                </span>
              </div>
              <input
                id="practice-setting-verse-spacing"
                type="range"
                min="0"
                max="56"
                step="2"
                value={settings.verseSpacing}
                onChange={(e) => onUpdateSettings({ verseSpacing: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label
                  htmlFor="practice-setting-word-spacing"
                  className="font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Word Spacing
                </label>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F2ECE1]">
                  {settings.hebrewWordSpacing >= 0 ? '+' : ''}
                  {settings.hebrewWordSpacing.toFixed(2)}em
                </span>
              </div>
              <input
                id="practice-setting-word-spacing"
                type="range"
                min="-0.05"
                max="0.5"
                step="0.05"
                value={settings.hebrewWordSpacing}
                onChange={(e) => onUpdateSettings({ hebrewWordSpacing: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
              />
            </div>
          </div>
        )}
      </section>
      )}

      {/* Tricky Words, Keri/Ketiv & Rare Tropes Auto-Scanner */}
      {showTrickyWords && !zenMode && (
        <TrickyWordsPanel
          activeReading={activeReading}
          visibleStart={visibleStart}
          visibleEnd={visibleEnd}
          studyFontClass={studyFontClass}
          progress={progress}
          onJumpToWord={handleJumpToTrickyWord}
          onFlagVerseForReview={handleQuickToggleReview}
          onClose={() => setShowTrickyWords(false)}
        />
      )}

      {/* Active Yad Pointer Blind-Reveal Control Bar */}
      {yadMode && (
        <div
          role="region"
          aria-label="Yad Pointer word-by-word reveal controls"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1E3A8A]/40 bg-[#1E3A8A]/[0.07] px-4 py-2.5 text-xs dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/[0.12]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Pointer className="h-4 w-4 shrink-0 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
            <span className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              Yad Pointer Active
            </span>
            <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
              ·
            </span>
            <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
              {currentVerse.chapter}:{currentVerse.verse} · Word {Math.min(yadWordIndex + 1, Math.max(1, parsedCurrentWords.length))} of {parsedCurrentWords.length}
            </span>
            <span className="hidden text-[11px] text-[#696054] sm:inline dark:text-[#A69C8E]">
              (← next word · → previous word)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleStepYadWord(1)}
              className="inline-flex items-center gap-1 rounded-md border border-[#1E3A8A]/40 bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#60A5FA]/45 dark:bg-[#191714] dark:text-[#93C5FD] dark:hover:bg-[#26231F]"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Next Word</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepYadWord(-1)}
              className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#191714] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <span>Prev Word</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                const w = parsedCurrentWords[yadWordIndex];
                if (w) {
                  tropeAudio.playWord(w, {
                    tempo: settings.tempo,
                    register: settings.vocalRegister,
                    nusach: settings.nusach,
                  });
                }
              }}
              className="inline-flex items-center gap-1 rounded-md bg-[#1E3A8A] px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chant</span>
            </button>
            <button
              type="button"
              onClick={() => setYadMode(false)}
              className="rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1 text-xs font-medium text-[#696054] transition-colors hover:text-[#1C1917] whitespace-nowrap dark:border-[#332E27] dark:bg-[#191714] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
            >
              Exit Yad
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: Two-Column Tikkun OR Full Column OR Verse-by-Verse Focus */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Stage (Left / Top 8 Columns, or Full 12 Columns in Zen Mode) */}
        <div className={`space-y-5 ${zenMode ? 'lg:col-span-12' : 'lg:col-span-8'}`}>
          {settings.layoutMode === 'tikkun' ? (
            /* CLASSIC TWO-COLUMN TIKKUN VIEW + SCROLL-SYNCED MINIMAP RAIL */
            <div className="flex items-start gap-3">
            <section
              className={`min-w-0 flex-1 ${
                settings.hideVerseBoxes
                  ? 'bg-transparent'
                  : `overflow-hidden rounded-xl border ${activePaperSurface.stageClasses}`
              }`}
            >
              {/* Parsha Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-4 border-b py-4 ${
                  settings.hideVerseBoxes
                    ? 'border-[#E4DCCB] px-1 dark:border-[#332E27]'
                    : `px-6 ${activePaperSurface.headerBarClasses}`
                }`}
              >
                <div>
                  <h1 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {activeReading.title}
                  </h1>
                  <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                    {activeReading.subtitle}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ hideVerseBoxes: !settings.hideVerseBoxes })
                    }
                    aria-pressed={settings.hideVerseBoxes}
                    title="Remove or show borders and boxes around verses and columns (Shortcut: X)"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      settings.hideVerseBoxes
                        ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                    }`}
                  >
                    <AlignJustify className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {settings.hideVerseBoxes ? t.studio.showBoxes : t.studio.removeBoxes}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ swapTikkunColumns: !settings.swapTikkunColumns })
                    }
                    title="Switch left and right Tikkun columns (Shortcut: S)"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      settings.swapTikkunColumns
                        ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                    }`}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.studio.switchColumns}</span>
                  </button>

                  {isTorahBook(activeReading.book) && !rangeLimit && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ infiniteScroll: !settings.infiniteScroll })
                      }
                      aria-pressed={settings.infiniteScroll}
                      title="Automatically continue scrolling into the next Torah chapters and parshiyot (Shortcut: I)"
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.infiniteScroll
                          ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                          : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                      }`}
                    >
                      <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.studio.infiniteScroll}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ veilStudyColumn: !settings.veilStudyColumn })
                    }
                    title="Softly blur the vocalized Study column (V)"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      settings.veilStudyColumn
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#60A5FA] dark:bg-[#60A5FA] dark:text-[#141311]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                    }`}
                  >
                    {settings.veilStudyColumn ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.studio.revealStudy}</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.studio.veilStudy}</span>
                      </>
                    )}
                  </button>
                  <BeginnerTooltip
                    title="Tikkun View Controls"
                    content="Remove Boxes hides borders for a clean book feel, Switch Columns flips left/right sides, Infinite Scroll continues into the next Torah chapter automatically, and Veil Study blurs vowels so you can test yourself."
                    align="right"
                  />
                  <div
                    dir="rtl"
                    className={`hidden ${studyFontClass} text-2xl font-normal text-[#1C1917] sm:block dark:text-[#F2ECE1]`}
                  >
                    {activeReading.hebrewTitle}
                  </div>
                </div>
              </div>

              {/* Aliyot Quick-Jump Strip */}
              {settings.showAliyot && parshaContext?.parsha.aliyot && parshaContext.parsha.aliyot.length > 0 && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCB] py-2.5 text-xs dark:border-[#332E27] ${
                    settings.hideVerseBoxes
                      ? 'px-1'
                      : 'bg-[#FAF7F0]/45 px-5 dark:bg-[#141311]/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 inline-flex items-center gap-1 font-semibold text-[#696054] dark:text-[#A69C8E]">
                      <span>Aliyot ({parshaContext.parsha.name}):</span>
                      <BeginnerTooltip
                        title="What are Aliyot?"
                        content="Each weekly Torah portion is divided into 7 numbered sections (Rishon through Shevi'i). Click any Aliyah to jump straight to that section."
                        align="left"
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSelectAliyah(null)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        parshaContext.activeAliyahIndex === null
                          ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                          : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                      }`}
                    >
                      Full Parsha
                    </button>
                    {parshaContext.parsha.aliyot.map((al, idx) => {
                      const isCurrent = activeAliyahIndex === idx;
                      return (
                        <button
                          key={al.ref}
                          type="button"
                          title={`${al.label} (${al.ref}) — click to jump`}
                          onClick={() => void handleSelectAliyah(idx)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            isCurrent
                              ? 'border-[#9A6B26]/60 bg-[#9A6B26]/14 text-[#854D0E] dark:border-[#E2B365]/55 dark:bg-[#E2B365]/20 dark:text-[#FCD34D]'
                              : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                          }`}
                        >
                          <span className="font-mono-tabular">{idx + 1}</span>
                          <span dir="rtl" className="font-hebrew-study-classic text-xs leading-none">
                            {al.hebrewLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {parshaContext.activeAliyahIndex === null && activeAliyahIndex !== null && (
                    <button
                      type="button"
                      onClick={() => void handleOpenSingleAliyah(activeAliyahIndex)}
                      className="text-[11px] font-medium text-[#1E3A8A] hover:underline whitespace-nowrap dark:text-[#60A5FA]"
                    >
                      Isolate Aliyah {activeAliyahIndex + 1}
                    </button>
                  )}
                </div>
              )}

              {/* Dynamic Font Size & Line Height Scale Bar */}
              <div
                className={`flex flex-col gap-2.5 border-b border-[#E4DCCB] py-2.5 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between dark:border-[#332E27] ${
                  settings.hideVerseBoxes
                    ? 'px-1'
                    : 'bg-[#FAF7F0]/55 px-5 dark:bg-[#141311]/55'
                }`}
              >
                <div className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-2">
                  {/* Dynamic Font Size Slider */}
                  <div className="flex min-w-[200px] flex-1 items-center gap-2.5 sm:max-w-[270px]">
                    <label
                      htmlFor="tikkun-inline-font-scale"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      <Type className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span>{t.studio.size}</span>
                    </label>
                    <input
                      id="tikkun-inline-font-scale"
                      type="range"
                      min={0.75}
                      max={1.6}
                      step={0.05}
                      value={settings.hebrewFontScale}
                      onChange={(e) => handleDynamicScaleChange(Number(e.target.value))}
                      aria-label={t.studio.size}
                      className="h-1.5 flex-1 cursor-pointer accent-[#1E3A8A] dark:accent-[#60A5FA]"
                    />
                    <span className="w-[74px] shrink-0 text-end font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      {Math.round(settings.hebrewFontScale * 100)}% · {tikkunFontPx}px
                    </span>
                  </div>

                  {/* Line Height Slider */}
                  <div className="flex min-w-[190px] flex-1 items-center gap-2.5 sm:max-w-[240px]">
                    <label
                      htmlFor="tikkun-inline-line-height"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                    >
                      <MoveVertical className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
                      <span>{t.studio.lineHeight}</span>
                    </label>
                    <input
                      id="tikkun-inline-line-height"
                      type="range"
                      min={1.5}
                      max={2.8}
                      step={0.05}
                      value={settings.hebrewLeading}
                      onChange={(e) => {
                        setSyncLeadingWithScale(false);
                        onUpdateSettings({ hebrewLeading: Number(e.target.value) });
                      }}
                      aria-label={t.studio.lineHeight}
                      className="h-1.5 flex-1 cursor-pointer accent-[#9A6B26] dark:accent-[#E2B365]"
                    />
                    <span className="w-10 shrink-0 text-end font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                      {settings.hebrewLeading.toFixed(2)}×
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <KeyboardShortcutsTrigger
                    onOpenModal={onOpenShortcuts}
                    variant="inline"
                    align="right"
                  />
                  <button
                    type="button"
                    onClick={() => setSyncLeadingWithScale((prev) => !prev)}
                    aria-pressed={syncLeadingWithScale}
                    title={
                      syncLeadingWithScale
                        ? 'Size slider automatically scales line height together'
                        : 'Size and line height adjust independently'
                    }
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      syncLeadingWithScale
                        ? 'border-[#1E3A8A]/40 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    {syncLeadingWithScale ? (
                      <>
                        <Link2 className="h-3 w-3" aria-hidden="true" />
                        <span>{t.studio.synced}</span>
                      </>
                    ) : (
                      <>
                        <Unlink className="h-3 w-3" aria-hidden="true" />
                        <span>{t.studio.manual}</span>
                      </>
                    )}
                  </button>

                  {(settings.hebrewFontScale !== 1.0 || settings.hebrewLeading !== 2.2) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSyncLeadingWithScale(true);
                        onUpdateSettings({ hebrewFontScale: 1.0, hebrewLeading: 2.2 });
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#696054] transition-colors hover:text-[#1C1917] whitespace-nowrap dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{t.studio.reset}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* High-Contrast Nikud Key & Quick Style Switcher */}
              {settings.clearNikud && settings.practiceMode !== 'scroll' && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#E4DCCB] py-2 text-[11px] dark:border-[#332E27] ${
                    settings.hideVerseBoxes
                      ? 'px-1'
                      : 'bg-[#FFFFFF] px-5 dark:bg-[#100F0D]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#696054] dark:text-[#A69C8E]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      <Contrast className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span>{t.studio.highContrastNikud}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-block h-2 w-2 rounded-full border border-black/20 dark:border-white/25"
                        style={{ backgroundColor: activeNikudSwatches.letter }}
                        aria-hidden="true"
                      />
                      <span>{t.studio.letters}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: activeNikudSwatches.vowel }}>
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeNikudSwatches.vowel }}
                        aria-hidden="true"
                      />
                      <span>{t.studio.vowels}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: activeNikudSwatches.dagesh }}>
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeNikudSwatches.dagesh }}
                        aria-hidden="true"
                      />
                      <span>{t.studio.dagesh}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: activeNikudSwatches.trope }}>
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeNikudSwatches.trope }}
                        aria-hidden="true"
                      />
                      <span>{t.studio.tropes}</span>
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Choose high-contrast nikud palette"
                    className="inline-flex items-center gap-0.5 rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#1E1C19]"
                  >
                    {NIKUD_CONTRAST_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ nikudContrastStyle: opt.id })}
                        title={opt.description}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          settings.nikudContrastStyle === opt.id
                            ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                            : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                        }`}
                      >
                        {opt.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Mastery Highlights Bar: Toggle, Filter & Jump to Learning / Review Verses */}
              <div
                className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#E4DCCB] py-2 text-[11px] dark:border-[#332E27] ${
                  settings.hideVerseBoxes
                    ? 'px-1'
                    : 'bg-[#FAF7F0]/55 px-5 dark:bg-[#141311]/55'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        highlightMasteryVerses: !settings.highlightMasteryVerses,
                      })
                    }
                    aria-pressed={settings.highlightMasteryVerses}
                    title="Visually highlight verses marked Learning or Needs Review (Shortcut: H)"
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      settings.highlightMasteryVerses
                        ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/45 dark:bg-[#E2B365]/16 dark:text-[#FCD34D]'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    <Highlighter className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>
                      {settings.highlightMasteryVerses
                        ? 'Mastery Highlights: On'
                        : 'Mastery Highlights: Off'}
                    </span>
                  </button>

                  {settings.highlightMasteryVerses && (
                    <div
                      role="group"
                      aria-label="Filter highlighted mastery statuses"
                      className="inline-flex items-center gap-0.5 rounded-lg bg-[#F3EDE1] p-0.5 dark:bg-[#1E1C19]"
                    >
                      {(
                        [
                          {
                            id: 'all' as const,
                            label: `All (${readingStats.review + readingStats.learning})`,
                          },
                          {
                            id: 'review' as const,
                            label: `Needs Review (${readingStats.review})`,
                          },
                          {
                            id: 'learning' as const,
                            label: `Learning (${readingStats.learning})`,
                          },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setMasteryHighlightFilter(tab.id)}
                          className={`rounded-md px-2 py-0.5 font-mono-tabular text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                            masteryHighlightFilter === tab.id
                              ? 'bg-[#FFFFFF] text-[#1C1917] shadow-xs dark:bg-[#26231F] dark:text-[#F2ECE1]'
                              : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {settings.highlightMasteryVerses && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#696054] dark:text-[#A69C8E]">
                      {readingStats.review > 0 || readingStats.learning > 0 ? (
                        <>
                          {readingStats.review > 0 && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#854D0E] dark:text-[#FCD34D]">
                              <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span className="font-mono-tabular">{readingStats.review} review</span>
                            </span>
                          )}
                          {readingStats.review > 0 && readingStats.learning > 0 && (
                            <span aria-hidden="true">·</span>
                          )}
                          {readingStats.learning > 0 && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] dark:text-[#93C5FD]">
                              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span className="font-mono-tabular">
                                {readingStats.learning} learning
                                {readingStats.highLearning > 0
                                  ? ` (${readingStats.highLearning} high-rep)`
                                  : ''}
                              </span>
                            </span>
                          )}
                        </>
                      ) : (
                        <span>
                          Flag any verse in the center column or Mastery panel to highlight it here
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {settings.highlightMasteryVerses && highlightedStreamIndices.length > 0 && (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => jumpToHighlightedVerse(-1)}
                      aria-label="Jump to previous highlighted verse"
                      className="rounded-md border border-[#E4DCCB] bg-[#FFFFFF] p-1 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
                    >
                      <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToHighlightedVerse(1)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                    >
                      <span>Next Highlighted</span>
                      <ChevronRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* Column Headings (symmetric 1fr-auto-1fr matching verse rows below; dir=ltr preserves physical left/right Tikkun columns in Hebrew RTL UI) */}
              <div
                dir="ltr"
                className={`grid grid-cols-1 border-b border-[#E4DCCB] text-xs font-medium text-[#696054] md:grid-cols-[1fr_auto_1fr] dark:border-[#332E27] dark:text-[#A69C8E] ${
                  settings.hideVerseBoxes
                    ? 'bg-transparent'
                    : 'bg-[#F3EDE1]/60 dark:bg-[#26231F]/60'
                }`}
              >
                {settings.swapTikkunColumns ? (
                  <>
                    <div
                      className={`flex items-center justify-between py-2.5 ${
                        settings.hideVerseBoxes ? 'px-2' : 'px-5'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {t.studio.seferTorahScroll} ({getScrollFontLabel(settings.scrollFont)})
                        </span>
                      </span>
                      <span className={`${scrollFontClass} text-sm`} dir="rtl">
                        כתיב ספר תורה
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      style={{ width: `${Math.max(28, settings.columnGap)}px` }}
                      className="hidden md:flex md:items-center md:justify-center"
                    >
                      {!settings.hideVerseBoxes && (
                        <div className="h-full w-px bg-[#E4DCCB] dark:bg-[#332E27]" />
                      )}
                    </div>
                    <div
                      className={`flex items-center justify-between border-t border-[#E4DCCB] py-2.5 md:border-t-0 dark:border-[#332E27] ${
                        settings.hideVerseBoxes ? 'px-2' : 'px-5'
                      }`}
                    >
                      <span>{t.studio.studyColumn}</span>
                      <span className={`${studyFontClass} text-sm`} dir="rtl">
                        ניקוד וטעמים
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className={`flex items-center justify-between py-2.5 ${
                        settings.hideVerseBoxes ? 'px-2' : 'px-5'
                      }`}
                    >
                      <span>{t.studio.studyColumn}</span>
                      <span className={`${studyFontClass} text-sm`} dir="rtl">
                        ניקוד וטעמים
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      style={{ width: `${Math.max(28, settings.columnGap)}px` }}
                      className="hidden md:flex md:items-center md:justify-center"
                    >
                      {!settings.hideVerseBoxes && (
                        <div className="h-full w-px bg-[#E4DCCB] dark:bg-[#332E27]" />
                      )}
                    </div>
                    <div
                      className={`flex items-center justify-between border-t border-[#E4DCCB] py-2.5 md:border-t-0 dark:border-[#332E27] ${
                        settings.hideVerseBoxes ? 'px-2' : 'px-5'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {t.studio.seferTorahScroll} ({getScrollFontLabel(settings.scrollFont)})
                        </span>
                      </span>
                      <span className={`${scrollFontClass} text-sm`} dir="rtl">
                        כתיב ספר תורה
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Trope Family, Ish Matzliach & Bet/Vet Key */}
              {(settings.colorCodeTropes || settings.ishMatzliachMarks || settings.highlightBegedkefet) && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-b border-[#E4DCCB] py-2 text-[11px] text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E] ${
                    settings.hideVerseBoxes ? 'px-2' : 'px-5'
                  }`}
                >
                  {settings.colorCodeTropes && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {(['emperor', 'king', 'duke', 'servant'] as const).map((fam) => {
                        const meta = TROPE_FAMILY_META[fam];
                        return (
                          <span
                            key={fam}
                            className={`inline-flex items-center gap-1 font-medium ${
                              isDark ? meta.darkText : meta.lightText
                            }`}
                          >
                            <span aria-hidden="true">{meta.glyph}</span>
                            <span>{meta.label}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {(settings.ishMatzliachMarks || settings.highlightBegedkefet) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {settings.ishMatzliachMarks && (
                        <>
                          <span className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                            Ish Matzliach:
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="font-hebrew-study-classic text-sm text-[#1C1917] overline decoration-[#1E3A8A] decoration-[1.5px] dark:text-[#F2ECE1] dark:decoration-[#60A5FA]">
                              בְּ
                            </span>
                            <span>Shva Na</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="font-hebrew-study-classic text-sm text-[#1C1917] underline decoration-dotted decoration-[#9A6B26] decoration-[2px] underline-offset-[4px] dark:text-[#F2ECE1] dark:decoration-[#E2B365]">
                              כָּ
                            </span>
                            <span>Kamatz Katan</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="font-hebrew-study-classic text-sm text-[#1C1917] underline decoration-[#881337]/70 decoration-[1.5px] underline-offset-[4px] dark:text-[#F2ECE1] dark:decoration-[#FB7185]/80">
                              שָּׁ
                            </span>
                            <span>Dagesh</span>
                          </span>
                        </>
                      )}
                      {settings.highlightBegedkefet && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="rounded-[3px] bg-[#9A6B26]/16 px-1 font-hebrew-study-classic text-sm text-[#1C1917] dark:bg-[#E2B365]/22 dark:text-[#F2ECE1]">
                            בּ
                          </span>
                          <span>Bet/Kaf/Pey/Tav (with dagesh)</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-hebrew-study-classic text-sm text-[#1C1917] dark:text-[#F2ECE1]">
                            ב
                          </span>
                          <span>Vet/Chaf/Fey/Sav</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Dual-Column Verse Rows (identical width, baseline, typography, justification & inline flow on both sides) */}
              <div
                className={
                  settings.hideVerseBoxes
                    ? 'py-2'
                    : 'divide-y divide-[#E4DCCB] dark:divide-[#332E27]'
                }
              >
                {renderedStreamItems.map((verse, renderIdx) => {
                  const prevVerse = renderIdx > 0 ? renderedStreamItems[renderIdx - 1] : null;
                  const words = parsedRenderedMap.get(verse.streamIndex) ?? [];
                  const isActiveVerse = verse.streamIndex === activeStreamIdx;
                  const vProgress = progress[verse.verseKey];
                  const vMastery = vProgress?.status ?? 'not_started';
                  const vPracticeCount = vProgress?.practiceCount ?? 0;
                  const highlightTier = getVerseHighlightTier(verse.verseKey);
                  const isVeiled = settings.veilStudyColumn && peekedVerseIdx !== verse.streamIndex;
                  const halfGap = Math.round(settings.verseSpacing / 2);
                  const spineWidth = Math.max(28, settings.columnGap);

                  // Identical text typography style shared by both Study and Scroll columns
                  const sharedTikkunTextStyle: React.CSSProperties = {
                    fontSize: `${tikkunFontPx}px`,
                    ...hebrewTypoStyle,
                    textAlign: settings.justifyTikkun ? 'justify' : 'right',
                    textAlignLast: 'right',
                  };

                  // Detect Parsha, Aliyah, or Chapter milestone headers inside the continuous stream
                  const parshaBoundary =
                    renderIdx > 0 && isTorahBook(verse.book)
                      ? getParshaStartingAt(verse.book, verse.chapter, verse.verse)
                      : null;
                  const aliyahBoundary =
                    settings.showAliyot && isTorahBook(verse.book)
                      ? getAliyahStartingAt(verse.book, verse.chapter, verse.verse)
                      : null;
                  const chapterChanged =
                    prevVerse !== null &&
                    (prevVerse.chapter !== verse.chapter || prevVerse.book !== verse.book);
                  const showMilestone = Boolean(parshaBoundary || aliyahBoundary || chapterChanged);

                  const colPaddingX = settings.hideVerseBoxes ? 'px-2' : 'px-5';

                  const studyColumnBgClass =
                    highlightTier === 'review'
                      ? settings.clearNikud && !settings.hideVerseBoxes
                        ? 'bg-[#FDF6E7] dark:bg-[#221B11]'
                        : ''
                      : highlightTier === 'high-learning'
                        ? settings.clearNikud && !settings.hideVerseBoxes
                          ? 'bg-[#EEF3FD] dark:bg-[#141D2E]'
                          : ''
                        : highlightTier === 'learning'
                          ? settings.clearNikud && !settings.hideVerseBoxes
                            ? 'bg-[#F5F8FE] dark:bg-[#131924]'
                            : ''
                          : settings.clearNikud && !settings.hideVerseBoxes
                            ? 'bg-[#FFFFFF] dark:bg-[#100F0D]'
                            : '';

                  const studyColumn = (
                    <div
                      key="study"
                      dir="rtl"
                      style={{
                        paddingTop: `${halfGap}px`,
                        paddingBottom: `${halfGap}px`,
                      }}
                      className={`min-w-0 ${colPaddingX} ${studyColumnBgClass}`}
                    >
                      <div
                        style={sharedTikkunTextStyle}
                        className={`${
                          settings.practiceMode === 'scroll' ? scrollFontClass : studyFontClass
                        } transition-all duration-150 ${
                          isVeiled ? 'select-none opacity-15 blur-[5px]' : 'opacity-100 blur-0'
                        }`}
                      >
                        {words.map((word, wIdx) => {
                          const isWordPlaying = isActiveVerse && playingWordIndex === word.index;
                          const isWordSelected = isActiveVerse && selectedWordIndex === word.index;
                          const isYadRevealed = yadMode && isActiveVerse && yadWordIndex === word.index;
                          const isYadHidden = yadMode && !isYadRevealed;
                          const isPeeked = peekedWordKey === `${verse.streamIndex}:${word.index}`;
                          const displayStr = isYadRevealed || isPeeked
                            ? word.full
                            : isYadHidden
                              ? word.scroll
                              : formatWordForMode(word, settings.practiceMode);
                          const showIshOnWord =
                            settings.ishMatzliachMarks &&
                            !isYadHidden &&
                            (isYadRevealed ||
                              isPeeked ||
                              settings.practiceMode === 'full' ||
                              settings.practiceMode === 'vowels');

                          const showBegedkefetOnWord =
                            settings.highlightBegedkefet &&
                            !isYadHidden &&
                            (isYadRevealed ||
                              isPeeked ||
                              settings.practiceMode === 'full' ||
                              settings.practiceMode === 'vowels');

                          const showHighContrastOnWord =
                            settings.clearNikud &&
                            !isYadHidden &&
                            (isYadRevealed || isPeeked || settings.practiceMode !== 'scroll');

                          return (
                            <React.Fragment key={word.index}>
                              {wIdx > 0 ? ' ' : ''}
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleWordClick(verse, word, e.currentTarget);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleWordClick(verse, word, e.currentTarget);
                                  }
                                }}
                                className={`cursor-pointer rounded transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                                  isYadRevealed || isPeeked
                                    ? studyFontClass
                                    : isYadHidden
                                      ? `${scrollFontClass} opacity-65`
                                      : ''
                                } ${isYadHidden ? '' : getWordToneClass(word, isDark)} ${
                                  isYadRevealed
                                    ? 'bg-[#1E3A8A]/14 px-1 ring-2 ring-[#1E3A8A] dark:bg-[#60A5FA]/24 dark:ring-[#60A5FA]'
                                    : isWordPlaying
                                      ? 'bg-[#1E3A8A]/18 ring-1 ring-[#1E3A8A] dark:bg-[#60A5FA]/28 dark:ring-[#60A5FA]'
                                      : isWordSelected
                                        ? 'bg-[#9A6B26]/14 dark:bg-[#E2B365]/20'
                                        : 'hover:bg-[#F3EDE1] dark:hover:bg-[#26231F]'
                                }`}
                              >
                                <HebrewRichWord
                                  text={displayStr}
                                  showIshMatzliach={showIshOnWord}
                                  highlightBegedkefet={showBegedkefetOnWord}
                                  highContrastNikud={showHighContrastOnWord}
                                  nikudContrastStyle={settings.nikudContrastStyle}
                                  clusterTrackingEm={settings.hebrewTracking}
                                />
                              </span>
                            </React.Fragment>
                          );
                        })}
                        {verse.parshaBreak && (
                          <span
                            title={
                              verse.parshaBreak === 'petucha'
                                ? 'Petucha (Open paragraph break)'
                                : 'Setuma (Closed paragraph break)'
                            }
                            className="mr-2 font-sans text-xs font-semibold text-[#9A6B26] dark:text-[#E2B365]"
                          >
                            {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
                          </span>
                        )}
                      </div>
                    </div>
                  );

                  const scrollColumn = (
                    <div
                      key="scroll"
                      dir="rtl"
                      style={{
                        paddingTop: `${halfGap}px`,
                        paddingBottom: `${halfGap}px`,
                      }}
                      className={`min-w-0 ${colPaddingX}`}
                    >
                      <div
                        style={sharedTikkunTextStyle}
                        className={`${scrollFontClass} text-[#1C1917] dark:text-[#F2ECE1]`}
                      >
                        {words.map((word, wIdx) => {
                          const isWordPlaying = isActiveVerse && playingWordIndex === word.index;
                          const isWordSelected = isActiveVerse && selectedWordIndex === word.index;
                          const isYadPointed = yadMode && isActiveVerse && yadWordIndex === word.index;

                          return (
                            <React.Fragment key={word.index}>
                              {wIdx > 0 ? ' ' : ''}
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleWordClick(verse, word, e.currentTarget);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleWordClick(verse, word, e.currentTarget);
                                  }
                                }}
                                className={`cursor-pointer rounded transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                                  isYadPointed
                                    ? 'bg-[#1E3A8A]/16 px-0.5 ring-2 ring-[#1E3A8A] dark:bg-[#60A5FA]/24 dark:ring-[#60A5FA]'
                                    : isWordPlaying
                                      ? 'bg-[#1E3A8A]/18 ring-1 ring-[#1E3A8A] dark:bg-[#60A5FA]/28 dark:ring-[#60A5FA]'
                                      : isWordSelected
                                        ? 'bg-[#9A6B26]/14 dark:bg-[#E2B365]/20'
                                        : 'hover:bg-[#F3EDE1] dark:hover:bg-[#26231F]'
                                }`}
                              >
                                {word.scroll}
                              </span>
                            </React.Fragment>
                          );
                        })}
                        {verse.parshaBreak && (
                          <span
                            title={
                              verse.parshaBreak === 'petucha'
                                ? 'Petucha (Open paragraph break)'
                                : 'Setuma (Closed paragraph break)'
                            }
                            className="mr-2 font-sans text-xs font-semibold text-[#9A6B26] dark:text-[#E2B365]"
                          >
                            {verse.parshaBreak === 'petucha' ? '{פ}' : '{ס}'}
                          </span>
                        )}
                      </div>
                    </div>
                  );

                  const isVersePinned = pinnedIdSet.has(getPinIdForStreamVerse(verse));

                  const centerSpine = (
                    <div
                      key="spine"
                      style={{
                        width: `${spineWidth}px`,
                        paddingTop: `${halfGap}px`,
                        paddingBottom: `${halfGap}px`,
                      }}
                      className="relative hidden select-none flex-col items-center justify-start md:flex"
                    >
                      {!settings.hideVerseBoxes && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#E4DCCB] dark:bg-[#332E27]"
                        />
                      )}
                      <span
                        title={`${verse.book} ${verse.chapter}:${verse.verse}`}
                        className={`relative z-10 mt-1 rounded px-1 font-mono-tabular text-[10px] font-semibold leading-tight text-[#696054] dark:text-[#A69C8E] ${
                          settings.hideVerseBoxes
                            ? 'bg-transparent'
                            : 'bg-[#FFFFFF] dark:bg-[#1E1C19]'
                        }`}
                      >
                        {toHebrewNumeral(verse.verse)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePinVerse(buildPinDraftForVerse(verse));
                        }}
                        aria-pressed={isVersePinned}
                        aria-label={
                          isVersePinned
                            ? `Unpin ${verse.book} ${verse.chapter}:${verse.verse}`
                            : `Pin ${verse.book} ${verse.chapter}:${verse.verse}`
                        }
                        title={
                          isVersePinned
                            ? 'Pinned verse — click to unpin'
                            : `Pin ${verse.book} ${verse.chapter}:${verse.verse}`
                        }
                        className={`relative z-10 mt-1 rounded p-0.5 transition-opacity ${
                          settings.hideVerseBoxes
                            ? 'bg-transparent'
                            : 'bg-[#FFFFFF] dark:bg-[#1E1C19]'
                        } ${
                          isVersePinned
                            ? 'text-[#9A6B26] opacity-100 dark:text-[#E2B365]'
                            : 'text-[#696054]/55 opacity-0 group-hover/verse:opacity-100 hover:text-[#1E3A8A] focus-visible:opacity-100 dark:text-[#A69C8E]/55 dark:hover:text-[#60A5FA]'
                        }`}
                      >
                        <Pin
                          className={`h-3 w-3 ${isVersePinned ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {vMastery === 'mastered' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCycleVerseMastery(verse.verseKey);
                          }}
                          title="Mastered — click to cycle status"
                          aria-label={`Verse ${verse.chapter}:${verse.verse} Mastered — click to change status`}
                          className="relative z-10 mt-1 rounded p-0.5 text-[#166534] transition-colors hover:bg-[#166534]/12 dark:text-[#86EFAC] dark:hover:bg-[#4ADE80]/15"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                      {vMastery === 'review' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCycleVerseMastery(verse.verseKey);
                          }}
                          title="Flagged for Review — click to mark Mastered"
                          aria-label={`Verse ${verse.chapter}:${verse.verse} Needs Review — click to cycle status`}
                          className="relative z-10 mt-1 rounded p-0.5 text-[#854D0E] transition-colors hover:bg-[#9A6B26]/18 dark:text-[#FCD34D] dark:hover:bg-[#E2B365]/22"
                        >
                          <Flag className="h-3 w-3 fill-current" aria-hidden="true" />
                        </button>
                      )}
                      {vMastery === 'learning' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCycleVerseMastery(verse.verseKey);
                          }}
                          title={
                            vPracticeCount >= HIGH_LEARNING_REP_THRESHOLD
                              ? `High Learning (${vPracticeCount} reps) — click to flag for Review`
                              : `Learning (${vPracticeCount} reps) — click to flag for Review`
                          }
                          aria-label={`Verse ${verse.chapter}:${verse.verse} Learning — click to cycle status`}
                          className="relative z-10 mt-1 rounded p-0.5 text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/14 dark:text-[#93C5FD] dark:hover:bg-[#60A5FA]/20"
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                      {vMastery === 'not_started' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuickToggleReview(verse.verseKey);
                          }}
                          title={`Flag ${verse.book} ${verse.chapter}:${verse.verse} for Review`}
                          aria-label={`Flag ${verse.book} ${verse.chapter}:${verse.verse} for Review`}
                          className={`relative z-10 mt-1 rounded p-0.5 text-[#696054]/55 opacity-0 transition-opacity group-hover/verse:opacity-100 hover:text-[#854D0E] focus-visible:opacity-100 dark:text-[#A69C8E]/55 dark:hover:text-[#FCD34D] ${
                            settings.hideVerseBoxes
                              ? 'bg-transparent'
                              : 'bg-[#FFFFFF] dark:bg-[#1E1C19]'
                          }`}
                        >
                          <Flag className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                      {settings.veilStudyColumn && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPeekedVerseIdx((prev) =>
                              prev === verse.streamIndex ? null : verse.streamIndex
                            );
                          }}
                          className={`relative z-10 mt-1 rounded px-1 text-[10px] font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA] ${
                            settings.hideVerseBoxes
                              ? 'bg-transparent'
                              : 'bg-[#FFFFFF] dark:bg-[#1E1C19]'
                          }`}
                        >
                          {peekedVerseIdx === verse.streamIndex ? 'Hide' : 'Peek'}
                        </button>
                      )}
                    </div>
                  );

                  return (
                    <React.Fragment key={`${verse.verseKey}-${verse.streamIndex}`}>
                      {showMilestone && (
                        <div
                          className={`flex items-center justify-between gap-3 py-2 text-xs ${
                            settings.hideVerseBoxes
                              ? 'mt-3 border-b border-[#E4DCCB]/70 px-2 dark:border-[#332E27]/70'
                              : aliyahBoundary
                                ? 'bg-[#9A6B26]/[0.07] px-5 dark:bg-[#E2B365]/[0.08]'
                                : 'bg-[#FAF7F0] px-5 dark:bg-[#141311]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-2 font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                            {parshaBoundary && (
                              <>
                                <span className="font-display text-sm font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                                  Parashat {parshaBoundary.name}
                                </span>
                                <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                                  ·
                                </span>
                              </>
                            )}
                            {aliyahBoundary ? (
                              <>
                                <span className="font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                                  {aliyahBoundary.label}
                                </span>
                                <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                                  ·
                                </span>
                                <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                                  {verse.book} {verse.chapter}:{verse.verse}
                                </span>
                              </>
                            ) : (
                              <span>
                                {verse.book} — Chapter {verse.chapter}
                              </span>
                            )}
                          </div>
                          <div
                            dir="rtl"
                            className={`${studyFontClass} text-base text-[#9A6B26] dark:text-[#E2B365]`}
                          >
                            {parshaBoundary && aliyahBoundary
                              ? `פָּרָשַׁת ${parshaBoundary.hebrewName} · ${aliyahBoundary.hebrewLabel}`
                              : parshaBoundary
                                ? `פָּרָשַׁת ${parshaBoundary.hebrewName}`
                                : aliyahBoundary
                                  ? `${aliyahBoundary.hebrewLabel} · פרק ${toSimpleHebrewChapter(verse.chapter)}`
                                  : `פרק ${toSimpleHebrewChapter(verse.chapter)}`}
                          </div>
                        </div>
                      )}

                      <div
                        id={`verse-row-${verse.streamIndex}`}
                        dir="ltr"
                        onClick={() => selectStreamItem(verse)}
                        className={`group/verse grid cursor-pointer grid-cols-1 transition-colors md:grid-cols-[1fr_auto_1fr] ${
                          highlightTier === 'review'
                            ? `${settings.hideVerseBoxes ? 'rounded-md' : ''} bg-[#9A6B26]/[0.09] ring-1 ring-inset ring-[#9A6B26]/30 hover:bg-[#9A6B26]/[0.13] dark:bg-[#E2B365]/[0.12] dark:ring-[#E2B365]/35 dark:hover:bg-[#E2B365]/[0.16]`
                            : highlightTier === 'high-learning'
                              ? `${settings.hideVerseBoxes ? 'rounded-md' : ''} bg-[#1E3A8A]/[0.09] ring-1 ring-inset ring-[#1E3A8A]/28 hover:bg-[#1E3A8A]/[0.13] dark:bg-[#60A5FA]/[0.14] dark:ring-[#60A5FA]/35 dark:hover:bg-[#60A5FA]/[0.18]`
                              : highlightTier === 'learning'
                                ? `${settings.hideVerseBoxes ? 'rounded-md' : ''} bg-[#1E3A8A]/[0.05] ring-1 ring-inset ring-[#1E3A8A]/18 hover:bg-[#1E3A8A]/[0.08] dark:bg-[#60A5FA]/[0.08] dark:ring-[#60A5FA]/22 dark:hover:bg-[#60A5FA]/[0.12]`
                                : isActiveVerse
                                  ? settings.hideVerseBoxes
                                    ? 'rounded-md bg-[#1E3A8A]/[0.035] dark:bg-[#60A5FA]/[0.05]'
                                    : 'bg-[#1E3A8A]/[0.04] dark:bg-[#60A5FA]/[0.06]'
                                  : settings.hideVerseBoxes
                                    ? 'rounded-md hover:bg-[#F3EDE1]/45 dark:hover:bg-[#26231F]/35'
                                    : 'hover:bg-[#FAF7F0] dark:hover:bg-[#26231F]/40'
                        }`}
                      >
                        {/* Explicit non-hue status caption bar when verse is highlighted for Review or Learning */}
                        {highlightTier && (
                          <div
                            className={`flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] md:col-span-3 ${colPaddingX}`}
                          >
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              {highlightTier === 'review' ? (
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                                  <Flag className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                                  <span>Flagged for Review</span>
                                </span>
                              ) : highlightTier === 'high-learning' ? (
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] dark:text-[#93C5FD]">
                                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>High-Focus Learning</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] dark:text-[#93C5FD]">
                                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>Learning</span>
                                </span>
                              )}
                              <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                                ·
                              </span>
                              <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                                {verse.chapter}:{verse.verse}
                                {vPracticeCount > 0 ? ` · ${vPracticeCount} ${t.studio.reps}` : ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {highlightTier !== 'review' && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSetMastery(verse.verseKey, 'review');
                                  }}
                                  className="text-[11px] font-medium text-[#854D0E] hover:underline whitespace-nowrap dark:text-[#FCD34D]"
                                >
                                  Flag Review
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSetMastery(verse.verseKey, 'mastered');
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#166534] hover:underline whitespace-nowrap dark:text-[#86EFAC]"
                              >
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                <span>Mark Mastered</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Mobile-only compact verse metadata bar */}
                        <div
                          className={`flex items-center justify-between pt-2 text-[11px] text-[#696054] md:hidden dark:text-[#A69C8E] ${colPaddingX}`}
                        >
                          <span className="font-mono-tabular font-semibold">
                            {verse.chapter}:{verse.verse} ({toHebrewNumeral(verse.verse)})
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePinVerse(buildPinDraftForVerse(verse));
                              }}
                              aria-pressed={isVersePinned}
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                                isVersePinned
                                  ? 'bg-[#9A6B26]/14 text-[#854D0E] dark:bg-[#E2B365]/20 dark:text-[#FCD34D]'
                                  : 'text-[#696054] hover:text-[#1E3A8A] dark:text-[#A69C8E] dark:hover:text-[#60A5FA]'
                              }`}
                            >
                              <Pin
                                className={`h-3 w-3 ${isVersePinned ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                              <span>{isVersePinned ? 'Pinned' : 'Pin'}</span>
                            </button>
                            {vMastery === 'mastered' && (
                              <span className="inline-flex items-center gap-1 text-[#166534] dark:text-[#86EFAC]">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                <span>Mastered</span>
                              </span>
                            )}
                            {vMastery === 'review' && !highlightTier && (
                              <span className="inline-flex items-center gap-1 text-[#854D0E] dark:text-[#FCD34D]">
                                <Flag className="h-3 w-3 fill-current" aria-hidden="true" />
                                <span>Review</span>
                              </span>
                            )}
                            {vMastery === 'learning' && !highlightTier && (
                              <span className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-[#93C5FD]">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                <span>Learning</span>
                              </span>
                            )}
                            {vMastery === 'not_started' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleQuickToggleReview(verse.verseKey);
                                }}
                                className="inline-flex items-center gap-1 text-[#696054] hover:text-[#854D0E] dark:text-[#A69C8E] dark:hover:text-[#FCD34D]"
                              >
                                <Flag className="h-3 w-3" aria-hidden="true" />
                                <span>Flag</span>
                              </button>
                            )}
                            {settings.veilStudyColumn && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPeekedVerseIdx((prev) =>
                                    prev === verse.streamIndex ? null : verse.streamIndex
                                  );
                                }}
                                className="text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
                              >
                                {peekedVerseIdx === verse.streamIndex ? 'Re-veil' : 'Peek'}
                              </button>
                            )}
                          </div>
                        </div>

                        {settings.swapTikkunColumns ? (
                          <>
                            {scrollColumn}
                            {centerSpine}
                            {studyColumn}
                          </>
                        ) : (
                          <>
                            {studyColumn}
                            {centerSpine}
                            {scrollColumn}
                          </>
                        )}

                        {settings.showEnglish && verse.english && !isVeiled && (
                          <p
                            dir="ltr"
                            className={`pb-2 text-xs leading-relaxed text-[#696054] md:col-span-3 dark:text-[#A69C8E] ${colPaddingX}`}
                          >
                            <span className="mr-1.5 font-mono-tabular text-[11px] font-semibold">
                              {verse.chapter}:{verse.verse}
                            </span>
                            {verse.english}
                          </p>
                        )}

                        {verseNotes[verse.verseKey]?.trim() && (
                          <p
                            dir="ltr"
                            className={`flex items-start gap-1.5 pb-2 text-xs leading-relaxed text-[#854D0E] md:col-span-3 dark:text-[#FCD34D] ${colPaddingX}`}
                          >
                            <StickyNote
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6B26] dark:text-[#E2B365]"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="font-semibold">Note: </strong>
                              {verseNotes[verse.verseKey]}
                            </span>
                          </p>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Infinite Scroll Sentinel & Footer Status */}
              {settings.infiniteScroll && (
                <div
                  ref={loadMoreSentinelRef}
                  className={`flex flex-col items-center justify-center gap-2 py-6 text-center text-xs text-[#696054] dark:text-[#A69C8E] ${
                    settings.hideVerseBoxes
                      ? 'border-t border-[#E4DCCB]/60 dark:border-[#332E27]/60'
                      : 'border-t border-[#E4DCCB] bg-[#FAF7F0]/50 dark:border-[#332E27] dark:bg-[#141311]/50'
                  }`}
                >
                  {isLoadingNextChunk ? (
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span>Loading next Torah chapter offline...</span>
                    </div>
                  ) : reachedEndOfTorah ? (
                    <div className="space-y-2">
                      <div className={`${studyFontClass} text-lg text-[#9A6B26] dark:text-[#E2B365]`}>
                        חֲזַק חֲזַק וְנִתְחַזֵּק
                      </div>
                      <p>Reached the end of Sefer Devarim (Deuteronomy 34:12).</p>
                      <button
                        type="button"
                        onClick={() => void handleRestartFromBereshit()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#60A5FA]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Begin Again from Bereshit 1:1</span>
                      </button>
                    </div>
                  ) : effectiveRenderedCount < streamItems.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRenderedCount((prev) => Math.min(streamItems.length, prev + 36))
                      }
                      className="rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]"
                    >
                      Show More Verses ({streamItems.length - effectiveRenderedCount} remaining in selection)
                    </button>
                  ) : canInfiniteExtend ? (
                    <button
                      type="button"
                      onClick={() => void loadNextChunk()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#60A5FA]"
                    >
                      <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Continue to Next Torah Chapter</span>
                    </button>
                  ) : rangeLimit ? (
                    <button
                      type="button"
                      onClick={onClearRangeLimit}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#60A5FA]"
                    >
                      <InfinityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Clear Verse Range to Continue Infinite Torah Scroll</span>
                    </button>
                  ) : null}
                </div>
              )}
            </section>
            <ReadingMinimapRail
              readingId={activeReading.id}
              verses={streamItems}
              startOffset={0}
              currentVerseIndex={activeStreamIdx}
              progressMap={progress}
              pinnedVerseIds={pinnedIdSet}
              aliyahMarkers={minimapAliyahMarkers}
              onJumpToVerse={(streamIdx) => {
                const target = streamItems[streamIdx];
                if (!target) return;
                if (settings.infiniteScroll && streamIdx >= effectiveRenderedCount) {
                  setRenderedCount(Math.min(streamItems.length, streamIdx + 24));
                }
                selectStreamItem(target);
                window.setTimeout(() => scrollStreamVerseIntoView(streamIdx), 50);
              }}
            />
            </div>
          ) : settings.layoutMode === 'column' ? (
            /* FULL SEFER TORAH COLUMN (42-LINE AMUD) VIEW */
            <SeferTorahColumnView
              activeReading={activeReading}
              activeVerseIndex={activeVerseIndex}
              rangeLimit={rangeLimit}
              settings={settings}
              progress={progress}
              onSelectVerseIndex={(verseIdx) => {
                setSelectedAppendedIndex(null);
                onSelectVerseIndex(verseIdx);
              }}
              onClickWordInReading={(verseIdx, wordIdx) => {
                setSelectedAppendedIndex(null);
                onSelectVerseIndex(verseIdx);
                const verseObj = activeReading.verses[verseIdx];
                if (!verseObj) return;
                const parsed = parseHebrewVerse(verseObj.hebrew);
                const targetWord = parsed[wordIdx];
                if (!targetWord) return;
                setSelectedWordIndex(targetWord.index);
                if (targetWord.primaryTropeId) {
                  tropeAudio.playTrope(targetWord.primaryTropeId, {
                    tempo: settings.tempo,
                    register: settings.vocalRegister,
                    nusach: settings.nusach,
                  });
                }
              }}
            />
          ) : (
            /* VERSE-BY-VERSE FOCUS VIEW */
            (() => {
              const focusHighlightTier = getVerseHighlightTier(currentVerseKey);
              const focusReps = progress[currentVerseKey]?.practiceCount ?? 0;
              const focusContainerClass = settings.hideVerseBoxes
                ? focusHighlightTier === 'review'
                  ? 'rounded-xl bg-[#9A6B26]/[0.09] p-4 ring-1 ring-inset ring-[#9A6B26]/30 dark:bg-[#E2B365]/[0.12] dark:ring-[#E2B365]/35'
                  : focusHighlightTier === 'high-learning'
                    ? 'rounded-xl bg-[#1E3A8A]/[0.09] p-4 ring-1 ring-inset ring-[#1E3A8A]/28 dark:bg-[#60A5FA]/[0.14] dark:ring-[#60A5FA]/35'
                    : focusHighlightTier === 'learning'
                      ? 'rounded-xl bg-[#1E3A8A]/[0.05] p-4 ring-1 ring-inset ring-[#1E3A8A]/18 dark:bg-[#60A5FA]/[0.08] dark:ring-[#60A5FA]/22'
                      : 'py-2'
                : focusHighlightTier === 'review'
                  ? 'rounded-xl border border-[#9A6B26]/45 bg-[#FDF7EA] p-6 sm:p-8 dark:border-[#E2B365]/45 dark:bg-[#231D13]'
                  : focusHighlightTier === 'high-learning'
                    ? 'rounded-xl border border-[#1E3A8A]/40 bg-[#F0F5FE] p-6 sm:p-8 dark:border-[#60A5FA]/45 dark:bg-[#161F30]'
                    : focusHighlightTier === 'learning'
                      ? 'rounded-xl border border-[#1E3A8A]/25 bg-[#F6F9FE] p-6 sm:p-8 dark:border-[#60A5FA]/30 dark:bg-[#151B27]'
                      : `rounded-xl border p-6 sm:p-8 ${activePaperSurface.stageClasses}`;

              return (
            <section className="space-y-5">
              {/* Main Verse Stage */}
              <div className={focusContainerClass}>
                {/* Highlighted Status Banner in Focus View */}
                {focusHighlightTier && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCB]/80 pb-2.5 text-xs dark:border-[#332E27]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {focusHighlightTier === 'review' ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                          <Flag className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                          <span>Flagged for Review</span>
                        </span>
                      ) : focusHighlightTier === 'high-learning' ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] dark:text-[#93C5FD]">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>High-Focus Learning</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A] dark:text-[#93C5FD]">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Learning</span>
                        </span>
                      )}
                      {focusReps > 0 && (
                        <>
                          <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                            ·
                          </span>
                          <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                            {focusReps} {t.studio.reps}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {highlightedStreamIndices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => jumpToHighlightedVerse(1)}
                          className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline whitespace-nowrap dark:text-[#60A5FA]"
                        >
                          <span>Next Highlighted</span>
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSetMastery(currentVerseKey, 'mastered')}
                        className="inline-flex items-center gap-1 font-medium text-[#166534] hover:underline whitespace-nowrap dark:text-[#86EFAC]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Mastered</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Verse Navigation Bar */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCB] pb-4 dark:border-[#332E27]">
                  <div>
                    <h1 className="font-display text-xl font-semibold text-[#1C1917] sm:text-2xl dark:text-[#F2ECE1]">
                      {currentVerse.baseVerseIdx === null
                        ? `${currentVerse.book} — Chapter ${currentVerse.chapter}`
                        : activeReading.title}
                    </h1>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#696054] dark:text-[#A69C8E]">
                      <span className="font-mono-tabular font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                        {currentVerse.book} {currentVerse.chapter}:{currentVerse.verse} ({toHebrewNumeral(currentVerse.verse)})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        Verse {activeStreamIdx + 1} of {streamItems.length}
                      </span>
                      {currentVerse.parshaBreak && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            Ends with {currentVerse.parshaBreak === 'petucha' ? 'Petucha {פ}' : 'Setuma {ס}'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          highlightMasteryVerses: !settings.highlightMasteryVerses,
                        })
                      }
                      aria-pressed={settings.highlightMasteryVerses}
                      title="Toggle highlights for Learning and Needs Review verses (Shortcut: H)"
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.highlightMasteryVerses
                          ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/45 dark:bg-[#E2B365]/16 dark:text-[#FCD34D]'
                          : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                      }`}
                    >
                      <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Highlights</span>
                    </button>

                    {settings.highlightMasteryVerses && highlightedStreamIndices.length > 0 && !focusHighlightTier && (
                      <button
                        type="button"
                        onClick={() => jumpToHighlightedVerse(1)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                      >
                        <Flag className="h-3.5 w-3.5 text-[#854D0E] dark:text-[#FCD34D]" aria-hidden="true" />
                        <span>Next Flagged</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onTogglePinVerse(buildPinDraftForVerse(currentVerse))}
                      aria-pressed={isCurrentVersePinned}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        isCurrentVersePinned
                          ? 'border-[#9A6B26]/55 bg-[#9A6B26]/14 text-[#854D0E] dark:border-[#E2B365]/55 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                          : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                      }`}
                    >
                      <Pin
                        className={`h-3.5 w-3.5 ${isCurrentVersePinned ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{isCurrentVersePinned ? 'Pinned' : 'Pin Verse'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ hideVerseBoxes: !settings.hideVerseBoxes })
                      }
                      aria-pressed={settings.hideVerseBoxes}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.hideVerseBoxes
                          ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                          : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                      }`}
                    >
                      <AlignJustify className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{settings.hideVerseBoxes ? 'Show Boxes' : 'Remove Boxes'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={activeStreamIdx <= 0}
                      onClick={() => {
                        if (activeStreamIdx > 0) {
                          selectStreamItem(streamItems[activeStreamIdx - 1]);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>

                    <label htmlFor="focus-verse-jump" className="sr-only">
                      Jump to verse
                    </label>
                    <select
                      id="focus-verse-jump"
                      value={activeStreamIdx}
                      onChange={(e) => {
                        const target = streamItems[Number(e.target.value)];
                        if (target) selectStreamItem(target);
                      }}
                      className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                    >
                      {streamItems.map((v) => {
                        const st = progress[v.verseKey]?.status;
                        const marker =
                          st === 'review'
                            ? ' ⚑'
                            : st === 'learning'
                              ? ' ◷'
                              : st === 'mastered'
                                ? ' ✓'
                                : '';
                        return (
                          <option key={`${v.verseKey}-${v.streamIndex}`} value={v.streamIndex}>
                            {v.chapter}:{v.verse}
                            {marker}
                          </option>
                        );
                      })}
                    </select>

                    <button
                      type="button"
                      disabled={
                        activeStreamIdx >= streamItems.length - 1 &&
                        (!canInfiniteExtend || reachedEndOfTorah || isLoadingNextChunk)
                      }
                      onClick={() => void handleAdvanceFocusVerse()}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Aliyot Quick-Jump Bar in Verse Focus Mode */}
                {settings.showAliyot && parshaContext?.parsha.aliyot && parshaContext.parsha.aliyot.length > 0 && (
                  <div className="mb-5 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="mr-1 font-semibold text-[#696054] dark:text-[#A69C8E]">
                      Aliyot:
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSelectAliyah(null)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        parshaContext.activeAliyahIndex === null
                          ? 'border-[#1E3A8A]/45 bg-[#1E3A8A]/10 text-[#1E3A8A] dark:border-[#60A5FA]/45 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                          : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
                      }`}
                    >
                      Full
                    </button>
                    {parshaContext.parsha.aliyot.map((al, idx) => (
                      <button
                        key={al.ref}
                        type="button"
                        title={`${al.label} (${al.ref})`}
                        onClick={() => void handleSelectAliyah(idx)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          activeAliyahIndex === idx
                            ? 'border-[#9A6B26]/60 bg-[#9A6B26]/14 text-[#854D0E] dark:border-[#E2B365]/55 dark:bg-[#E2B365]/20 dark:text-[#FCD34D]'
                            : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]'
                        }`}
                      >
                        <span className="font-mono-tabular">{idx + 1}</span>
                        <span dir="rtl" className="font-hebrew-study-classic text-xs leading-none">
                          {al.hebrewLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Practice Mode Contextual Instruction */}
                {settings.practiceMode === 'scroll' && (
                  <p className="mb-4 text-xs text-[#696054] dark:text-[#A69C8E]">
                    Sefer Torah Test Mode: Vowels and cantillation marks are hidden. Click any word to briefly peek its vowels, trope mark, and melody.
                  </p>
                )}

                {/* Interactive Hebrew Stage: Grouped Clauses, Unboxed Continuous Text, or Unified Scroll Line */}
                {settings.practiceMode === 'scroll' ? (
                  <div
                    dir="rtl"
                    style={{ fontSize: `${hebrewFontPx}px`, ...hebrewTypoStyle }}
                    className={`${scrollFontClass} flex flex-wrap gap-x-3 gap-y-3 ${
                      settings.hideVerseBoxes
                        ? 'py-2'
                        : 'rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] p-6 dark:border-[#332E27] dark:bg-[#141311]'
                    }`}
                  >
                    {parsedCurrentWords.map((word) => {
                      const isWordPlaying = playingWordIndex === word.index;
                      const isWordSelected = selectedWordIndex === word.index;
                      const isYadRevealed = yadMode && yadWordIndex === word.index;
                      const isPeeked =
                        isYadRevealed ||
                        peekedWordKey === `${currentVerse.streamIndex}:${word.index}`;
                      return (
                        <button
                          key={word.index}
                          type="button"
                          onClick={(e) => handleWordClick(currentVerse, word, e.currentTarget)}
                          className={`rounded-lg px-2 py-1 transition-all ${
                            isPeeked
                              ? `${studyFontClass} bg-[#1E3A8A]/12 text-[#1E3A8A] ring-1 ring-[#1E3A8A]/40 dark:bg-[#60A5FA]/20 dark:text-[#93C5FD]`
                              : 'text-[#1C1917] hover:bg-[#F3EDE1] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                          } ${
                            isYadRevealed || isWordPlaying
                              ? 'ring-2 ring-[#1E3A8A] dark:ring-[#60A5FA]'
                              : isWordSelected
                                ? 'bg-[#9A6B26]/14 dark:bg-[#E2B365]/18'
                                : ''
                          }`}
                        >
                          {isPeeked ? (
                            <HebrewRichWord
                              text={word.full}
                              showIshMatzliach={settings.ishMatzliachMarks}
                              highlightBegedkefet={settings.highlightBegedkefet}
                              highContrastNikud={settings.clearNikud}
                              nikudContrastStyle={settings.nikudContrastStyle}
                              clusterTrackingEm={settings.hebrewTracking}
                            />
                          ) : (
                            word.scroll
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : settings.hideVerseBoxes ? (
                  /* Boxless continuous RTL flow in Verse Focus mode */
                  <div
                    dir="rtl"
                    style={{ fontSize: `${hebrewFontPx}px`, ...hebrewTypoStyle }}
                    className={`${studyFontClass} flex flex-wrap items-baseline gap-x-2.5 gap-y-1 py-2`}
                  >
                    {parsedCurrentWords.map((word) => {
                      const isWordPlaying = playingWordIndex === word.index;
                      const isWordSelected = selectedWordIndex === word.index;
                      const isYadRevealed = yadMode && yadWordIndex === word.index;
                      const isYadHidden = yadMode && !isYadRevealed;
                      const displayStr = isYadRevealed
                        ? word.full
                        : isYadHidden
                          ? word.scroll
                          : formatWordForMode(word, settings.practiceMode);
                      const showIshOnWord =
                        settings.ishMatzliachMarks &&
                        !isYadHidden &&
                        (isYadRevealed ||
                          settings.practiceMode === 'full' ||
                          settings.practiceMode === 'vowels');
                      return (
                        <button
                          key={word.index}
                          type="button"
                          onClick={(e) => handleWordClick(currentVerse, word, e.currentTarget)}
                          className={`rounded-md px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                            isYadHidden ? `${scrollFontClass} opacity-65` : getWordToneClass(word, isDark)
                          } ${
                            isYadRevealed
                              ? 'bg-[#1E3A8A]/14 ring-2 ring-[#1E3A8A] dark:bg-[#60A5FA]/24 dark:ring-[#60A5FA]'
                              : isWordPlaying
                                ? 'bg-[#1E3A8A]/20 ring-1 ring-[#1E3A8A] dark:bg-[#60A5FA]/30 dark:ring-[#60A5FA]'
                                : isWordSelected
                                  ? 'bg-[#9A6B26]/14 dark:bg-[#E2B365]/20'
                                  : 'hover:bg-[#F3EDE1] dark:hover:bg-[#26231F]'
                          }`}
                        >
                          <HebrewRichWord
                            text={displayStr}
                            showIshMatzliach={showIshOnWord}
                            highlightBegedkefet={
                              settings.highlightBegedkefet &&
                              !isYadHidden &&
                              (isYadRevealed ||
                                settings.practiceMode === 'full' ||
                                settings.practiceMode === 'vowels')
                            }
                            highContrastNikud={
                              settings.clearNikud &&
                              !isYadHidden &&
                              (isYadRevealed || settings.practiceMode !== 'scroll')
                            }
                            nikudContrastStyle={settings.nikudContrastStyle}
                            clusterTrackingEm={settings.hebrewTracking}
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div dir="rtl" className="flex flex-wrap gap-3">
                    {clauses.map((clause) => {
                      const endingTrope = clause.endingTropeId
                        ? TROPE_BY_ID[clause.endingTropeId]
                        : null;
                      const famMeta = clause.endingFamily
                        ? TROPE_FAMILY_META[clause.endingFamily]
                        : TROPE_FAMILY_META.servant;

                      return (
                        <div
                          key={clause.id}
                          className={`flex flex-col justify-between rounded-xl border px-4 py-3 ${
                            settings.colorCodeTropes
                              ? `${isDark ? famMeta.darkBg : famMeta.lightBg} ${
                                  isDark ? famMeta.darkBorder : famMeta.lightBorder
                                }`
                              : 'border-[#E4DCCB] bg-[#FAF7F0] dark:border-[#332E27] dark:bg-[#141311]'
                          }`}
                        >
                          <div
                            style={{ fontSize: `${hebrewFontPx}px`, ...hebrewTypoStyle }}
                            className={`${studyFontClass} flex flex-wrap items-baseline gap-x-2 gap-y-1`}
                          >
                            {clause.words.map((word) => {
                              const isWordPlaying = playingWordIndex === word.index;
                              const isWordSelected = selectedWordIndex === word.index;
                              const isYadRevealed = yadMode && yadWordIndex === word.index;
                              const isYadHidden = yadMode && !isYadRevealed;
                              const displayStr = isYadRevealed
                                ? word.full
                                : isYadHidden
                                  ? word.scroll
                                  : formatWordForMode(word, settings.practiceMode);
                              const showIshOnWord =
                                settings.ishMatzliachMarks &&
                                !isYadHidden &&
                                (isYadRevealed ||
                                  settings.practiceMode === 'full' ||
                                  settings.practiceMode === 'vowels');
                              return (
                                <button
                                  key={word.index}
                                  type="button"
                                  onClick={(e) => handleWordClick(currentVerse, word, e.currentTarget)}
                                  className={`rounded-md px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                                    isYadHidden
                                      ? `${scrollFontClass} opacity-65`
                                      : getWordToneClass(word, isDark)
                                  } ${
                                    isYadRevealed
                                      ? 'bg-[#1E3A8A]/14 ring-2 ring-[#1E3A8A] dark:bg-[#60A5FA]/24 dark:ring-[#60A5FA]'
                                      : isWordPlaying
                                        ? 'bg-[#1E3A8A]/20 ring-1 ring-[#1E3A8A] dark:bg-[#60A5FA]/30 dark:ring-[#60A5FA]'
                                        : isWordSelected
                                          ? 'bg-[#FFFFFF]/80 ring-1 ring-[#9A6B26]/50 dark:bg-[#26231F] dark:ring-[#E2B365]/60'
                                          : 'hover:bg-[#FFFFFF]/70 dark:hover:bg-[#26231F]/80'
                                  }`}
                                >
                                  <HebrewRichWord
                                    text={displayStr}
                                    showIshMatzliach={showIshOnWord}
                                    highlightBegedkefet={
                                      settings.highlightBegedkefet &&
                                      !isYadHidden &&
                                      (isYadRevealed ||
                                        settings.practiceMode === 'full' ||
                                        settings.practiceMode === 'vowels')
                                    }
                                    highContrastNikud={
                                      settings.clearNikud &&
                                      !isYadHidden &&
                                      (isYadRevealed || settings.practiceMode !== 'scroll')
                                    }
                                    nikudContrastStyle={settings.nikudContrastStyle}
                                    clusterTrackingEm={settings.hebrewTracking}
                                  />
                                </button>
                              );
                            })}
                          </div>

                          {/* Clause Ending Trope Footnote */}
                          {endingTrope && settings.practiceMode !== 'vowels' && (
                            <div
                              dir="ltr"
                              className="mt-2 flex items-center justify-end gap-1.5 text-[11px] text-[#696054] dark:text-[#A69C8E]"
                            >
                              <span>{endingTrope.familyGlyph}</span>
                              <span className="font-medium">{endingTrope.ashkenazName}</span>
                              <span aria-hidden="true">·</span>
                              <span>{endingTrope.pauseStrength}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* English Translation Toggle & Line */}
                {currentVerse.english && (
                  <div className="mt-5 flex items-start justify-between gap-4 border-t border-[#E4DCCB] pt-4 dark:border-[#332E27]">
                    {settings.showEnglish ? (
                      <p className="text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                        {currentVerse.english}
                      </p>
                    ) : (
                      <p className="text-xs italic text-[#696054] dark:text-[#A69C8E]">
                        English translation hidden for focused Hebrew reading
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showEnglish: !settings.showEnglish })}
                      className="text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 dark:text-[#60A5FA]"
                    >
                      {settings.showEnglish ? 'Hide English' : 'Show English'}
                    </button>
                  </div>
                )}

                {/* Live RTL Melodic Contour */}
                <div className="mt-6">
                  <VerseContour
                    words={parsedCurrentWords}
                    activeWordIndex={playingWordIndex}
                    selectedWordIndex={selectedWordIndex}
                    isDark={isDark}
                    onSelectWord={(idx) => {
                      const w = parsedCurrentWords[idx];
                      if (w) handleWordClick(currentVerse, w);
                    }}
                  />
                </div>
              </div>

              {/* Beginner & Chabad Reading Commentary */}
              {currentVerse.chabadNote && (
                <div
                  className={
                    settings.hideVerseBoxes
                      ? 'border-t border-[#E4DCCB] pt-4 dark:border-[#332E27]'
                      : 'rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]'
                  }
                >
                  <h2 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    Ashkenazic &amp; Chabad Verse Guidance
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                    {currentVerse.chabadNote}
                  </p>
                </div>
              )}

              {verseNotes[currentVerseKey]?.trim() && (
                <div
                  className={
                    settings.hideVerseBoxes
                      ? 'border-t border-[#E4DCCB] pt-4 dark:border-[#332E27]'
                      : 'rounded-xl border border-[#9A6B26]/35 bg-[#9A6B26]/6 p-4 dark:border-[#E2B365]/35 dark:bg-[#E2B365]/10'
                  }
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                    <StickyNote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Personal Study Note ({currentVerse.chapter}:{currentVerse.verse})</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]">
                    {verseNotes[currentVerseKey]}
                  </p>
                </div>
              )}

              {/* Compact Sefer Torah Scroll Strip underneath Focus Stage for comparison */}
              {settings.practiceMode !== 'scroll' && (
                <div
                  className={
                    settings.hideVerseBoxes
                      ? 'border-t border-[#E4DCCB] pt-4 dark:border-[#332E27]'
                      : 'rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] p-5 dark:border-[#332E27] dark:bg-[#141311]'
                  }
                >
                  <div className="mb-2 flex items-center justify-between text-xs text-[#696054] dark:text-[#A69C8E]">
                    <span>
                      Unvocalized Sefer Torah Preview ({settings.useStamFont ? 'Stam' : 'Classic'})
                    </span>
                    <span className={`${scrollFontClass} text-sm`} dir="rtl">
                      כתיב ספר תורה
                    </span>
                  </div>
                  <div
                    dir="rtl"
                    style={{
                      fontSize: `${Math.round(hebrewFontPx * 0.92)}px`,
                      ...hebrewTypoStyle,
                      textAlign: settings.justifyTikkun ? 'justify' : 'right',
                      textAlignLast: 'right',
                    }}
                    className={`${scrollFontClass} text-[#1C1917] dark:text-[#F2ECE1]`}
                  >
                    {stripToScroll(currentVerse.hebrew)}
                  </div>
                </div>
              )}
            </section>
              );
            })()
          )}
        </div>

        {/* Control & Concept Deck (Right 4 Columns — hidden in Zen Mode) */}
        {!zenMode && <div className="lg:col-span-4">{renderControlDeck()}</div>}
      </div>

      {/* Floating Bottom Zen / Bimah Control Dock */}
      {zenMode && (
        <div
          role="toolbar"
          aria-label="Zen reading controls"
          className="fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#D8CCB7] bg-[#FFFFFF]/95 px-3 py-2 shadow-2xl backdrop-blur-md dark:border-[#3D362C] dark:bg-[#191714]/95"
        >
          <button
            type="button"
            onClick={handleTogglePlayVerse}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap shrink-0 dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            {isPlayingVerse ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Play {currentVerse.chapter}:{currentVerse.verse}</span>
              </>
            )}
          </button>

          <div className="inline-flex items-center rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] dark:border-[#332E27] dark:bg-[#141311]">
            <button
              type="button"
              onClick={() => void stepVerseByKeyboard(-1)}
              aria-label="Previous verse"
              className="p-1.5 text-[#1C1917] hover:bg-[#F3EDE1] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="border-x border-[#E4DCCB] px-2 font-mono-tabular text-[11px] text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
              {activeStreamIdx + 1}/{streamItems.length}
            </span>
            <button
              type="button"
              onClick={() => void stepVerseByKeyboard(1)}
              aria-label="Next verse"
              className="p-1.5 text-[#1C1917] hover:bg-[#F3EDE1] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setYadMode((prev) => {
                const next = !prev;
                if (next) setYadWordIndex(0);
                return next;
              });
            }}
            aria-pressed={yadMode}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              yadMode
                ? 'border-[#1E3A8A] bg-[#1E3A8A]/12 text-[#1E3A8A] dark:border-[#60A5FA] dark:bg-[#60A5FA]/18 dark:text-[#93C5FD]'
                : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
            }`}
          >
            <Pointer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Yad</span>
          </button>

          <div
            dir="ltr"
            className="inline-flex items-center rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] dark:border-[#332E27] dark:bg-[#141311]"
          >
            <button
              type="button"
              aria-label="Decrease text size"
              onClick={() => handleDynamicScaleChange(settings.hebrewFontScale - 0.1)}
              className="px-2 py-1 text-xs font-semibold text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
            >
              A-
            </button>
            <button
              type="button"
              aria-label="Increase text size"
              onClick={() => handleDynamicScaleChange(settings.hebrewFontScale + 0.1)}
              className="border-l border-[#E4DCCB] px-2 py-1 text-xs font-semibold text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
            >
              A+
            </button>
          </div>

          {wakeLock.isSupported && (
            <button
              type="button"
              onClick={() => void wakeLock.toggle()}
              aria-pressed={wakeLock.isActive}
              title="Keep screen awake"
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                wakeLock.isActive
                  ? 'border-[#166534]/50 bg-[#166534]/12 text-[#166534] dark:border-[#4ADE80]/50 dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]'
                  : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{wakeLock.isActive ? 'Awake' : 'Wake'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowBlessingsModal(true)}
            title="Torah Reading Blessings & Bimah Reference"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
          >
            <ScrollText className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
            <span>Blessings</span>
          </button>

          <button
            type="button"
            onClick={() => setZenMode(false)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exit Zen</span>
          </button>
        </div>
      )}

      {/* Inline Anchored Word Popover Inspector */}
      {wordPopover && (
        <InlineWordPopover
          word={wordPopover.word}
          anchor={wordPopover.anchor}
          readingBook={wordPopover.item.book}
          chapter={wordPopover.item.chapter}
          verse={wordPopover.item.verse}
          scrollFont={settings.scrollFont}
          clearNikud={settings.clearNikud}
          nikudContrastStyle={settings.nikudContrastStyle}
          ishMatzliachMarks={settings.ishMatzliachMarks}
          highlightBegedkefet={settings.highlightBegedkefet}
          nusach={settings.nusach}
          vocalRegister={settings.vocalRegister}
          verseStatus={progress[wordPopover.item.verseKey]?.status ?? 'not_started'}
          isPinned={pinnedIdSet.has(getPinIdForStreamVerse(wordPopover.item))}
          onPlayWord={(w) => {
            setPlayingWordIndex(w.index);
            tropeAudio.playWord(w, {
              tempo: settings.tempo,
              register: settings.vocalRegister,
              nusach: settings.nusach,
              onComplete: () => setPlayingWordIndex(null),
            });
          }}
          onSetVerseStatus={(status) => onSetMastery(wordPopover.item.verseKey, status)}
          onTogglePin={() => onTogglePinVerse(buildPinDraftForVerse(wordPopover.item))}
          onClose={() => setWordPopover(null)}
        />
      )}

      {/* Save Practice Session Modal */}
      {showSaveSessionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-session-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 shadow-xl dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="save-session-modal-title"
                  className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
                >
                  Save Reusable Practice Session
                </h2>
                <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                  Saves your current layout, guidance preset, tempo, and verse range for daily repetition.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveSessionModal(false)}
                aria-label="Close modal"
                className="rounded-md p-1 text-[#696054] hover:bg-[#F3EDE1] dark:text-[#A69C8E] dark:hover:bg-[#26231F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submitSaveSession} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="quick-session-name"
                  className="mb-1 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
                >
                  Session Name
                </label>
                <input
                  id="quick-session-name"
                  type="text"
                  required
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="e.g., Shabbat Morning Rishon Drill"
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="quick-session-start"
                    className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    Start Verse
                  </label>
                  <select
                    id="quick-session-start"
                    value={sessionStart}
                    onChange={(e) => setSessionStart(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    {activeReading.verses.map((v, i) => (
                      <option key={`${v.chapter}:${v.verse}`} value={i}>
                        {v.chapter}:{v.verse}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="quick-session-end"
                    className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    End Verse
                  </label>
                  <select
                    id="quick-session-end"
                    value={sessionEnd}
                    onChange={(e) => setSessionEnd(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    {activeReading.verses.map((v, i) => (
                      <option key={`${v.chapter}:${v.verse}`} value={i}>
                        {v.chapter}:{v.verse}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="quick-session-notes"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Personal Study Reminder (Optional)
                </label>
                <textarea
                  id="quick-session-notes"
                  rows={2}
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder="e.g., Watch Kamatz Katan and slow down on Zarko-Segol."
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSaveSessionModal(false)}
                  className="rounded-lg border border-[#E4DCCB] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
                >
                  Save Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <SettingsModal
        isOpen={showSettingsModal}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        onClose={() => setShowSettingsModal(false)}
      />
      <WholeTorahPickerModal
        isOpen={showWholeTorahModal}
        initialBrowseMode={wholeTorahInitialTab}
        activeReadingId={activeReading.id}
        currentParsha={currentParsha}
        favorites={favorites}
        onSelectReading={onOpenBuiltInTorah}
        onOpenHolidayReading={onOpenHolidayReading}
        onOpenFavorite={onOpenFavorite}
        onToggleFavorite={onToggleFavorite}
        onJumpToCurrentParsha={onJumpToCurrentParsha}
        onClose={() => setShowWholeTorahModal(false)}
      />
      <TorahTocDrawer
        isOpen={showTocDrawer}
        activeReading={activeReading}
        activeVerseIndex={activeVerseIndex}
        currentParsha={currentParsha}
        favorites={favorites}
        pinnedVerses={pinnedVerses}
        progress={progress}
        onJumpToVerseIndex={(verseIdx) => {
          setSelectedAppendedIndex(null);
          onSelectVerseIndex(verseIdx);
          if (settings.infiniteScroll && verseIdx >= effectiveRenderedCount - 4) {
            setRenderedCount((prev) =>
              Math.min(streamItems.length, Math.max(prev, verseIdx + 24))
            );
          }
          if (settings.layoutMode === 'tikkun') {
            window.setTimeout(() => scrollStreamVerseIntoView(verseIdx), 60);
          }
        }}
        onSelectReading={onOpenBuiltInTorah}
        onOpenHolidayReading={onOpenHolidayReading}
        onToggleFavorite={onToggleFavorite}
        onJumpToCurrentParsha={onJumpToCurrentParsha}
        onClose={() => setShowTocDrawer(false)}
      />
      <PinnedVersesDrawer
        isOpen={showPinnedDrawer}
        pinnedVerses={pinnedVerses}
        activeReadingId={activeReading.id}
        activeReadingTitle={activeReading.title}
        currentVerseRefLabel={`${currentVerse.book} ${currentVerse.chapter}:${currentVerse.verse}`}
        isCurrentVersePinned={isCurrentVersePinned}
        onPinCurrentVerse={() => onTogglePinVerse(buildPinDraftForVerse(currentVerse))}
        onJumpToPin={onJumpToPinnedVerse}
        onUpdatePinNote={onUpdatePinNote}
        onRemovePin={onRemovePinVerse}
        onClose={() => setShowPinnedDrawer(false)}
      />
      <TorahBlessingsModal
        isOpen={showBlessingsModal}
        onClose={() => setShowBlessingsModal(false)}
      />

      {shortcutToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-[#E4DCCB] bg-[#1C1917]/92 px-3.5 py-2 text-xs font-medium text-[#FAF7F0] shadow-xl backdrop-blur-xs dark:border-[#443D33] dark:bg-[#FAF7F0]/95 dark:text-[#1C1917]"
        >
          <kbd
            dir="ltr"
            className="rounded border border-white/25 bg-white/15 px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold dark:border-[#1C1917]/20 dark:bg-[#1C1917]/10"
          >
            {shortcutToast.key}
          </kbd>
          <span>{shortcutToast.label}</span>
        </div>
      )}
    </div>
  );
};
