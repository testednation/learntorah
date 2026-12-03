/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Mail, WifiOff } from 'lucide-react';
import { ContactFeedbackModal, FEEDBACK_EMAIL } from './components/ContactFeedbackForm';
import { ExportDeployView } from './components/ExportDeployView';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { HalachotView } from './components/HalachotView';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { LibraryView } from './components/LibraryView';
import { PracticeStudio } from './components/PracticeStudio';
import { PrintModal } from './components/PrintModal';
import { PrintTikkunSheet } from './components/PrintTikkunSheet';
import { PrintWholeTorahSheet } from './components/PrintWholeTorahSheet';
import { ProgressCsvExportModal } from './components/ProgressCsvExportModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SessionsView } from './components/SessionsView';
import { TikkunGeneratorView } from './components/TikkunGeneratorView';
import { TopNav } from './components/TopNav';
import { TropeGuideView } from './components/TropeGuideView';
import { PRELOADED_READINGS } from './data/preloadedReadings';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { I18nProvider } from './i18n/I18nContext';
import { TRANSLATIONS } from './i18n/translations';
import {
  AppSettings,
  AppView,
  FavoriteItem,
  MasteryStatus,
  PinnedVerse,
  PracticeLogEntry,
  PracticeSession,
  PrintConfig,
  TorahReading,
  VerseProgress,
} from './types/torah';
import {
  getCurrentWeeklyParshaInfo,
  loadCurrentWeeklyParshaReading,
} from './utils/currentParsha';
import { HolidayReadingEntry, loadHolidayTorahReading } from './utils/holidayReadings';
import {
  parseVerseKey,
  ProgressCsvReportType,
} from './utils/progressCsvExporter';
import {
  appendPracticeHistory,
  BackupPayload,
  calculateStreak,
  deleteCachedReading,
  getAllCachedReadings,
  loadActivityDays,
  loadAutosaveState,
  loadFavorites,
  loadPinnedVerses,
  loadPracticeHistory,
  loadProgress,
  loadSessions,
  loadSettings,
  loadVerseNotes,
  recordPracticeActivityToday,
  restoreBackupPayload,
  saveAutosaveState,
  saveCachedReading,
  saveFavorites,
  savePinnedVerses,
  saveProgress,
  saveSessions,
  saveSettings,
  saveVerseNotes,
} from './utils/storage';
import { parseShareAssignmentFromLocation } from './utils/shareLink';
import { SmartReviewItem } from './utils/spacedReview';
import { LoadedTorahExportBundle, TorahExportOptions } from './utils/torahExporter';
import { resolveBuiltInTorahId, warmupWholeTorahCache } from './utils/wholeTorah';

