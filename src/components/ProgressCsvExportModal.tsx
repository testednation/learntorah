import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  History,
  ListChecks,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { MasteryStatus, TorahReading, UiLanguage } from '../types/torah';
import {
  buildProgressCsvTable,
  DateRangePreset,
  ProgressCsvReportType,
  ProgressExportDataset,
  serializeCsvTable,
  triggerCsvDownload,
} from '../utils/progressCsvExporter';

interface ProgressCsvExportModalProps {
  isOpen: boolean;
  dataset: ProgressExportDataset;
  initialReportType?: ProgressCsvReportType;
  onClose: () => void;
}

interface CsvUiCopy {
  title: string;
  subtitle: string;
  closeAria: string;
  statTracked: string;
  statMastered: string;
  statPlaybacks: string;
  statActiveDays: string;
  streakSuffix: string;
  reportSectionLabel: string;
  reports: Record<ProgressCsvReportType, { label: string; desc: string }>;
  dateRange: string;
  dateAll: string;
  date7d: string;
  date30d: string;
  date90d: string;
  dateCustom: string;
  fromDate: string;
  toDate: string;
  masteryFilter: string;
  statusAll: string;
  statusMastered: string;
  statusLearning: string;
  statusReview: string;
  statusNotStarted: string;
  bookFilter: string;
  bookAll: string;
  includeHebrew: string;
  includePinned: string;
  previewTitle: string;
  rowsLabel: string;
  showingFirst: string;
  emptyTitle: string;
  emptyDesc: string;
  excelTip: string;
  copyCsv: string;
  copied: string;
  downloadCsv: string;
  downloadedNotice: string;
  cancel: string;
}

