import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Play,
  Plus,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  LayoutMode,
  NusachTradition,
  PracticeMode,
  PracticeSession,
  TorahReading,
  VerseProgress,
  VocalRegister,
} from '../types/torah';
import { ProgressCsvReportType } from '../utils/progressCsvExporter';
import { buildShareAssignmentUrl, copyTextToClipboard } from '../utils/shareLink';
import { SmartReviewItem } from '../utils/spacedReview';
import { BackupPayload, createBackupPayload } from '../utils/storage';
import { ParshaPlannerPanel } from './ParshaPlannerPanel';

interface SessionsViewProps {
  readings: TorahReading[];
  sessions: PracticeSession[];
  progress: Record<string, VerseProgress>;
  streakDays: number;
  nusach?: NusachTradition;
  onLaunchSession: (session: PracticeSession) => void;
  onJumpToReviewItem: (item: SmartReviewItem) => void;
  onStartGoalPractice: (readingId: string) => void;
  onCreateSession: (session: Omit<PracticeSession, 'id' | 'createdAt' | 'lastUsedAt'>) => void;
  onDeleteSession: (sessionId: string) => void;
  onImportBackup: (payload: BackupPayload) => void;
  onOpenCsvExport: (reportType?: ProgressCsvReportType) => void;
}

export const SessionsView: React.FC<SessionsViewProps> = ({
  readings,
  sessions,
  progress,
  streakDays,
  nusach = 'ashkenaz',
  onLaunchSession,
  onJumpToReviewItem,
  onStartGoalPractice,
  onCreateSession,
  onDeleteSession,
  onImportBackup,
  onOpenCsvExport,
}) => {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [readingId, setReadingId] = useState(readings[0]?.id ?? '');
  const [startIndex, setStartIndex] = useState(0);
  const [endIndex, setEndIndex] = useState(Math.max(0, (readings[0]?.verses.length ?? 1) - 1));
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('tikkun');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('full');
  const [tempo, setTempo] = useState(1.0);
  const [vocalRegister, setVocalRegister] = useState<VocalRegister>('baritone');
  const [notes, setNotes] = useState('');
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [copiedSessionId, setCopiedSessionId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedReading = useMemo(
    () => readings.find((r) => r.id === readingId) ?? readings[0],
    [readings, readingId]
  );

  const progressSummary = useMemo(() => {
    const entries = Object.values(progress) as VerseProgress[];
    return {
      mastered: entries.filter((p) => p.status === 'mastered').length,
      learning: entries.filter((p) => p.status === 'learning').length,
      review: entries.filter((p) => p.status === 'review').length,
      totalReps: entries.reduce((sum, p) => sum + (p.practiceCount || 0), 0),
    };
  }, [progress]);

  const handleReadingChange = (nextId: string) => {
    setReadingId(nextId);
    const r = readings.find((item) => item.id === nextId);
    setStartIndex(0);
    setEndIndex(Math.max(0, (r?.verses.length ?? 1) - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !selectedReading) return;

    onCreateSession({
      name: name.trim(),
      readingId: selectedReading.id,
      startIndex: Math.min(startIndex, endIndex),
      endIndex: Math.max(startIndex, endIndex),
      layoutMode,
      practiceMode,
      tempo,
      vocalRegister,
      notes: notes.trim(),
    });
    setName('');
    setNotes('');
  };

  const handleDuplicate = (session: PracticeSession) => {
    onCreateSession({
      name: `${session.name} (Copy)`,
      readingId: session.readingId,
      startIndex: session.startIndex,
      endIndex: session.endIndex,
      layoutMode: session.layoutMode,
      practiceMode: session.practiceMode,
      tempo: session.tempo,
      vocalRegister: session.vocalRegister,
      notes: session.notes,
    });
  };

  const handleShareSession = async (session: PracticeSession) => {
    const url = buildShareAssignmentUrl({
      readingId: session.readingId,
      verseIndex: session.startIndex,
      startIndex: session.startIndex,
      endIndex: session.endIndex,
      layoutMode: session.layoutMode,
      practiceMode: session.practiceMode,
      nusach,
      label: session.name,
    });
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedSessionId(session.id);
      window.setTimeout(() => {
        setCopiedSessionId((prev) => (prev === session.id ? null : prev));
      }, 2200);
    }
  };

  const handleExportBackup = () => {
    const payload = createBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tikun-korim-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Downloaded offline backup of your progress and practice sessions.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BackupPayload;
        if (parsed && parsed.version === 1) {
          onImportBackup(parsed);
          setBackupMessage('Restored progress and saved practice sessions from backup.');
        } else {
          setBackupMessage('Unrecognized backup file format.');
        }
      } catch {
        setBackupMessage('Could not read the selected JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Practice Progress Strip */}
      <section>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {t.views.sessionsTitle}
            </h1>
            <p className="mt-1.5 text-sm text-[#696054] dark:text-[#A69C8E]">
              {t.views.sessionsSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCsvExport('verse-progress')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] whitespace-nowrap dark:bg-[#4ADE80] dark:text-[#141311] dark:hover:bg-[#86EFAC]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Progress CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {backupMessage && (
          <p className="mt-3 text-xs font-medium text-[#1E3A8A] dark:text-[#60A5FA]">
            {backupMessage}
          </p>
        )}

        {/* 4-Column Tabular Metrics Strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Daily Practice Streak', value: `${streakDays} ${streakDays === 1 ? 'day' : 'days'}` },
            { label: 'Verses Mastered', value: String(progressSummary.mastered) },
            { label: 'Active Study / Review', value: String(progressSummary.learning + progressSummary.review) },
            { label: 'Total Practice Playbacks', value: String(progressSummary.totalReps) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]"
            >
              <div className="text-xs text-[#696054] dark:text-[#A69C8E]">{stat.label}</div>
              <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Quick CSV Learning Reports Bar */}
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] px-4 py-3 sm:flex-row sm:items-center dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet
              className="h-4 w-4 shrink-0 text-[#166534] dark:text-[#4ADE80]"
              aria-hidden="true"
            />
            <div className="text-xs text-[#696054] dark:text-[#A69C8E]">
              <span className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                CSV Learning Reports:
              </span>{' '}
              Track mastery, Parsha completion, and daily study history in Excel or Google Sheets.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'verse-progress' as const, label: 'Verse Mastery' },
                { id: 'reading-summary' as const, label: 'Parsha Summary' },
                { id: 'learning-history' as const, label: 'History Log' },
                { id: 'daily-activity' as const, label: 'Daily Activity' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => onOpenCsvExport(btn.id)}
                className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] transition-colors hover:border-[#166534]/50 hover:text-[#166534] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:border-[#4ADE80]/50 dark:hover:text-[#86EFAC]"
              >
                {btn.label} (.csv)
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split: Saved Sessions List (7 cols) + Create New Session Form (5 cols) */}
      {/* Spaced-Repetition Smart Review Queue & Parsha / Bar Mitzvah Countdown Planner */}
      <ParshaPlannerPanel
        readings={readings}
        progress={progress}
        onJumpToReviewItem={onJumpToReviewItem}
        onStartGoalPractice={onStartGoalPractice}
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Saved Sessions List */}
        <section className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            Reusable Routines ({sessions.length})
          </h2>

          {sessions.length === 0 ? (
            <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-8 text-center dark:border-[#332E27] dark:bg-[#1E1C19]">
              <p className="text-sm text-[#696054] dark:text-[#A69C8E]">
                No saved practice sessions yet. Create one on the right to launch your favorite verse range and trope settings in a single click.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {sessions.map((session) => {
                const reading = readings.find((r) => r.id === session.readingId);
                const startV = reading?.verses[session.startIndex];
                const endV = reading?.verses[session.endIndex];

                return (
                  <article
                    key={session.id}
                    className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                          {session.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#696054] dark:text-[#A69C8E]">
                          <span>{reading ? reading.title : 'Removed reading'}</span>
                          {startV && endV && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">
                                {startV.chapter}:{startV.verse}–{endV.chapter}:{endV.verse}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            {session.layoutMode === 'tikkun'
                              ? 'Two-Column Tikkun'
                              : session.layoutMode === 'column'
                                ? 'Sefer Torah Column'
                                : 'Verse Focus'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{session.practiceMode} mode</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{session.tempo.toFixed(1)}x</span>
                        </div>

                        {session.notes && (
                          <p className="mt-2.5 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                            {session.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={!reading}
                          onClick={() => onLaunchSession(session)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:opacity-40 whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>Start Session</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShareSession(session)}
                          title="Copy shareable Gabbai/teacher assignment link for this session"
                          aria-label={`Copy shareable link for ${session.name}`}
                          className="rounded-lg border border-[#E4DCCB] p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1E3A8A] dark:border-[#332E27] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#60A5FA]"
                        >
                          {copiedSessionId === session.id ? (
                            <Check className="h-3.5 w-3.5 text-[#166534] dark:text-[#4ADE80]" aria-hidden="true" />
                          ) : (
                            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(session)}
                          aria-label={`Duplicate ${session.name}`}
                          className="rounded-lg border border-[#E4DCCB] p-2 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:border-[#332E27] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          aria-label={`Delete ${session.name}`}
                          className="rounded-lg border border-[#E4DCCB] p-2 text-[#696054] transition-colors hover:border-[#991B1B]/40 hover:text-[#991B1B] dark:border-[#332E27] dark:text-[#A69C8E] dark:hover:text-[#FCA5A5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Create New Session Builder */}
        <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 lg:col-span-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            New Practice Session
          </h2>
          <p className="mt-1 text-xs text-[#696054] dark:text-[#A69C8E]">
            Configure a focused verse drill and save it for one-click daily repetition.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="new-session-name"
                className="mb-1 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
              >
                Session Title
              </label>
              <input
                id="new-session-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Vayechulu Shabbat Polish"
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
              />
            </div>

            <div>
              <label
                htmlFor="new-session-reading"
                className="mb-1 block text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]"
              >
                Torah Reading
              </label>
              <select
                id="new-session-reading"
                value={readingId}
                onChange={(e) => handleReadingChange(e.target.value)}
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
              >
                {readings.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            {selectedReading && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-session-start"
                    className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    From Verse
                  </label>
                  <select
                    id="new-session-start"
                    value={startIndex}
                    onChange={(e) => setStartIndex(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    {selectedReading.verses.map((v, i) => (
                      <option key={`${v.chapter}:${v.verse}`} value={i}>
                        {v.chapter}:{v.verse}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-session-end"
                    className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    To Verse
                  </label>
                  <select
                    id="new-session-end"
                    value={endIndex}
                    onChange={(e) => setEndIndex(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    {selectedReading.verses.map((v, i) => (
                      <option key={`${v.chapter}:${v.verse}`} value={i}>
                        {v.chapter}:{v.verse}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-session-layout"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Layout
                </label>
                <select
                  id="new-session-layout"
                  value={layoutMode}
                  onChange={(e) => setLayoutMode(e.target.value as LayoutMode)}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                >
                  <option value="tikkun">Two-Column Tikkun</option>
                  <option value="focus">Verse Focus</option>
                  <option value="column">Sefer Torah Column (Amud)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="new-session-mode"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Guidance Mode
                </label>
                <select
                  id="new-session-mode"
                  value={practiceMode}
                  onChange={(e) => setPracticeMode(e.target.value as PracticeMode)}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                >
                  <option value="full">Full Study</option>
                  <option value="trope">Trope Only</option>
                  <option value="vowels">Vowels Only</option>
                  <option value="scroll">Sefer Torah Test</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-session-tempo"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Tempo ({tempo.toFixed(1)}x)
                </label>
                <input
                  id="new-session-tempo"
                  type="range"
                  min="0.6"
                  max="1.4"
                  step="0.1"
                  value={tempo}
                  onChange={(e) => setTempo(Number(e.target.value))}
                  className="mt-2 w-full accent-[#1E3A8A] dark:accent-[#60A5FA]"
                />
              </div>
              <div>
                <label
                  htmlFor="new-session-register"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Register
                </label>
                <select
                  id="new-session-register"
                  value={vocalRegister}
                  onChange={(e) => setVocalRegister(e.target.value as VocalRegister)}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs capitalize text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                >
                  <option value="bass">Bass</option>
                  <option value="baritone">Baritone</option>
                  <option value="tenor">Tenor</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="new-session-notes"
                className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
              >
                Study Notes
              </label>
              <textarea
                id="new-session-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Reminder about specific trope phrases or pronunciation..."
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Reusable Session</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
