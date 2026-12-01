import React, { useState } from 'react';
import {
  BookDown,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FileSpreadsheet,
  FolderArchive,
  Globe,
  Loader2,
  Printer,
  Rocket,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { AppSettings, ScrollFont, TorahReading } from '../types/torah';
import { SCROLL_FONT_OPTIONS } from '../utils/hebrewParser';
import { ProgressCsvReportType } from '../utils/progressCsvExporter';
import {
  exportDeployableSiteZip,
  exportOfflineSingleHtml,
  exportWholeTorahEpub,
  ExportScope,
  LoadedTorahExportBundle,
  loadTorahExportBundle,
  TorahExportOptions,
} from '../utils/torahExporter';
import { CHUMASH_BOOKS, TOTAL_TORAH_VERSES } from '../utils/wholeTorah';
import { ContactFeedbackForm, FEEDBACK_EMAIL } from './ContactFeedbackForm';
import { ExportLivePreview } from './ExportLivePreview';

interface ExportDeployViewProps {
  activeReading: TorahReading;
  settings: AppSettings;
  progressCount: number;
  masteredCount: number;
  streakDays: number;
  onOpenCsvExport: (reportType?: ProgressCsvReportType) => void;
  onTriggerWholeTorahPdf: (bundle: LoadedTorahExportBundle, options: TorahExportOptions) => void;
}

export const ExportDeployView: React.FC<ExportDeployViewProps> = ({
  activeReading,
  settings,
  progressCount,
  masteredCount,
  streakDays,
  onOpenCsvExport,
  onTriggerWholeTorahPdf,
}) => {
  const { t } = useI18n();
  const [scope, setScope] = useState<ExportScope>('whole-torah');
  const [scrollFont, setScrollFont] = useState<ScrollFont>(settings.scrollFont);
  const [layout, setLayout] = useState<'tikkun' | 'study'>('tikkun');
  const [includeNikud, setIncludeNikud] = useState(true);
  const [includeTropes, setIncludeTropes] = useState(true);
  const [includeAliyot, setIncludeAliyot] = useState(settings.showAliyot);
  const [highlightBegedkefet, setHighlightBegedkefet] = useState(settings.highlightBegedkefet);
  const [swapColumns, setSwapColumns] = useState(settings.swapTikkunColumns);
  const [hideBoxes, setHideBoxes] = useState(settings.hideVerseBoxes);
  const [justifyTikkun, setJustifyTikkun] = useState(settings.justifyTikkun);
  const [includeVerseNumbers, setIncludeVerseNumbers] = useState(true);

  const [busyTask, setBusyTask] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [showLivePreview, setShowLivePreview] = useState<boolean>(true);

  const currentOptions: TorahExportOptions = {
    scope,
    scrollFont,
    layout,
    includeNikud,
    includeTropes,
    includeAliyot,
    highlightBegedkefet,
    swapColumns,
    hideBoxes,
    justifyTikkun,
    includeVerseNumbers,
  };

  const scopeMeta =
    scope === 'whole-torah'
      ? { label: 'Whole Torah (All 5 Books)', verses: TOTAL_TORAH_VERSES, parshiyot: 54 }
      : (() => {
          const b = CHUMASH_BOOKS.find((x) => x.key === scope) ?? CHUMASH_BOOKS[0];
          return {
            label: `Sefer ${b.book} (${b.englishName})`,
            verses: b.verses,
            parshiyot: b.key === 'bereshit' ? 12 : b.key === 'shemot' ? 11 : b.key === 'vayikra' ? 10 : b.key === 'bamidbar' ? 10 : 11,
          };
        })();

  const runTask = async (taskId: string, fn: () => Promise<void>) => {
    setBusyTask(taskId);
    setErrorMsg(null);
    setProgressPct(5);
    try {
      await fn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Export failed. Please try again.');
    } finally {
      setBusyTask(null);
    }
  };

  const handleDownloadEpub = () =>
    void runTask('epub', async () => {
      await exportWholeTorahEpub(currentOptions, (pct, lbl) => {
        setProgressPct(pct);
        setStatusLabel(lbl);
      });
    });

  const handleExportPdf = () =>
    void runTask('pdf', async () => {
      const bundle = await loadTorahExportBundle(scope, (pct, lbl) => {
        setProgressPct(Math.min(85, pct * 2));
        setStatusLabel(lbl);
      });
      setProgressPct(95);
      setStatusLabel(`Preparing ${bundle.totalVerses.toLocaleString()} verses for vector PDF print dialog...`);
      onTriggerWholeTorahPdf(bundle, currentOptions);
      setProgressPct(100);
      setStatusLabel('Print / Save PDF dialog opened.');
    });

  const handleDownloadSingleHtml = () =>
    void runTask('html', async () => {
      await exportOfflineSingleHtml(currentOptions, (pct, lbl) => {
        setProgressPct(pct);
        setStatusLabel(lbl);
      });
    });

  const handleDownloadSiteZip = () =>
    void runTask('zip', async () => {
      await exportDeployableSiteZip(currentOptions, (pct, lbl) => {
        setProgressPct(pct);
        setStatusLabel(lbl);
      });
    });

  const copyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(id);
      window.setTimeout(() => setCopiedCmd(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DCCB] pb-5 dark:border-[#332E27]">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            {t.views.exportTitle}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
            {t.views.exportSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowLivePreview((prev) => !prev)}
          aria-pressed={showLivePreview}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#FAF7F0] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
        >
          {showLivePreview ? (
            <>
              <EyeOff className="h-3.5 w-3.5 text-[#696054] dark:text-[#A69C8E]" aria-hidden="true" />
              <span>Hide Live Preview</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>Show Live Preview</span>
            </>
          )}
        </button>
      </div>

      {/* Live Progress / Status Banner */}
      {(busyTask || statusLabel || errorMsg) && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs ${
            errorMsg
              ? 'border-[#991B1B]/40 bg-[#991B1B]/10 text-[#991B1B] dark:border-[#FCA5A5]/40 dark:text-[#FCA5A5]'
              : 'border-[#1E3A8A]/30 bg-[#1E3A8A]/8 text-[#1E3A8A] dark:border-[#60A5FA]/35 dark:bg-[#60A5FA]/12 dark:text-[#93C5FD]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              {busyTask && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />}
              <span>{errorMsg ?? statusLabel}</span>
            </div>
            {busyTask && <span className="font-mono-tabular">{progressPct}%</span>}
          </div>
          {busyTask && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DCCB] dark:bg-[#332E27]">
              <div
                className="h-full rounded-full bg-[#1E3A8A] transition-all duration-200 dark:bg-[#60A5FA]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Shared Export Configuration + Side-by-Side Live Preview */}
      <div className={showLivePreview ? 'grid grid-cols-1 items-start gap-6 xl:grid-cols-12' : ''}>
        <section
          className={`rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19] ${
            showLivePreview ? 'xl:col-span-5' : ''
          }`}
        >
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              1. Configure Torah Scope &amp; Edition
            </h2>
            <span className="font-mono-tabular text-xs text-[#696054] dark:text-[#A69C8E]">
              {scopeMeta.label} · {scopeMeta.parshiyot} Parshiyot · {scopeMeta.verses.toLocaleString()} verses
            </span>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 ${
              showLivePreview ? 'md:grid-cols-2 xl:grid-cols-1' : 'md:grid-cols-3'
            }`}
          >
            {/* Scope */}
            <div>
              <label
                htmlFor="export-scope"
                className="mb-1.5 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
              >
                Torah Scope
              </label>
              <select
                id="export-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as ExportScope)}
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
              >
                <option value="whole-torah">
                  Whole Torah — All 5 Books (5,846 verses)
                </option>
                {CHUMASH_BOOKS.map((b) => (
                  <option key={b.key} value={b.key}>
                    Sefer {b.book} ({b.englishName}) — {b.verses.toLocaleString()} verses
                  </option>
                ))}
              </select>
            </div>

            {/* Script Font */}
            <div>
              <label
                htmlFor="export-script-font"
                className="mb-1.5 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
              >
                Embedded Hebrew Font (9 Scripts)
              </label>
              <select
                id="export-script-font"
                value={scrollFont}
                onChange={(e) => setScrollFont(e.target.value as ScrollFont)}
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
              >
                {SCROLL_FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label} — {f.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Layout */}
            <div className={showLivePreview ? 'md:col-span-2 xl:col-span-1' : ''}>
              <span className="mb-1.5 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]">
                Page Layout (PDF &amp; EPUB)
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#141311]">
                {(
                  [
                    { id: 'tikkun' as const, label: 'Two-Column Tikkun' },
                    { id: 'study' as const, label: 'Vocalized Study' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLayout(l.id)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                      layout === l.id
                        ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                        : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Fine-Grained Checkboxes */}
          <div
            className={`mt-4 grid gap-x-5 gap-y-2.5 border-t border-[#E4DCCB] pt-4 text-xs dark:border-[#332E27] ${
              showLivePreview ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {[
              { label: 'Include Aliyot (ראשון–שביעי)', checked: includeAliyot, set: setIncludeAliyot },
              { label: 'Highlight Bet / Vet (בּ vs ב)', checked: highlightBegedkefet, set: setHighlightBegedkefet },
              { label: 'Include Nikud', checked: includeNikud, set: setIncludeNikud },
              { label: 'Include Tropes', checked: includeTropes, set: setIncludeTropes },
              { label: 'Switch Columns', checked: swapColumns, set: setSwapColumns },
              { label: 'Remove Boxes', checked: hideBoxes, set: setHideBoxes },
              { label: 'Justify Text', checked: justifyTikkun, set: setJustifyTikkun },
              { label: 'Verse Numbers', checked: includeVerseNumbers, set: setIncludeVerseNumbers },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex cursor-pointer items-center gap-2 text-[#1C1917] dark:text-[#F2ECE1]"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="h-3.5 w-3.5 shrink-0 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </section>

        {showLivePreview && (
          <div className="xl:col-span-7 xl:sticky xl:top-20">
            <ExportLivePreview
              options={currentOptions}
              activeReading={activeReading}
              settings={settings}
            />
          </div>
        )}
      </div>

      {/* Download Cards Grid: EPUB, PDF, Offline Single HTML, Deployable Site ZIP */}
      <section>
        <h2 className="mb-3 font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
          2. Download Whole Torah &amp; Offline Packages
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* EPUB Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]">
                  <BookDown className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    Download EPUB 3.0 E-Book
                  </h3>
                  <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                    Apple Books, Kindle, Kobo, Google Play Books &amp; Calibre
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Generates a right-to-left EPUB book with an embedded TrueType Hebrew font, full Table of Contents for all {scopeMeta.parshiyot} Parshiyot, inline Aliyah markers, and side-by-side Tikkun columns.
              </p>
            </div>
            <button
              type="button"
              disabled={Boolean(busyTask)}
              onClick={handleDownloadEpub}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] disabled:opacity-50 dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
            >
              <BookDown className="h-4 w-4" aria-hidden="true" />
              <span>Download {scope === 'whole-torah' ? 'Whole Torah' : 'Book'} (.epub)</span>
            </button>
          </div>

          {/* Vector PDF Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#9A6B26]/12 text-[#854D0E] dark:bg-[#E2B365]/18 dark:text-[#FCD34D]">
                  <Printer className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    Save Whole Torah PDF (Vector)
                  </h3>
                  <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                    True OpenType nikud, dagesh &amp; cantillation shaping
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Typesets a lightweight fixed-table printable edition with cover page, Parsha index, page breaks per Parsha, and Aliyah headers. Choose <strong>&ldquo;Save as PDF&rdquo;</strong> in the print dialog.
                {scope === 'whole-torah'
                  ? ' Tip: Selecting a single Sefer (e.g., Bereshit) opens print preview in ~1 second; all 5 books (~450 pages) may take a few seconds to paginate.'
                  : ''}
              </p>
            </div>
            <button
              type="button"
              disabled={Boolean(busyTask)}
              onClick={handleExportPdf}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-[#9A6B26]/50 bg-[#9A6B26]/12 px-4 py-2.5 text-xs font-semibold text-[#854D0E] transition-colors hover:bg-[#9A6B26]/20 disabled:opacity-50 dark:border-[#E2B365]/45 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Generate {scope === 'whole-torah' ? 'Whole Torah' : 'Book'} PDF</span>
            </button>
          </div>

          {/* Single-File Offline HTML Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#166534]/12 text-[#166534] dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]">
                  <FileCode2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    Download Offline Standalone HTML
                  </h3>
                  <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                    1 single file — double-click to open anywhere offline
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Bundles the interactive Tikkun viewer, embedded Hebrew font, Parsha &amp; Aliyah navigation, Bet/Vet toggle, font sliders, dark mode, and Print-to-PDF inside a single self-contained <code>.html</code> file.
              </p>
            </div>
            <button
              type="button"
              disabled={Boolean(busyTask)}
              onClick={handleDownloadSingleHtml}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-4 py-2.5 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#F3EDE1] disabled:opacity-50 dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>Download Single-File Offline (.html)</span>
            </button>
          </div>

          {/* Deployable Static Site ZIP Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#60A5FA]">
                  <FolderArchive className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    Download Offline / Deploy Site ZIP
                  </h3>
                  <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                    Ready for Vercel, Netlify Drop, Cloudflare &amp; GitHub Pages
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Includes <code>index.html</code>, all 5 Torah JSON books, all 9 Hebrew script fonts (Ashkenaz, Arizal, Sepharadi, Yemenite/Taj, Taamey Ashkenaz, Vilna, Shofar, Rashi &amp; Clear Nikud), <code>vercel.json</code>, <code>netlify.toml</code>, <code>_headers</code>, and a 1-minute deploy README.
              </p>
            </div>
            <button
              type="button"
              disabled={Boolean(busyTask)}
              onClick={handleDownloadSiteZip}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-[#1E3A8A]/40 bg-[#1E3A8A]/10 px-4 py-2.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/18 disabled:opacity-50 dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]"
            >
              <FolderArchive className="h-4 w-4" aria-hidden="true" />
              <span>Download Deployable Site (.zip)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Practice Progress CSV Reports Section */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#166534]/12 text-[#166534] dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                Practice Progress Reports (CSV)
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Export your verse mastery, Parsha completion summaries, chronological learning history, and daily practice streak as UTF-8 CSV files for Excel, Google Sheets, or Apple Numbers.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                <span>{progressCount} verses tracked</span>
                <span aria-hidden="true">·</span>
                <span>{masteredCount} mastered</span>
                <span aria-hidden="true">·</span>
                <span>{streakDays}d current streak</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenCsvExport('verse-progress')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] dark:bg-[#4ADE80] dark:text-[#141311] dark:hover:bg-[#86EFAC]"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Configure &amp; Export CSV</span>
          </button>
        </div>
      </section>

      {/* Deploy to Vercel / Netlify / Cloudflare / GitHub Guide */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="mb-4 flex items-center gap-2.5">
          <Rocket className="h-5 w-5 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              3. Deploy to Vercel, Netlify, Cloudflare Pages, or GitHub Pages
            </h2>
            <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
              Download the Deployable Site ZIP above (already configured with vercel.json, netlify.toml, and _headers) and host your own permanent copy for free.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              id: 'vercel',
              name: 'Vercel',
              badge: 'CLI or GitHub Import',
              steps: 'Unzip the downloaded bundle, then run the command below inside the folder (or push to GitHub and import into Vercel):',
              command: 'npx vercel --prod',
              url: 'https://vercel.com/new',
              linkLabel: 'Open Vercel New Project',
            },
            {
              id: 'netlify',
              name: 'Netlify Drop',
              badge: 'Fastest · Drag & Drop ZIP',
              steps: 'No CLI or Git required—open Netlify Drop and drag your downloaded ZIP file straight onto the browser window:',
              command: 'npx netlify-cli deploy --prod --dir=.',
              url: 'https://app.netlify.com/drop',
              linkLabel: 'Open Netlify Drop',
            },
            {
              id: 'cloudflare',
              name: 'Cloudflare Pages',
              badge: 'Direct Upload or Wrangler',
              steps: 'Go to Cloudflare Workers & Pages -> Create -> Pages -> Direct Upload and drop the ZIP, or deploy via CLI:',
              command: 'npx wrangler pages deploy . --project-name=tikun-korim',
              url: 'https://dash.cloudflare.com/',
              linkLabel: 'Open Cloudflare Dashboard',
            },
            {
              id: 'github',
              name: 'GitHub Pages / Local Server',
              badge: 'Static Hosting',
              steps: 'Push the unzipped files to a GitHub repository and enable Settings -> Pages (main branch), or preview locally offline:',
              command: 'npx serve .',
              url: 'https://github.com/new',
              linkLabel: 'Create GitHub Repository',
            },
          ].map((host) => (
            <div
              key={host.id}
              className="flex flex-col justify-between rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] p-4 dark:border-[#332E27] dark:bg-[#141311]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    <Globe className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
                    <span>{host.name}</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]">
                    {host.badge}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                  {host.steps}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2.5 py-1.5 font-mono-tabular text-[11px] text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1]">
                  <code className="truncate">{host.command}</code>
                  <button
                    type="button"
                    onClick={() => void copyCommand(host.id, host.command)}
                    aria-label={`Copy ${host.name} command`}
                    className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[#1E3A8A] hover:bg-[#F3EDE1] dark:text-[#60A5FA] dark:hover:bg-[#26231F]"
                  >
                    {copiedCmd === host.id ? (
                      <>
                        <Check className="h-3 w-3 text-[#166534] dark:text-[#4ADE80]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <a
                href={host.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
              >
                <span>{host.linkLabel}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Feedback Section */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
            4. Contact &amp; Feedback
          </h2>
          <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
            Have a feature request, cantillation note, or feedback? Reach out directly to{' '}
            <a
              href={`mailto:${FEEDBACK_EMAIL}`}
              className="font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
            >
              {FEEDBACK_EMAIL}
            </a>
            .
          </p>
        </div>

        <ContactFeedbackForm activeReading={activeReading} settings={settings} />
      </section>
    </div>
  );
};