const CSV_UI_COPY: Record<UiLanguage, CsvUiCopy> = {
  en: {
    title: 'Export Practice Progress Report (CSV)',
    subtitle: 'Download your Torah learning history for Excel, Google Sheets, or Apple Numbers',
    closeAria: 'Close CSV export dialog',
    statTracked: 'Verses Tracked',
    statMastered: 'Mastered',
    statPlaybacks: 'Total Playbacks',
    statActiveDays: 'Active Days',
    streakSuffix: 'd streak',
    reportSectionLabel: '1. Choose Report Format',
    reports: {
      'verse-progress': {
        label: 'Verse Mastery',
        desc: 'Every practiced verse with status, playbacks & notes',
      },
      'reading-summary': {
        label: 'Parsha Summary',
        desc: 'Mastery rate & total reps grouped by Parsha or Holiday',
      },
      'learning-history': {
        label: 'Learning History',
        desc: 'Chronological log of playbacks, mastery & sessions',
      },
      'daily-activity': {
        label: 'Daily Activity',
        desc: 'Day-by-day consistency calendar & streak tracking',
      },
    },
    dateRange: 'Date Range',
    dateAll: 'All Time',
    date7d: 'Last 7 Days',
    date30d: 'Last 30 Days',
    date90d: 'Last 90 Days',
    dateCustom: 'Custom Range',
    fromDate: 'From',
    toDate: 'To',
    masteryFilter: 'Mastery Status',
    statusAll: 'All Statuses',
    statusMastered: 'Mastered',
    statusLearning: 'Learning',
    statusReview: 'Needs Review',
    statusNotStarted: 'Not Started',
    bookFilter: 'Torah Book',
    bookAll: 'All Books & Holidays',
    includeHebrew: 'Include Hebrew title columns (UTF-8 Excel compatible)',
    includePinned: 'Include pinned verses not yet practiced',
    previewTitle: 'Live CSV Preview',
    rowsLabel: 'rows',
    showingFirst: 'Showing first',
    emptyTitle: 'No matching practice rows yet',
    emptyDesc:
      'Play any verse or update its mastery status in Practice Studio to populate your learning report. You can still download a CSV header template below.',
    excelTip: 'UTF-8 with BOM enabled so Hebrew titles display cleanly in Excel & Sheets.',
    copyCsv: 'Copy CSV',
    copied: 'Copied CSV',
    downloadCsv: 'Download CSV Report',
    downloadedNotice: 'Downloaded CSV report:',
    cancel: 'Close',
  },
  he: {
    title: 'ייצוא דוח התקדמות בתרגול (CSV)',
    subtitle: 'הורידו את היסטוריית הלימוד שלכם ל-Excel, Google Sheets או Apple Numbers',
    closeAria: 'סגור חלון ייצוא CSV',
    statTracked: 'פסוקים במעקב',
    statMastered: 'שולט',
    statPlaybacks: 'סה״כ השמעות',
    statActiveDays: 'ימי תרגול',
    streakSuffix: ' ימי רצף',
    reportSectionLabel: '1. בחירת סוג דוח',
    reports: {
      'verse-progress': {
        label: 'שליטה לפי פסוק',
        desc: 'כל פסוק שתורגל עם סטטוס, חזרות והערות',
      },
      'reading-summary': {
        label: 'סיכום פרשות',
        desc: 'אחוז שליטה וחזרות מקובצים לפי פרשה או חג',
      },
      'learning-history': {
        label: 'יומן היסטוריה',
        desc: 'תיעוד כרונולוגי של השמעות, עדכוני שליטה וסשנים',
      },
      'daily-activity': {
        label: 'פעילות יומית',
        desc: 'יומן עקביות יומי ומעקב רצף תרגול',
      },
    },
    dateRange: 'טווח תאריכים',
    dateAll: 'כל הזמנים',
    date7d: '7 ימים אחרונים',
    date30d: '30 ימים אחרונים',
    date90d: '90 ימים אחרונים',
    dateCustom: 'טווח מותאם',
    fromDate: 'מתאריך',
    toDate: 'עד תאריך',
    masteryFilter: 'סטטוס שליטה',
    statusAll: 'כל הסטטוסים',
    statusMastered: 'שולט',
    statusLearning: 'בלמידה',
    statusReview: 'לחזרה',
    statusNotStarted: 'לא התחיל',
    bookFilter: 'חומש / מקור',
    bookAll: 'כל החומשים והחגים',
    includeHebrew: 'כלול עמודות כותרת בעברית (UTF-8 מותאם ל-Excel)',
    includePinned: 'כלול פסוקים מוצמדים שטרם תורגלו',
    previewTitle: 'תצוגה מקדימה של ה-CSV',
    rowsLabel: 'שורות',
    showingFirst: 'מציג',
    emptyTitle: 'אין עדיין רשומות תרגול תואמות',
    emptyDesc:
      'השמיעו פסוק או עדכנו את רמת השליטה בסטודיו התרגול כדי למלא את הדוח. ניתן גם להוריד תבנית כותרות CSV ריקה.',
    excelTip: 'קידוד UTF-8 BOM מופעל כדי שכותרות עבריות יופיעו תקין ב-Excel וב-Sheets.',
    copyCsv: 'העתק CSV',
    copied: 'ה-CSV הועתק',
    downloadCsv: 'הורד דוח CSV',
    downloadedNotice: 'דוח ה-CSV הורד:',
    cancel: 'סגור',
  },
  es: {
    title: 'Exportar Informe de Progreso (CSV)',
    subtitle: 'Descarga tu historial de aprendizaje de la Torá para Excel, Google Sheets o Numbers',
    closeAria: 'Cerrar diálogo de exportación CSV',
    statTracked: 'Versículos Seguidos',
    statMastered: 'Dominados',
    statPlaybacks: 'Reproducciones',
    statActiveDays: 'Días Activos',
    streakSuffix: 'd racha',
    reportSectionLabel: '1. Elegir Tipo de Informe',
    reports: {
      'verse-progress': {
        label: 'Dominio por Versículo',
        desc: 'Cada versículo practicado con estado, repeticiones y notas',
      },
      'reading-summary': {
        label: 'Resumen por Parashá',
        desc: 'Porcentaje de dominio y totales por Parashá o festividad',
      },
      'learning-history': {
        label: 'Historial Cronológico',
        desc: 'Registro de reproducciones, cambios de dominio y sesiones',
      },
      'daily-activity': {
        label: 'Actividad Diaria',
        desc: 'Calendario de constancia diaria y racha de estudio',
      },
    },
    dateRange: 'Rango de Fechas',
    dateAll: 'Todo el Historial',
    date7d: 'Últimos 7 Días',
    date30d: 'Últimos 30 Días',
    date90d: 'Últimos 90 Días',
    dateCustom: 'Personalizado',
    fromDate: 'Desde',
    toDate: 'Hasta',
    masteryFilter: 'Estado de Dominio',
    statusAll: 'Todos los Estados',
    statusMastered: 'Dominado',
    statusLearning: 'Aprendiendo',
    statusReview: 'Repasar',
    statusNotStarted: 'Sin Empezar',
    bookFilter: 'Libro de la Torá',
    bookAll: 'Todos los Libros',
    includeHebrew: 'Incluir columnas en hebreo (compatible con Excel UTF-8)',
    includePinned: 'Incluir versículos fijados aún no practicados',
    previewTitle: 'Vista Previa CSV',
    rowsLabel: 'filas',
    showingFirst: 'Mostrando primeras',
    emptyTitle: 'Aún no hay filas que coincidan',
    emptyDesc:
      'Reproduce un versículo o actualiza su dominio en el Estudio de Práctica para llenar tu informe. También puedes descargar la plantilla CSV.',
    excelTip: 'UTF-8 con BOM activado para que el hebreo se vea perfecto en Excel y Sheets.',
    copyCsv: 'Copiar CSV',
    copied: 'CSV Copiado',
    downloadCsv: 'Descargar Informe CSV',
    downloadedNotice: 'Informe CSV descargado:',
    cancel: 'Cerrar',
  },
  ru: {
    title: 'Экспорт отчёта о прогрессе (CSV)',
    subtitle: 'Скачайте историю изучения Торы для Excel, Google Таблиц или Apple Numbers',
    closeAria: 'Закрыть окно экспорта CSV',
    statTracked: 'Стихов в учёте',
    statMastered: 'Освоено',
    statPlaybacks: 'Прослушиваний',
    statActiveDays: 'Активных дней',
    streakSuffix: 'д серия',
    reportSectionLabel: '1. Выберите тип отчёта',
    reports: {
      'verse-progress': {
        label: 'Прогресс по стихам',
        desc: 'Каждый стих со статусом, повторами и заметками',
      },
      'reading-summary': {
        label: 'Сводка по главам',
        desc: 'Процент освоения и повторы по Паршам и праздникам',
      },
      'learning-history': {
        label: 'История занятий',
        desc: 'Хронология прослушиваний, статусов и сессий',
      },
      'daily-activity': {
        label: 'Дневная активность',
        desc: 'Календарь регулярности и статистика серии дней',
      },
    },
    dateRange: 'Период',
    dateAll: 'За всё время',
    date7d: 'Последние 7 дней',
    date30d: 'Последние 30 дней',
    date90d: 'Последние 90 дней',
    dateCustom: 'Свой период',
    fromDate: 'С',
    toDate: 'По',
    masteryFilter: 'Статус освоения',
    statusAll: 'Все статусы',
    statusMastered: 'Освоено',
    statusLearning: 'Изучаю',
    statusReview: 'Повторить',
    statusNotStarted: 'Не начато',
    bookFilter: 'Книга Торы',
    bookAll: 'Все книги и праздники',
    includeHebrew: 'Включить названия на иврите (UTF-8 для Excel)',
    includePinned: 'Включить закреплённые стихи без повторов',
    previewTitle: 'Предпросмотр CSV',
    rowsLabel: 'строк',
    showingFirst: 'Показаны первые',
    emptyTitle: 'Нет записей по выбранному фильтру',
    emptyDesc:
      'Прослушайте стих или отметьте его статус в Студии практики, чтобы наполнить отчёт. Можно также скачать пустой шаблон CSV.',
    excelTip: 'Включён UTF-8 BOM — текст на иврите откроется корректно в Excel и Google Таблицах.',
    copyCsv: 'Копировать CSV',
    copied: 'Скопировано',
    downloadCsv: 'Скачать CSV-отчёт',
    downloadedNotice: 'CSV-отчёт скачан:',
    cancel: 'Закрыть',
  },
  fr: {
    title: 'Exporter le rapport de progrès (CSV)',
    subtitle: 'Téléchargez votre historique d’étude de la Torah pour Excel, Google Sheets ou Numbers',
    closeAria: 'Fermer la fenêtre d’export CSV',
    statTracked: 'Versets Suivis',
    statMastered: 'Maîtrisés',
    statPlaybacks: 'Écoutes Totales',
    statActiveDays: 'Jours Actifs',
    streakSuffix: 'j série',
    reportSectionLabel: '1. Choisir le format du rapport',
    reports: {
      'verse-progress': {
        label: 'Maîtrise par Verset',
        desc: 'Chaque verset pratiqué avec statut, écoutes et notes',
      },
      'reading-summary': {
        label: 'Résumé par Paracha',
        desc: 'Taux de maîtrise et répétitions par Paracha ou fête',
      },
      'learning-history': {
        label: 'Historique d’Étude',
        desc: 'Journal chronologique des écoutes, statuts et sessions',
      },
      'daily-activity': {
        label: 'Activité Quotidienne',
        desc: 'Calendrier de régularité quotidienne et série active',
      },
    },
    dateRange: 'Période',
    dateAll: 'Tout l’historique',
    date7d: '7 derniers jours',
    date30d: '30 derniers jours',
    date90d: '90 derniers jours',
    dateCustom: 'Personnalisée',
    fromDate: 'Du',
    toDate: 'Au',
    masteryFilter: 'Niveau de Maîtrise',
    statusAll: 'Tous les statuts',
    statusMastered: 'Maîtrisé',
    statusLearning: 'En cours',
    statusReview: 'À réviser',
    statusNotStarted: 'Non commencé',
    bookFilter: 'Livre de la Torah',
    bookAll: 'Tous les livres et fêtes',
    includeHebrew: 'Inclure les titres en hébreu (UTF-8 compatible Excel)',
    includePinned: 'Inclure les versets épinglés non encore pratiqués',
    previewTitle: 'Aperçu CSV en direct',
    rowsLabel: 'lignes',
    showingFirst: 'Aperçu des',
    emptyTitle: 'Aucune ligne correspondante pour l’instant',
    emptyDesc:
      'Écoutez un verset ou mettez à jour sa maîtrise dans le Studio pour alimenter votre rapport. Vous pouvez tout de même télécharger un modèle CSV.',
    excelTip: 'UTF-8 avec BOM activé pour un affichage parfait de l’hébreu dans Excel et Sheets.',
    copyCsv: 'Copier le CSV',
    copied: 'CSV Copié',
    downloadCsv: 'Télécharger le CSV',
    downloadedNotice: 'Rapport CSV téléchargé :',
    cancel: 'Fermer',
  },
};

