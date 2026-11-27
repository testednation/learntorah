/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Mail, WifiOff } from 'lucide-react';
import { ContactFeedbackModal, FEEDBACK_EMAIL } from './components/ContactFeedbackForm';
import { ExportDeployView } from './components/ExportDeployView';
import { LibraryView } from './components/LibraryView';
import { PracticeStudio } from './components/PracticeStudio';
import { PrintModal } from './components/PrintModal';
import { PrintTikkunSheet } from './components/PrintTikkunSheet';
import { PrintWholeTorahSheet } from './components/PrintWholeTorahSheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SessionsView } from './components/SessionsView';
import { TikkunGeneratorView } from './components/TikkunGeneratorView';
import { TopNav } from './components/TopNav';
import { TropeGuideView } from './components/TropeGuideView';
import { PRELOADED_READINGS } from './data/preloadedReadings';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  AppSettings,
  AppView,
  FavoriteItem,
  MasteryStatus,
  PinnedVerse,
  PracticeSession,
  PrintConfig,
  TorahReading,
  VerseProgress,
} from './types/torah';
import {
  getCurrentWeeklyParshaInfo,
  loadCurrentWeeklyParshaReading,
} from './utils/currentParsha';
import {
  BackupPayload,
  calculateStreak,
  deleteCachedReading,
  getAllCachedReadings,
  loadActivityDays,
  loadAutosaveState,
  loadFavorites,
  loadPinnedVerses,
  loadProgress,
  loadSessions,
  loadSettings,
  recordPracticeActivityToday,
  restoreBackupPayload,
  saveAutosaveState,
  saveCachedReading,
  saveFavorites,
  savePinnedVerses,
  saveProgress,
  saveSessions,
  saveSettings,
} from './utils/storage';
import { LoadedTorahExportBundle, TorahExportOptions } from './utils/torahExporter';
import { resolveBuiltInTorahId, warmupWholeTorahCache } from './utils/wholeTorah';

export default function App() {
  const isOnline = useOnlineStatus();
  const currentParsha = useMemo(() => getCurrentWeeklyParshaInfo(), []);

  const [activeView, setActiveView] = useState<AppView>('practice');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<Record<string, VerseProgress>>(() => loadProgress());
  const [sessions, setSessions] = useState<PracticeSession[]>(() => loadSessions());
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites());
  const [pinnedVerses, setPinnedVerses] = useState<PinnedVerse[]>(() => loadPinnedVerses());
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

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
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

  // Boot sequence: load cached readings, restore autosave OR default to Current Weekly Parsha
  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const stored = await getAllCachedReadings();
      if (cancelled) return;
      setCachedReadings(stored);

      const autosaved = loadAutosaveState();
      const savedFavs = loadFavorites();

      if (autosaved) {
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

      // Default first visit: jump straight to this week's Current Weekly Parsha offline!
      try {
        const { reading } = await loadCurrentWeeklyParshaReading();
        if (!cancelled) {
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

  // Sync light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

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
      const { reading } = await loadCurrentWeeklyParshaReading();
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
    setProgress((prev) => {
      const existing = prev[verseKey];
      const nextStatus: MasteryStatus =
        existing && existing.status !== 'not_started' ? existing.status : 'learning';
      const next: Record<string, VerseProgress> = {
        ...prev,
        [verseKey]: {
          key: verseKey,
          status: nextStatus,
          practiceCount: (existing?.practiceCount ?? 0) + 1,
          lastPracticedAt: now,
        },
      };
      saveProgress(next);
      return next;
    });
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
    setSessions(loadSessions());
    setFavorites(loadFavorites());
    setPinnedVerses(loadPinnedVerses());
    setActivityDays(loadActivityDays());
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
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleTriggerWholeTorahPdf = (
    bundle: LoadedTorahExportBundle,
    options: TorahExportOptions
  ) => {
    setWholeTorahPrintJob({ bundle, options });
    window.setTimeout(() => {
      window.print();
    }, 250);
  };

  return (
    <>
      <div
        id="app-shell"
        className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#1C1917] transition-colors dark:bg-[#141311] dark:text-[#F2ECE1]"
      >
        <TopNav
          activeView={activeView}
          onSelectView={setActiveView}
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
              onSelectReading={handleSelectReading}
              onOpenBuiltInTorah={handleOpenBuiltInTorah}
              onOpenFavorite={(fav) => void handleOpenFavorite(fav)}
              onToggleFavorite={handleToggleFavorite}
              onTogglePinVerse={handleTogglePinVerse}
              onUpdatePinNote={handleUpdatePinNote}
              onRemovePinVerse={handleRemovePinVerse}
              onJumpToPinnedVerse={(pin) => void handleJumpToPinnedVerse(pin)}
              onJumpToCurrentParsha={() => void handleJumpToCurrentParsha()}
              onSelectVerseIndex={setActiveVerseIndex}
              onClearRangeLimit={() => {
                setRangeLimit(null);
                setActiveSessionName(null);
              }}
              onUpdateSettings={handleUpdateSettings}
              onSetMastery={handleSetMastery}
              onRecordPractice={handleRecordPractice}
              onCreateSession={handleCreateSession}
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
              onLaunchSession={(s) => void handleLaunchSession(s)}
              onCreateSession={handleCreateSession}
              onDeleteSession={handleDeleteSession}
              onImportBackup={handleImportBackup}
            />
          )}

          {activeView === 'export' && (
            <ExportDeployView
              activeReading={activeReading}
              settings={settings}
              onTriggerWholeTorahPdf={handleTriggerWholeTorahPdf}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="mt-12 border-t border-[#E4DCCB] bg-[#FAF7F0] py-6 dark:border-[#332E27] dark:bg-[#141311]">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-4 text-xs text-[#696054] sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-[#A69C8E]">
            <div>
              <span className="font-display font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                Tikun Korim
              </span>
              <span aria-hidden="true"> · </span>
              <span>Ashkenazic &amp; Chabad Torah Cantillation Practice Studio</span>
              <span aria-hidden="true"> · </span>
              <span>Offline-first for synagogue study</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveView('export')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Offline / Deploy</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFeedbackModal(true)}
                title={`Send feedback to ${FEEDBACK_EMAIL}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contact &amp; Feedback</span>
              </button>
              <PWAInstallButton compact />
            </div>
          </div>
        </footer>

        {/* Non-intrusive Connectivity Banner when device actually loses network */}
        {!isOnline && (
          <div
            role="status"
            className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-[#9A6B26]/40 bg-[#FAF7F0] px-3.5 py-2 text-xs font-medium text-[#854D0E] shadow-lg dark:border-[#E2B365]/40 dark:bg-[#1E1C19] dark:text-[#FCD34D]"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Offline Mode — All cached readings &amp; trope audio are active.</span>
          </div>
        )}

        <PrintModal
          isOpen={showPrintModal}
          reading={activeReading}
          config={printConfig}
          onChangeConfig={setPrintConfig}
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
      </div>

      {/* Dedicated Vector Print / PDF Renderer (Hidden on screen, visible in @media print) */}
      {wholeTorahPrintJob ? (
        <PrintWholeTorahSheet
          bundle={wholeTorahPrintJob.bundle}
          options={wholeTorahPrintJob.options}
          settings={settings}
        />
      ) : (
        <PrintTikkunSheet
          reading={printOverrideReading ?? activeReading}
          config={printConfig}
          settings={settings}
        />
      )}
    </>
  );
}