export default function App() {
  const isOnline = useOnlineStatus();

  const [activeView, setActiveView] = useState<AppView>('practice');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [calendarTick, setCalendarTick] = useState(0);

  // Keep Hebrew calendar, current Parsha, and Yom Tov readings fresh across midnight/Shabbat
  useEffect(() => {
    const refresh = () => setCalendarTick((n) => n + 1);
    const interval = window.setInterval(refresh, 5 * 60 * 1000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const currentParsha = useMemo(
    () => getCurrentWeeklyParshaInfo(new Date(), settings.israelSchedule),
    [settings.israelSchedule, calendarTick]
  );

  const [progress, setProgress] = useState<Record<string, VerseProgress>>(() => loadProgress());
  const [practiceHistory, setPracticeHistory] = useState<PracticeLogEntry[]>(() =>
    loadPracticeHistory()
  );
  const [sessions, setSessions] = useState<PracticeSession[]>(() => loadSessions());
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites());
  const [pinnedVerses, setPinnedVerses] = useState<PinnedVerse[]>(() => loadPinnedVerses());
  const [verseNotes, setVerseNotes] = useState<Record<string, string>>(() => loadVerseNotes());
  const [jumpScrollNonce, setJumpScrollNonce] = useState(0);
  const [activityDays, setActivityDays] = useState<string[]>(() => loadActivityDays());
  const [cachedReadings, setCachedReadings] = useState<TorahReading[]>([]);
  const [openedTorahReadings, setOpenedTorahReadings] = useState<TorahReading[]>([]);

  const [activeReadingId, setActiveReadingId] = useState<string>(PRELOADED_READINGS[0].id);
  const [activeVerseIndex, setActiveVerseIndex] = useState<number>(0);
  const [rangeLimit, setRangeLimit] = useState<{ start: number; end: number } | null>(null);
  const [activeSessionName, setActiveSessionName] = useState<string | null>(null);
  const [lastAutosavedAt, setLastAutosavedAt] = useState<string | null>(
    () => loadAutosaveState()?.savedAt ?? null
  );
  const hasBootedRef = useRef(false);
  const wasAutoCurrentParshaRef = useRef(false);

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showCsvExportModal, setShowCsvExportModal] = useState(false);
  const [csvExportInitialType, setCsvExportInitialType] =
    useState<ProgressCsvReportType>('verse-progress');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showFavoritesDrawer, setShowFavoritesDrawer] = useState(false);
  const [favoritesDrawerTab, setFavoritesDrawerTab] = useState<'favorites' | 'pins'>('favorites');
  const [activePrintMode, setActivePrintMode] = useState<'none' | 'sheet' | 'whole-torah'>('none');
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [printOverrideReading, setPrintOverrideReading] = useState<TorahReading | null>(null);
  const [wholeTorahPrintJob, setWholeTorahPrintJob] = useState<{
    bundle: LoadedTorahExportBundle;
    options: TorahExportOptions;
  } | null>(null);
  const [printConfig, setPrintConfig] = useState<PrintConfig>({
    layout: 'tikkun',
    scrollFont: settings.scrollFont,
    includeNikud: true,
    includeTropes: true,
    includeTropeLegend: true,
    includeVerseNumbers: true,
    includeChabadNotes: true,
    includeIshMatzliach: settings.ishMatzliachMarks,
    highlightBegedkefet: settings.highlightBegedkefet,
    includeAliyot: settings.showAliyot,
    justifyTikkun: settings.justifyTikkun,
    swapColumns: settings.swapTikkunColumns,
    hideBoxes: settings.hideVerseBoxes,
    startIndex: 0,
    endIndex: Math.max(0, PRELOADED_READINGS[0].verses.length - 1),
  });

  // Boot sequence: load cached readings, restore user's autosave OR auto-advance to Current Weekly Parsha / Chag Shabbat
  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const stored = await getAllCachedReadings();
      if (cancelled) return;
      setCachedReadings(stored);

      const initialSettings = loadSettings();
      const bootParsha = getCurrentWeeklyParshaInfo(new Date(), initialSettings.israelSchedule);
      const autosaved = loadAutosaveState();
      const savedFavs = loadFavorites();

      // 0. Check for incoming Gabbai / Teacher shareable assignment deep-link (?reading=...)
      const sharedLink = parseShareAssignmentFromLocation();
      if (sharedLink) {
        let resolvedShare: TorahReading | null =
          PRELOADED_READINGS.find((r) => r.id === sharedLink.readingId) ??
          stored.find((r) => r.id === sharedLink.readingId) ??
          null;
        if (!resolvedShare) {
          resolvedShare = await resolveBuiltInTorahId(sharedLink.readingId);
          if (resolvedShare && !cancelled) {
            setOpenedTorahReadings((prev) => [
              resolvedShare!,
              ...prev.filter((r) => r.id !== resolvedShare!.id),
            ]);
          }
        }
        if (resolvedShare && !cancelled) {
          wasAutoCurrentParshaRef.current = false;
          setActiveReadingId(resolvedShare.id);
          const maxIdx = Math.max(0, resolvedShare.verses.length - 1);
          const targetStart =
            sharedLink.startIndex !== undefined
              ? Math.max(0, Math.min(sharedLink.startIndex, maxIdx))
              : undefined;
          const targetEnd =
            sharedLink.endIndex !== undefined
              ? Math.max(targetStart ?? 0, Math.min(sharedLink.endIndex, maxIdx))
              : undefined;
          if (targetStart !== undefined && targetEnd !== undefined) {
            setRangeLimit({ start: targetStart, end: targetEnd });
          } else {
            setRangeLimit(null);
          }
          const initialVerse =
            sharedLink.verseIndex !== undefined
              ? Math.max(0, Math.min(sharedLink.verseIndex, maxIdx))
              : targetStart ?? 0;
          setActiveVerseIndex(initialVerse);
          setActiveSessionName(sharedLink.label ?? null);
          setActiveView('practice');
          if (sharedLink.layoutMode || sharedLink.practiceMode || sharedLink.nusach) {
            setSettings((prev) => {
              const next: AppSettings = {
                ...prev,
                ...(sharedLink.layoutMode ? { layoutMode: sharedLink.layoutMode } : {}),
                ...(sharedLink.practiceMode ? { practiceMode: sharedLink.practiceMode } : {}),
                ...(sharedLink.nusach ? { nusach: sharedLink.nusach } : {}),
              };
              saveSettings(next);
              return next;
            });
          }
          setJumpScrollNonce((n) => n + 1);
          hasBootedRef.current = true;
          void warmupWholeTorahCache();
          return;
        }
      }

      const shouldAutoLoadCurrentWeek =
        !autosaved ||
        (autosaved.readingId === PRELOADED_READINGS[0].id &&
          autosaved.verseIndex === 0 &&
          !autosaved.activeSessionName) ||
        (autosaved.wasAutoCurrentParsha === true &&
          autosaved.readingId !== bootParsha.readingId);

      if (autosaved && !shouldAutoLoadCurrentWeek) {
        let resolved: TorahReading | null =
          PRELOADED_READINGS.find((r) => r.id === autosaved.readingId) ??
          stored.find((r) => r.id === autosaved.readingId) ??
          null;

        if (!resolved) {
          const favMatch = savedFavs.find((f) => f.readingId === autosaved.readingId);
          resolved = await resolveBuiltInTorahId(
            autosaved.readingId,
            favMatch?.sefariaRef,
            favMatch?.title,
            favMatch?.hebrewTitle
          );
          if (resolved && !cancelled) {
            setOpenedTorahReadings((prev) => [
              resolved!,
              ...prev.filter((r) => r.id !== resolved!.id),
            ]);
          }
        }

        if (resolved && !cancelled) {
          wasAutoCurrentParshaRef.current = Boolean(autosaved.wasAutoCurrentParsha);
          setActiveReadingId(resolved.id);
          setActiveVerseIndex(
            Math.max(0, Math.min(autosaved.verseIndex, Math.max(0, resolved.verses.length - 1)))
          );
          setRangeLimit(autosaved.rangeLimit);
          setActiveSessionName(autosaved.activeSessionName);
          if (autosaved.activeView) {
            setActiveView(autosaved.activeView);
          }
          setLastAutosavedAt(autosaved.savedAt);
          hasBootedRef.current = true;
          void warmupWholeTorahCache();
          return;
        }
      }

      // Default visit or new Shabbat week rollover: open this week's Current Weekly Parsha (or Chag Shabbat reading) offline!
      try {
        const reading =
          bootParsha.thisShabbatIsChag && bootParsha.thisShabbatHoliday
            ? await loadHolidayTorahReading(bootParsha.thisShabbatHoliday, 'primary')
            : (await loadCurrentWeeklyParshaReading(new Date(), initialSettings.israelSchedule))
                .reading;
        if (!cancelled) {
          wasAutoCurrentParshaRef.current = true;
          setOpenedTorahReadings((prev) => [
            reading,
            ...prev.filter((r) => r.id !== reading.id),
          ]);
          setActiveReadingId(reading.id);
          setActiveVerseIndex(0);
          setRangeLimit(null);
          setActiveSessionName(null);
        }
      } catch {
        // Fallback smoothly to PRELOADED_READINGS[0]
      } finally {
        if (!cancelled) {
          hasBootedRef.current = true;
          void warmupWholeTorahCache();
        }
      }
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  // Autosave active reading, verse position, range, and view continuously to localStorage
  useEffect(() => {
    if (!hasBootedRef.current) return;
    const savedAt = new Date().toISOString();
    saveAutosaveState({
      readingId: activeReadingId,
      verseIndex: activeVerseIndex,
      rangeLimit,
      activeSessionName,
      activeView,
      savedAt,
      wasAutoCurrentParsha: wasAutoCurrentParshaRef.current,
    });
    setLastAutosavedAt(savedAt);
  }, [activeReadingId, activeVerseIndex, rangeLimit, activeSessionName, activeView]);

  // Clear Whole Torah print DOM after print dialog finishes
  useEffect(() => {
    const handleAfterPrint = () => {
      setWholeTorahPrintJob(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Sync light/dark theme class and UI language/RTL direction on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.language;
    root.dir = settings.language === 'he' ? 'rtl' : 'ltr';
    saveSettings(settings);
  }, [settings]);

  // Global keyboard shortcuts accessible from every view (? for Shortcuts modal, B for Favorites/Bookmarks, Esc to close overlays)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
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

      const isQuestionMark =
        e.key === '?' || (e.shiftKey && (e.code === 'Slash' || e.key === '/'));
      if (
        isQuestionMark &&
        !showPrintModal &&
        !showCsvExportModal &&
        !showFeedbackModal &&
        !showFavoritesDrawer
      ) {
        e.preventDefault();
        setShowShortcutsModal((prev) => !prev);
        return;
      }

      const isInteractiveTarget =
        target !== null &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.getAttribute('role') === 'button');

      if (
        (e.key === 'b' || e.key === 'B') &&
        !isInteractiveTarget &&
        !showPrintModal &&
        !showCsvExportModal &&
        !showFeedbackModal &&
        !showShortcutsModal
      ) {
        e.preventDefault();
        setShowFavoritesDrawer((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (showCsvExportModal) {
          e.preventDefault();
          setShowCsvExportModal(false);
          return;
        }
        if (showShortcutsModal) {
          e.preventDefault();
          setShowShortcutsModal(false);
          return;
        }
        if (showFavoritesDrawer) {
          e.preventDefault();
          setShowFavoritesDrawer(false);
          return;
        }
        if (showFeedbackModal) {
          e.preventDefault();
          setShowFeedbackModal(false);
          return;
        }
        if (showPrintModal) {
          e.preventDefault();
          setShowPrintModal(false);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    showPrintModal,
    showCsvExportModal,
    showFeedbackModal,
    showShortcutsModal,
    showFavoritesDrawer,
  ]);

  const allReadings = useMemo(() => {
    const seen = new Set<string>();
    const merged: TorahReading[] = [];
    for (const list of [openedTorahReadings, PRELOADED_READINGS, cachedReadings]) {
      for (const r of list) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          merged.push(r);
        }
      }
    }
    return merged;
  }, [openedTorahReadings, cachedReadings]);

  const activeReading = useMemo(
    () => allReadings.find((r) => r.id === activeReadingId) ?? PRELOADED_READINGS[0],
    [allReadings, activeReadingId]
  );

  // Keep print verse range and typography preferences synced with active reading and Settings
  useEffect(() => {
    const start = rangeLimit ? Math.max(0, rangeLimit.start) : 0;
    const end = rangeLimit
      ? Math.min(activeReading.verses.length - 1, rangeLimit.end)
      : Math.max(0, activeReading.verses.length - 1);
    setPrintConfig((prev) => ({
      ...prev,
      scrollFont: settings.scrollFont,
      includeIshMatzliach: settings.ishMatzliachMarks,
      highlightBegedkefet: settings.highlightBegedkefet,
      includeAliyot: settings.showAliyot,
      justifyTikkun: settings.justifyTikkun,
      swapColumns: settings.swapTikkunColumns,
      hideBoxes: settings.hideVerseBoxes,
      startIndex: start,
      endIndex: end,
    }));
  }, [
    activeReading.id,
    activeReading.verses.length,
    rangeLimit,
    settings.scrollFont,
    settings.ishMatzliachMarks,
    settings.highlightBegedkefet,
    settings.showAliyot,
    settings.justifyTikkun,
    settings.swapTikkunColumns,
    settings.hideVerseBoxes,
  ]);

  const streakDays = useMemo(() => calculateStreak(activityDays), [activityDays]);

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  };

  const handleSelectReading = (readingId: string) => {
    wasAutoCurrentParshaRef.current = readingId === currentParsha.readingId;
    setActiveReadingId(readingId);
    setActiveVerseIndex(0);
    setRangeLimit(null);
    setActiveSessionName(null);
  };

  const handleOpenReadingFromLibrary = (readingId: string) => {
    handleSelectReading(readingId);
    setActiveView('practice');
  };

  const handleOpenBuiltInTorah = (reading: TorahReading) => {
    wasAutoCurrentParshaRef.current = reading.id === currentParsha.readingId;
    setOpenedTorahReadings((prev) =>
      [reading, ...prev.filter((r) => r.id !== reading.id)].slice(0, 14)
    );
    setActiveReadingId(reading.id);
    setActiveVerseIndex(0);
    setRangeLimit(null);
    setActiveSessionName(null);
    setActiveView('practice');
  };

  const handleJumpToCurrentParsha = async () => {
    try {
      const { reading } = await loadCurrentWeeklyParshaReading(
        new Date(),
        settings.israelSchedule
      );
      wasAutoCurrentParshaRef.current = true;
      handleOpenBuiltInTorah(reading);
    } catch {
      // ignore
    }
  };

  const handleOpenHolidayReading = async (
    entry: HolidayReadingEntry,
    part: 'primary' | 'secondary' = 'primary'
  ) => {
    try {
      const reading = await loadHolidayTorahReading(entry, part);
      handleOpenBuiltInTorah(reading);
    } catch {
      // ignore
    }
  };

  const handleToggleFavorite = (item: FavoriteItem) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.readingId === item.readingId);
      const next = exists
        ? prev.filter((f) => f.readingId !== item.readingId)
        : [item, ...prev];
      saveFavorites(next);
      return next;
    });
  };

  const handleOpenFavorite = async (fav: FavoriteItem) => {
    const existing = allReadings.find((r) => r.id === fav.readingId);
    if (existing) {
      handleSelectReading(existing.id);
      setActiveView('practice');
      return;
    }

    const resolved = await resolveBuiltInTorahId(
      fav.readingId,
      fav.sefariaRef,
      fav.title,
      fav.hebrewTitle
    );
    if (resolved) {
      handleOpenBuiltInTorah(resolved);
    }
  };

  const handleTogglePinVerse = (draft: Omit<PinnedVerse, 'pinnedAt'>) => {
    setPinnedVerses((prev) => {
      const exists = prev.some((p) => p.id === draft.id);
      const next = exists
        ? prev.filter((p) => p.id !== draft.id)
        : [{ ...draft, pinnedAt: new Date().toISOString() }, ...prev];
      savePinnedVerses(next);
      return next;
    });
  };

  const handleUpdatePinNote = (pinId: string, note: string) => {
    setPinnedVerses((prev) => {
      const next = prev.map((p) =>
        p.id === pinId ? { ...p, note: note || undefined } : p
      );
      savePinnedVerses(next);
      return next;
    });
  };

  const handleRemovePinVerse = (pinId: string) => {
    setPinnedVerses((prev) => {
      const next = prev.filter((p) => p.id !== pinId);
      savePinnedVerses(next);
      return next;
    });
  };

  const handleJumpToPinnedVerse = async (pin: PinnedVerse) => {
    let target = allReadings.find((r) => r.id === pin.readingId);
    if (!target) {
      const resolved = await resolveBuiltInTorahId(
        pin.readingId,
        pin.sefariaRef,
        pin.readingTitle,
        pin.readingHebrewTitle
      );
      if (resolved) {
        setOpenedTorahReadings((prev) =>
          [resolved, ...prev.filter((r) => r.id !== resolved.id)].slice(0, 14)
        );
        target = resolved;
      }
    }
    if (!target) return;

    const verseIdx = target.verses.findIndex(
      (v) => v.chapter === pin.chapter && v.verse === pin.verse
    );
    const resolvedIdx = verseIdx >= 0 ? verseIdx : 0;

    setActiveReadingId(target.id);
    setRangeLimit((prev) => {
      if (!prev) return null;
      if (target!.id !== activeReadingId) return null;
      if (resolvedIdx < prev.start || resolvedIdx > prev.end) return null;
      return prev;
    });
    if (target.id !== activeReadingId) {
      setActiveSessionName(null);
    }
    setActiveVerseIndex(resolvedIdx);
    setActiveView('practice');
    setJumpScrollNonce((n) => n + 1);
  };

  const handleRecordPractice = (verseKey: string) => {
    const now = new Date().toISOString();
    const existing = progress[verseKey];
    const nextStatus: MasteryStatus =
      existing && existing.status !== 'not_started' ? existing.status : 'learning';
    setProgress((prev) => {
      const cur = prev[verseKey];
      const status: MasteryStatus =
        cur && cur.status !== 'not_started' ? cur.status : 'learning';
      const next: Record<string, VerseProgress> = {
        ...prev,
        [verseKey]: {
          key: verseKey,
          status,
          practiceCount: (cur?.practiceCount ?? 0) + 1,
          lastPracticedAt: now,
        },
      };
      saveProgress(next);
      return next;
    });
    const parsed = parseVerseKey(verseKey);
    if (parsed) {
      const readingMatch = allReadings.find((r) => r.id === parsed.readingId);
      setPracticeHistory(
        appendPracticeHistory({
          timestamp: now,
          eventType: 'playback',
          readingId: parsed.readingId,
          readingTitle: readingMatch?.title,
          chapter: parsed.chapter,
          verse: parsed.verse,
          status: nextStatus,
          sessionName: activeSessionName ?? undefined,
          tempo: settings.tempo,
          practiceMode: settings.practiceMode,
        })
      );
    }
    const updatedDays = recordPracticeActivityToday();
    setActivityDays(updatedDays);
  };

  const handleSetMastery = (verseKey: string, status: MasteryStatus) => {
    const now = new Date().toISOString();
    setProgress((prev) => {
      const existing = prev[verseKey];
      const next: Record<string, VerseProgress> = {
        ...prev,
        [verseKey]: {
          key: verseKey,
          status,
          practiceCount: existing?.practiceCount ?? (status === 'not_started' ? 0 : 1),
          lastPracticedAt: now,
        },
      };
      saveProgress(next);
      return next;
    });
    const parsed = parseVerseKey(verseKey);
    if (parsed) {
      const readingMatch = allReadings.find((r) => r.id === parsed.readingId);
      setPracticeHistory(
        appendPracticeHistory({
          timestamp: now,
          eventType: 'mastery_change',
          readingId: parsed.readingId,
          readingTitle: readingMatch?.title,
          chapter: parsed.chapter,
          verse: parsed.verse,
          status,
          sessionName: activeSessionName ?? undefined,
          practiceMode: settings.practiceMode,
        })
      );
    }
    if (status !== 'not_started') {
      const updatedDays = recordPracticeActivityToday();
      setActivityDays(updatedDays);
    }
  };

  const handleCreateSession = (
    draft: Omit<PracticeSession, 'id' | 'createdAt' | 'lastUsedAt'>
  ) => {
    const now = new Date().toISOString();
    const session: PracticeSession = {
      ...draft,
      id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      lastUsedAt: now,
    };
    setSessions((prev) => {
      const next = [session, ...prev];
      saveSessions(next);
      return next;
    });
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== sessionId);
      saveSessions(next);
      return next;
    });
  };

  const handleLaunchSession = async (session: PracticeSession) => {
    let target = allReadings.find((r) => r.id === session.readingId);
    if (!target) {
      const resolved = await resolveBuiltInTorahId(session.readingId);
      if (resolved) {
        setOpenedTorahReadings((prev) =>
          [resolved, ...prev.filter((r) => r.id !== resolved.id)].slice(0, 14)
        );
        target = resolved;
      }
    }
    if (!target) return;

    setActiveReadingId(target.id);
    setRangeLimit({
      start: Math.max(0, Math.min(session.startIndex, target.verses.length - 1)),
      end: Math.max(0, Math.min(session.endIndex, target.verses.length - 1)),
    });
    setActiveVerseIndex(Math.max(0, Math.min(session.startIndex, target.verses.length - 1)));
    setActiveSessionName(session.name);

    handleUpdateSettings({
      layoutMode: session.layoutMode,
      practiceMode: session.practiceMode,
      tempo: session.tempo,
      vocalRegister: session.vocalRegister,
    });

    setSessions((prev) => {
      const next = prev.map((s) =>
        s.id === session.id ? { ...s, lastUsedAt: new Date().toISOString() } : s
      );
      saveSessions(next);
      return next;
    });

    const startVerse = target.verses[Math.max(0, Math.min(session.startIndex, target.verses.length - 1))];
    setPracticeHistory(
      appendPracticeHistory({
        eventType: 'session_launch',
        readingId: target.id,
        readingTitle: target.title,
        chapter: startVerse?.chapter,
        verse: startVerse?.verse,
        sessionName: session.name,
        tempo: session.tempo,
        practiceMode: session.practiceMode,
        notes: session.notes || undefined,
      })
    );
    setActivityDays(recordPracticeActivityToday());

    setActiveView('practice');
  };

  const handleSaveDownloadedReading = async (reading: TorahReading) => {
    await saveCachedReading(reading);
    setCachedReadings((prev) => {
      const filtered = prev.filter((r) => r.id !== reading.id);
      return [reading, ...filtered];
    });
  };

  const handleDeleteReading = async (readingId: string) => {
    await deleteCachedReading(readingId);
    setCachedReadings((prev) => prev.filter((r) => r.id !== readingId));
    if (activeReadingId === readingId) {
      setActiveReadingId(PRELOADED_READINGS[0].id);
      setActiveVerseIndex(0);
      setRangeLimit(null);
    }
  };

  const handleImportBackup = (payload: BackupPayload) => {
    restoreBackupPayload(payload);
    setSettings(loadSettings());
    setProgress(loadProgress());
    setPracticeHistory(loadPracticeHistory());
    setSessions(loadSessions());
    setFavorites(loadFavorites());
    setPinnedVerses(loadPinnedVerses());
    setActivityDays(loadActivityDays());
  };

  const handleOpenCsvExport = (reportType: ProgressCsvReportType = 'verse-progress') => {
    setCsvExportInitialType(reportType);
    setShowCsvExportModal(true);
  };

  const handleSaveGeneratedAndPractice = async (
    reading: TorahReading,
    startIdx: number,
    endIdx: number
  ) => {
    if (reading.source !== 'preloaded') {
      await handleSaveDownloadedReading(reading);
    } else if (!PRELOADED_READINGS.some((r) => r.id === reading.id)) {
      setOpenedTorahReadings((prev) =>
        [reading, ...prev.filter((r) => r.id !== reading.id)].slice(0, 14)
      );
    }
    setActiveReadingId(reading.id);
    setActiveVerseIndex(startIdx);
    if (startIdx > 0 || endIdx < reading.verses.length - 1) {
      setRangeLimit({ start: startIdx, end: endIdx });
      setActiveSessionName(`${reading.title} (Generated Tikkun)`);
    } else {
      setRangeLimit(null);
      setActiveSessionName(null);
    }
    setActiveView('practice');
  };

  const handlePrintGenerated = (
    reading: TorahReading,
    options: {
      startIndex: number;
      endIndex: number;
      includeNikud: boolean;
      includeTropes: boolean;
      includeVerseNumbers: boolean;
      includeIshMatzliach: boolean;
      highlightBegedkefet: boolean;
      includeAliyot: boolean;
      justifyTikkun: boolean;
      swapColumns: boolean;
      hideBoxes: boolean;
    }
  ) => {
    setWholeTorahPrintJob(null);
    setPrintOverrideReading(reading);
    setPrintConfig({
      layout: 'tikkun',
      scrollFont: settings.scrollFont,
      includeNikud: options.includeNikud,
      includeTropes: options.includeTropes,
      includeTropeLegend: true,
      includeVerseNumbers: options.includeVerseNumbers,
      includeChabadNotes: false,
      includeIshMatzliach: options.includeIshMatzliach,
      highlightBegedkefet: options.highlightBegedkefet,
      includeAliyot: options.includeAliyot,
      justifyTikkun: options.justifyTikkun,
      swapColumns: options.swapColumns,
      hideBoxes: options.hideBoxes,
      startIndex: options.startIndex,
      endIndex: options.endIndex,
    });
    launchPrintDialog('sheet');
  };

  // Mount print DOM only while printing and immediately tear down when print dialog closes
  useEffect(() => {
    const handleBeforePrint = () => {
      setActivePrintMode((prev) => (prev === 'none' ? 'sheet' : prev));
    };
    const handleAfterPrint = () => {
      setActivePrintMode('none');
      setIsPreparingPrint(false);
      setWholeTorahPrintJob(null);
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  const launchPrintDialog = (mode: 'sheet' | 'whole-torah') => {
    setIsPreparingPrint(true);
    setActivePrintMode(mode);

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => window.setTimeout(resolve, 400)),
          ])
        : Promise.resolve();

    void fontsReady.then(() => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setIsPreparingPrint(false);
          window.print();
        });
      });
    });
  };

  const handleTriggerWholeTorahPdf = (
    bundle: LoadedTorahExportBundle,
    options: TorahExportOptions
  ) => {
    setWholeTorahPrintJob({ bundle, options });
    launchPrintDialog('whole-torah');
  };

  const t = TRANSLATIONS[settings.language] ?? TRANSLATIONS.en;

  const handleToggleFavoriteCurrent = () => {
    handleToggleFavorite({
      readingId: activeReading.id,
      title: activeReading.title,
      hebrewTitle: activeReading.hebrewTitle,
      book: activeReading.book,
      sefariaRef: activeReading.sefariaRef,
      verseCount: activeReading.verses.length,
      addedAt: new Date().toISOString(),
    });
  };

  const handleTogglePinCurrentVerseFromHeader = () => {
    const safeIdx = Math.max(0, Math.min(activeVerseIndex, activeReading.verses.length - 1));
    const v = activeReading.verses[safeIdx];
    if (!v) return;
    const words = v.hebrew.trim().split(/\s+/);
    const snippet = words.slice(0, 6).join(' ') + (words.length > 6 ? '…' : '');
    handleTogglePinVerse({
      id: `${activeReading.id}:${v.chapter}:${v.verse}`,
      readingId: activeReading.id,
      readingTitle: activeReading.title,
      readingHebrewTitle: activeReading.hebrewTitle,
      book: activeReading.book,
      sefariaRef: activeReading.sefariaRef,
      chapter: v.chapter,
      verse: v.verse,
      hebrewSnippet: snippet,
    });
  };

  const handleSaveVerseNote = (verseKey: string, note: string) => {
    setVerseNotes((prev) => {
      const trimmed = note.trim();
      const next = { ...prev };
      if (!trimmed) {
        delete next[verseKey];
      } else {
        next[verseKey] = trimmed;
      }
      saveVerseNotes(next);
      return next;
    });
  };

  const handleJumpToReviewItem = async (item: SmartReviewItem) => {
    let targetReading: TorahReading | null =
      allReadings.find((r) => r.id === item.readingId) ?? null;
    if (!targetReading) {
      targetReading = await resolveBuiltInTorahId(item.readingId);
      if (targetReading) {
        setOpenedTorahReadings((prev) => [
          targetReading!,
          ...prev.filter((r) => r.id !== targetReading!.id),
        ]);
      }
    }
    if (!targetReading) return;
    wasAutoCurrentParshaRef.current = false;
    setActiveReadingId(targetReading.id);
    setRangeLimit(null);
    setActiveSessionName('Smart Review Queue');
    const foundIdx = targetReading.verses.findIndex(
      (v) => v.chapter === item.chapter && v.verse === item.verse
    );
    setActiveVerseIndex(foundIdx >= 0 ? foundIdx : 0);
    setJumpScrollNonce((n) => n + 1);
    setActiveView('practice');
  };

  const handleStartGoalPractice = async (targetReadingId: string) => {
    let targetReading: TorahReading | null =
      allReadings.find((r) => r.id === targetReadingId) ?? null;
    if (!targetReading) {
      targetReading = await resolveBuiltInTorahId(targetReadingId);
      if (targetReading) {
        setOpenedTorahReadings((prev) => [
          targetReading!,
          ...prev.filter((r) => r.id !== targetReading!.id),
        ]);
      }
    }
    if (!targetReading) return;
    wasAutoCurrentParshaRef.current = false;
    setActiveReadingId(targetReading.id);
    setRangeLimit(null);
    setActiveSessionName(null);
    // Jump to the first unmastered verse in the goal reading
    const firstUnmastered = targetReading.verses.findIndex(
      (v) => progress[`${targetReading!.id}:${v.chapter}:${v.verse}`]?.status !== 'mastered'
    );
    setActiveVerseIndex(firstUnmastered >= 0 ? firstUnmastered : 0);
    setJumpScrollNonce((n) => n + 1);
    setActiveView('practice');
  };

  return (
    <I18nProvider
      lang={settings.language}
      onChangeLang={(language) => handleUpdateSettings({ language })}
    >
      <div
        id="app-shell"
        dir={settings.language === 'he' ? 'rtl' : 'ltr'}
        className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#1C1917] transition-colors dark:bg-[#141311] dark:text-[#F2ECE1]"
      >
        <TopNav
          activeView={activeView}
          favoritesCount={favorites.length}
          pinnedCount={pinnedVerses.length}
          onSelectView={setActiveView}
          onOpenFavorites={() => {
            setFavoritesDrawerTab('favorites');
            setShowFavoritesDrawer(true);
          }}
          onOpenFeedback={() => setShowFeedbackModal(true)}
          onOpenShortcuts={() => setShowShortcutsModal(true)}
          onOpenPrint={() => {
            setWholeTorahPrintJob(null);
            setPrintOverrideReading(null);
            setShowPrintModal(true);
          }}
        />

        <main className="flex-1">
          {activeView === 'practice' && (
            <PracticeStudio
              readings={allReadings}
              activeReading={activeReading}
              activeVerseIndex={activeVerseIndex}
              rangeLimit={rangeLimit}
              activeSessionName={activeSessionName}
              currentParsha={currentParsha}
              favorites={favorites}
              pinnedVerses={pinnedVerses}
              jumpScrollNonce={jumpScrollNonce}
              lastAutosavedAt={lastAutosavedAt}
              settings={settings}
              progress={progress}
              streakDays={streakDays}
              isOnline={isOnline}
              externalOverlayOpen={
                showShortcutsModal ||
                showFavoritesDrawer ||
                showFeedbackModal ||
                showPrintModal ||
                showCsvExportModal
              }
              onOpenShortcuts={() => setShowShortcutsModal(true)}
              onOpenCsvExport={handleOpenCsvExport}
              onOpenFavoritesDrawer={(tab) => {
                setFavoritesDrawerTab(tab);
                setShowFavoritesDrawer(true);
              }}
              onSelectReading={handleSelectReading}
              onOpenBuiltInTorah={handleOpenBuiltInTorah}
              onOpenFavorite={(fav) => void handleOpenFavorite(fav)}
              onToggleFavorite={handleToggleFavorite}
              onTogglePinVerse={handleTogglePinVerse}
              onUpdatePinNote={handleUpdatePinNote}
              onRemovePinVerse={handleRemovePinVerse}
              onJumpToPinnedVerse={(pin) => void handleJumpToPinnedVerse(pin)}
              onJumpToCurrentParsha={() => void handleJumpToCurrentParsha()}
              onOpenHolidayReading={(entry, part) => void handleOpenHolidayReading(entry, part)}
              onSelectVerseIndex={setActiveVerseIndex}
              onClearRangeLimit={() => {
                setRangeLimit(null);
                setActiveSessionName(null);
              }}
              onUpdateSettings={handleUpdateSettings}
              onSetMastery={handleSetMastery}
              onRecordPractice={handleRecordPractice}
              onCreateSession={handleCreateSession}
              verseNotes={verseNotes}
              onSaveVerseNote={handleSaveVerseNote}
            />
          )}

          {activeView === 'generator' && (
            <TikkunGeneratorView
              readings={allReadings}
              activeReadingId={activeReading.id}
              settings={settings}
              isOnline={isOnline}
              onUpdateSettings={handleUpdateSettings}
              onSaveAndPractice={handleSaveGeneratedAndPractice}
              onPrintGenerated={handlePrintGenerated}
            />
          )}

          {activeView === 'tropes' && (
            <TropeGuideView settings={settings} onUpdateSettings={handleUpdateSettings} />
          )}

          {activeView === 'halachot' && (
            <HalachotView onOpenBuiltInTorah={handleOpenBuiltInTorah} />
          )}

          {activeView === 'library' && (
            <LibraryView
              readings={allReadings}
              activeReadingId={activeReading.id}
              currentParsha={currentParsha}
              favorites={favorites}
              progress={progress}
              settings={settings}
              isOnline={isOnline}
              onOpenReading={handleOpenReadingFromLibrary}
              onOpenBuiltInTorah={handleOpenBuiltInTorah}
              onOpenFavorite={(fav) => void handleOpenFavorite(fav)}
              onToggleFavorite={handleToggleFavorite}
              onJumpToCurrentParsha={() => void handleJumpToCurrentParsha()}
              onOpenHolidayReading={(entry, part) => void handleOpenHolidayReading(entry, part)}
              onSaveDownloadedReading={handleSaveDownloadedReading}
              onDeleteReading={handleDeleteReading}
              onUpdateSettings={handleUpdateSettings}
            />
          )}

          {activeView === 'sessions' && (
            <SessionsView
              readings={allReadings}
              sessions={sessions}
              progress={progress}
              streakDays={streakDays}
              nusach={settings.nusach}
              onLaunchSession={(s) => void handleLaunchSession(s)}
              onJumpToReviewItem={(item) => void handleJumpToReviewItem(item)}
              onStartGoalPractice={(id) => void handleStartGoalPractice(id)}
              onCreateSession={handleCreateSession}
              onDeleteSession={handleDeleteSession}
              onImportBackup={handleImportBackup}
              onOpenCsvExport={handleOpenCsvExport}
            />
          )}

          {activeView === 'export' && (
            <ExportDeployView
              activeReading={activeReading}
              settings={settings}
              progressCount={Object.keys(progress).length}
              masteredCount={
                Object.values(progress).filter((p) => p.status === 'mastered').length
              }
              streakDays={streakDays}
              onOpenCsvExport={handleOpenCsvExport}
              onTriggerWholeTorahPdf={handleTriggerWholeTorahPdf}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="mt-12 border-t border-[#E4DCCB] bg-[#FAF7F0] py-6 dark:border-[#332E27] dark:bg-[#141311]">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-4 text-xs text-[#696054] sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-[#A69C8E]">
            <div>
              <span className="font-display font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {t.brand}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{t.footer.tagline}</span>
              <span aria-hidden="true"> · </span>
              <span>{t.footer.offlineNote}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveView('export')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.footer.offlineDeploy}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFeedbackModal(true)}
                title={`${t.footer.contactFeedback} (${FEEDBACK_EMAIL})`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.footer.contactFeedback}</span>
              </button>
              <PWAInstallButton compact />
            </div>
          </div>
        </footer>

        {/* Non-intrusive Connectivity Banner when device actually loses network */}
        {!isOnline && (
          <div
            role="status"
            className="fixed bottom-4 start-4 z-40 flex items-center gap-2 rounded-lg border border-[#9A6B26]/40 bg-[#FAF7F0] px-3.5 py-2 text-xs font-medium text-[#854D0E] shadow-lg dark:border-[#E2B365]/40 dark:bg-[#1E1C19] dark:text-[#FCD34D]"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.footer.offlineBanner}</span>
          </div>
        )}

        <PrintModal
          isOpen={showPrintModal}
          reading={activeReading}
          config={printConfig}
          isPreparingPrint={isPreparingPrint}
          onChangeConfig={setPrintConfig}
          onExecutePrint={() => {
            setWholeTorahPrintJob(null);
            setPrintOverrideReading(null);
            launchPrintDialog('sheet');
          }}
          onClose={() => setShowPrintModal(false)}
          onOpenWholeTorahExport={() => {
            setShowPrintModal(false);
            setActiveView('export');
          }}
        />

        <ContactFeedbackModal
          isOpen={showFeedbackModal}
          activeReading={activeReading}
          settings={settings}
          onClose={() => setShowFeedbackModal(false)}
        />

        <FavoritesDrawer
          isOpen={showFavoritesDrawer}
          initialTab={favoritesDrawerTab}
          favorites={favorites}
          pinnedVerses={pinnedVerses}
          activeReading={activeReading}
          activeVerseIndex={activeVerseIndex}
          onToggleFavoriteCurrent={handleToggleFavoriteCurrent}
          onOpenFavorite={(fav) => void handleOpenFavorite(fav)}
          onRemoveFavorite={handleToggleFavorite}
          onTogglePinCurrentVerse={handleTogglePinCurrentVerseFromHeader}
          onJumpToPin={(pin) => void handleJumpToPinnedVerse(pin)}
          onUpdatePinNote={handleUpdatePinNote}
          onRemovePin={handleRemovePinVerse}
          onClose={() => setShowFavoritesDrawer(false)}
        />

        <KeyboardShortcutsModal
          isOpen={showShortcutsModal}
          onClose={() => setShowShortcutsModal(false)}
        />

        <ProgressCsvExportModal
          key={csvExportInitialType}
          isOpen={showCsvExportModal}
          initialReportType={csvExportInitialType}
          dataset={{
            readings: allReadings,
            progress,
            practiceHistory,
            activityDays,
            streakDays,
            sessions,
            favorites,
            pinnedVerses,
          }}
          onClose={() => setShowCsvExportModal(false)}
        />
      </div>

      {/* Dedicated Vector Print / PDF Renderer (Mounted ONLY during active print so UI & PDF preview stay fast) */}
      {activePrintMode === 'whole-torah' && wholeTorahPrintJob ? (
        <PrintWholeTorahSheet
          bundle={wholeTorahPrintJob.bundle}
          options={wholeTorahPrintJob.options}
          settings={settings}
        />
      ) : activePrintMode === 'sheet' ? (
        <PrintTikkunSheet
          reading={printOverrideReading ?? activeReading}
          config={printConfig}
          settings={settings}
        />
      ) : null}
    </I18nProvider>
  );
}