const REPORT_ICONS: Record<ProgressCsvReportType, React.FC<{ className?: string }>> = {
  'verse-progress': ListChecks,
  'reading-summary': BookOpen,
  'learning-history': History,
  'daily-activity': CalendarDays,
};

const BOOK_FILTER_OPTIONS: Array<{ value: 'all' | TorahReading['book']; label: string }> = [
  { value: 'Bereshit', label: 'Bereshit (Genesis)' },
  { value: 'Shemot', label: 'Shemot (Exodus)' },
  { value: 'Vayikra', label: 'Vayikra (Leviticus)' },
  { value: 'Bamidbar', label: 'Bamidbar (Numbers)' },
  { value: 'Devarim', label: 'Devarim (Deuteronomy)' },
  { value: 'Blessings', label: 'Torah Blessings' },
  { value: 'Custom', label: 'Custom Readings' },
];

export const ProgressCsvExportModal: React.FC<ProgressCsvExportModalProps> = ({
  isOpen,
  dataset,
  initialReportType = 'verse-progress',
  onClose,
}) => {
  const { lang } = useI18n();
  const copy = CSV_UI_COPY[lang] ?? CSV_UI_COPY.en;

  const [reportType, setReportType] = useState<ProgressCsvReportType>(initialReportType);
  const [dateRange, setDateRange] = useState<DateRangePreset>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MasteryStatus>('all');
  const [bookFilter, setBookFilter] = useState<'all' | TorahReading['book']>('all');
  const [includeHebrewColumns, setIncludeHebrewColumns] = useState(true);
  const [includePinnedUnpracticed, setIncludePinnedUnpracticed] = useState(true);
  const [copiedState, setCopiedState] = useState(false);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);

  const overviewStats = useMemo(() => {
    const entries = Object.values(dataset.progress);
    const tracked = entries.length;
    const mastered = entries.filter((e) => e.status === 'mastered').length;
    const playbacks = entries.reduce((sum, e) => sum + (e.practiceCount || 0), 0);
    const activeDaysCount = new Set([
      ...dataset.activityDays,
      ...dataset.practiceHistory.map((h) => h.date),
    ]).size;
    return { tracked, mastered, playbacks, activeDaysCount };
  }, [dataset.progress, dataset.activityDays, dataset.practiceHistory]);

  const table = useMemo(
    () =>
      buildProgressCsvTable(dataset, {
        reportType,
        dateRange,
        customStartDate,
        customEndDate,
        statusFilter,
        bookFilter,
        includeHebrewColumns,
        includePinnedUnpracticed,
      }),
    [
      dataset,
      reportType,
      dateRange,
      customStartDate,
      customEndDate,
      statusFilter,
      bookFilter,
      includeHebrewColumns,
      includePinnedUnpracticed,
    ]
  );

  if (!isOpen) return null;

  const previewRows = table.rows.slice(0, 8);
  const supportsStatusFilter =
    reportType === 'verse-progress' || reportType === 'learning-history';
  const supportsBookFilter = reportType !== 'daily-activity';
  const supportsHebrewToggle = reportType !== 'daily-activity';
  const supportsPinnedToggle =
    reportType === 'verse-progress' || reportType === 'reading-summary';

  const handleDownload = () => {
    const csv = serializeCsvTable(table, true);
    triggerCsvDownload(csv, table.filename);
    setDownloadedFile(table.filename);
    window.setTimeout(() => setDownloadedFile(null), 4000);
  };

  const handleCopy = async () => {
    try {
      const csv = serializeCsvTable(table, false);
      await navigator.clipboard.writeText(csv);
      setCopiedState(true);
      window.setTimeout(() => setCopiedState(false), 2200);
    } catch {
      // ignore clipboard permission error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#141311]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DCCB] bg-[#FFFFFF] px-5 py-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#166534]/12 text-[#166534] dark:bg-[#4ADE80]/15 dark:text-[#86EFAC]">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="csv-export-modal-title"
                className="font-display text-lg font-semibold text-[#1C1917] sm:text-xl dark:text-[#F2ECE1]"
              >
                {copy.title}
              </h2>
              <p className="text-xs text-[#696054] dark:text-[#A69C8E]">{copy.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="rounded-lg p-1.5 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Compact 4-Stat Overview */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: copy.statTracked, value: String(overviewStats.tracked) },
              { label: copy.statMastered, value: String(overviewStats.mastered) },
              { label: copy.statPlaybacks, value: String(overviewStats.playbacks) },
              {
                label: copy.statActiveDays,
                value: `${overviewStats.activeDaysCount}`,
                sub: `${dataset.streakDays}${copy.streakSuffix}`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2.5 dark:border-[#332E27] dark:bg-[#1E1C19]"
              >
                <div className="text-[11px] text-[#696054] dark:text-[#A69C8E]">{item.label}</div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-mono-tabular text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                    {item.value}
                  </span>
                  {item.sub && (
                    <span className="font-mono-tabular text-[11px] font-medium text-[#9A6B26] dark:text-[#E2B365]">
                      · {item.sub}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Report Format Selector */}
          <div>
            <div className="mb-2 text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {copy.reportSectionLabel}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  'verse-progress',
                  'reading-summary',
                  'learning-history',
                  'daily-activity',
                ] as ProgressCsvReportType[]
              ).map((type) => {
                const Icon = REPORT_ICONS[type];
                const active = reportType === type;
                const meta = copy.reports[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setReportType(type)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-start transition-colors ${
                      active
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 ring-1 ring-[#1E3A8A]/30 dark:border-[#60A5FA] dark:bg-[#60A5FA]/12 dark:ring-[#60A5FA]/30'
                        : 'border-[#E4DCCB] bg-[#FFFFFF] hover:border-[#1E3A8A]/40 dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:border-[#60A5FA]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? 'text-[#1E3A8A] dark:text-[#60A5FA]'
                            : 'text-[#696054] dark:text-[#A69C8E]'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-xs font-semibold ${
                          active
                            ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                            : 'text-[#1C1917] dark:text-[#F2ECE1]'
                        }`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#696054] dark:text-[#A69C8E]">
                      {meta.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Controls */}
          <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* Date Range */}
              <div>
                <label
                  htmlFor="csv-date-range"
                  className="mb-1 block text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  {copy.dateRange}
                </label>
                <select
                  id="csv-date-range"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value as DateRangePreset)}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                >
                  <option value="all">{copy.dateAll}</option>
                  <option value="7d">{copy.date7d}</option>
                  <option value="30d">{copy.date30d}</option>
                  <option value="90d">{copy.date90d}</option>
                  <option value="custom">{copy.dateCustom}</option>
                </select>
              </div>

              {/* Mastery Status Filter */}
              {supportsStatusFilter && (
                <div>
                  <label
                    htmlFor="csv-status-filter"
                    className="mb-1 block text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    {copy.masteryFilter}
                  </label>
                  <select
                    id="csv-status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | MasteryStatus)}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    <option value="all">{copy.statusAll}</option>
                    <option value="mastered">{copy.statusMastered}</option>
                    <option value="learning">{copy.statusLearning}</option>
                    <option value="review">{copy.statusReview}</option>
                    <option value="not_started">{copy.statusNotStarted}</option>
                  </select>
                </div>
              )}

              {/* Book Filter */}
              {supportsBookFilter && (
                <div>
                  <label
                    htmlFor="csv-book-filter"
                    className="mb-1 block text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    {copy.bookFilter}
                  </label>
                  <select
                    id="csv-book-filter"
                    value={bookFilter}
                    onChange={(e) =>
                      setBookFilter(e.target.value as 'all' | TorahReading['book'])
                    }
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  >
                    <option value="all">{copy.bookAll}</option>
                    {BOOK_FILTER_OPTIONS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {dateRange === 'custom' && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="csv-custom-start"
                    className="mb-1 block text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    {copy.fromDate}
                  </label>
                  <input
                    id="csv-custom-start"
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="csv-custom-end"
                    className="mb-1 block text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]"
                  >
                    {copy.toDate}
                  </label>
                  <input
                    id="csv-custom-end"
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                  />
                </div>
              </div>
            )}

            {(supportsHebrewToggle || supportsPinnedToggle) && (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#E4DCCB] pt-3 text-xs dark:border-[#332E27]">
                {supportsHebrewToggle && (
                  <label className="flex cursor-pointer items-center gap-2 text-[#1C1917] dark:text-[#F2ECE1]">
                    <input
                      type="checkbox"
                      checked={includeHebrewColumns}
                      onChange={(e) => setIncludeHebrewColumns(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                    />
                    <span>{copy.includeHebrew}</span>
                  </label>
                )}
                {supportsPinnedToggle && (
                  <label className="flex cursor-pointer items-center gap-2 text-[#1C1917] dark:text-[#F2ECE1]">
                    <input
                      type="checkbox"
                      checked={includePinnedUnpracticed}
                      onChange={(e) => setIncludePinnedUnpracticed(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[#E4DCCB] accent-[#1E3A8A]"
                    />
                    <span>{copy.includePinned}</span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Live Table Preview */}
          <div className="overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:border-[#332E27] dark:bg-[#1E1C19]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCB] bg-[#F3EDE1]/60 px-4 py-2.5 dark:border-[#332E27] dark:bg-[#26231F]/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  {copy.previewTitle}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                  ({table.rows.length} {copy.rowsLabel}
                  {table.rows.length > previewRows.length
                    ? ` · ${copy.showingFirst} ${previewRows.length}`
                    : ''}
                  )
                </span>
              </div>
              <code className="font-mono-tabular text-[11px] text-[#696054] dark:text-[#A69C8E]">
                {table.filename}
              </code>
            </div>

            {previewRows.length === 0 ? (
              <div className="px-5 py-7 text-center">
                <p className="text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                  {copy.emptyTitle}
                </p>
                <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                  {copy.emptyDesc}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-[#E4DCCB] bg-[#FAF7F0] dark:border-[#332E27] dark:bg-[#141311]">
                      {table.headers.map((header) => (
                        <th
                          key={header}
                          className="px-3 py-2 text-start text-[11px] font-semibold whitespace-nowrap text-[#696054] dark:text-[#A69C8E]"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DCCB]/70 dark:divide-[#332E27]/70">
                    {previewRows.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className="hover:bg-[#FAF7F0]/70 dark:hover:bg-[#141311]/60"
                      >
                        {row.map((cell, cellIdx) => (
                          <td
                            key={cellIdx}
                            className="max-w-[200px] truncate px-3 py-2 text-[#1C1917] dark:text-[#F2ECE1]"
                            title={cell}
                          >
                            {cell || (
                              <span className="text-[#696054]/50 dark:text-[#A69C8E]/40">—</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {downloadedFile && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-[#166534]/35 bg-[#166534]/10 px-3.5 py-2 text-xs font-medium text-[#166534] dark:border-[#4ADE80]/35 dark:bg-[#4ADE80]/12 dark:text-[#86EFAC]"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {copy.downloadedNotice}{' '}
                <code className="font-mono-tabular">{downloadedFile}</code>
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-3 border-t border-[#E4DCCB] bg-[#FFFFFF] px-5 py-3.5 sm:flex-row sm:items-center dark:border-[#332E27] dark:bg-[#1E1C19]">
          <p className="text-[11px] text-[#696054] dark:text-[#A69C8E]">{copy.excelTip}</p>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              {copiedState ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#166534] dark:text-[#4ADE80]" aria-hidden="true" />
                  <span>{copy.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.copyCsv}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14532D] dark:bg-[#4ADE80] dark:text-[#141311] dark:hover:bg-[#86EFAC]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.downloadCsv}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
