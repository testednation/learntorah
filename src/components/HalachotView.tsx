import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  HelpCircle,
  Loader2,
  Scale,
  Search,
  ScrollText,
  X,
} from 'lucide-react';
import {
  ALIYOT_OCCASIONS_TABLE,
  BIMAH_MISTAKE_SCENARIOS,
  BIRCHOT_HATORAH_TEXTS,
  HALACHA_CATEGORIES,
  HalachaCategoryId,
  KRIAS_HATORAH_HALACHOT,
} from '../data/kriasHatorahHalachot';
import { TorahReading } from '../types/torah';
import { loadTorahReadingFromRef } from '../utils/wholeTorah';

interface HalachotViewProps {
  onOpenBuiltInTorah: (reading: TorahReading) => void;
}

type QuickToolTab = 'mistakes' | 'aliyot' | 'berachot';

export const HalachotView: React.FC<HalachotViewProps> = ({ onOpenBuiltInTorah }) => {
  const [activeQuickTool, setActiveQuickTool] = useState<QuickToolTab>('mistakes');
  const [selectedMistakeId, setSelectedMistakeId] = useState<string>(BIMAH_MISTAKE_SCENARIOS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<'all' | HalachaCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(KRIAS_HATORAH_HALACHOT.slice(0, 6).map((h) => h.id))
  );
  const [loadingPracticeRef, setLoadingPracticeRef] = useState<string | null>(null);
  const [practiceError, setPracticeError] = useState<string | null>(null);

  const selectedMistake =
    BIMAH_MISTAKE_SCENARIOS.find((s) => s.id === selectedMistakeId) ?? BIMAH_MISTAKE_SCENARIOS[0];

  const filteredHalachot = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KRIAS_HATORAH_HALACHOT.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.hebrewTitle.includes(q) ||
        item.ruling.toLowerCase().includes(q) ||
        item.sources.toLowerCase().includes(q) ||
        item.details.some((d) => d.toLowerCase().includes(q)) ||
        (item.customsNote?.toLowerCase().includes(q) ?? false) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [categoryFilter, searchQuery]);

  const groupedHalachot = useMemo(() => {
    return HALACHA_CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredHalachot.filter((item) => item.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredHalachot]);

  const allVisibleExpanded =
    filteredHalachot.length > 0 && filteredHalachot.every((item) => expandedIds.has(item.id));

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleExpandAll = () => {
    if (allVisibleExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(filteredHalachot.map((i) => i.id)));
    }
  };

  const handleOpenPracticeRef = async (ref: string) => {
    setPracticeError(null);
    setLoadingPracticeRef(ref);
    try {
      const reading = await loadTorahReadingFromRef(ref);
      onOpenBuiltInTorah(reading);
    } catch (err) {
      setPracticeError(err instanceof Error ? err.message : 'Unable to open Torah passage.');
    } finally {
      setLoadingPracticeRef(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4DCCB] pb-6 lg:flex-row lg:items-end dark:border-[#332E27]">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#696054] dark:text-[#A69C8E]">
            <span dir="rtl" className="font-hebrew-study-classic text-sm font-semibold text-[#854D0E] dark:text-[#FCD34D]">
              הלכות קריאת התורה
            </span>
            <span aria-hidden="true">·</span>
            <span>Shulchan Aruch Orach Chaim 135–149</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{KRIAS_HATORAH_HALACHOT.length} Practical Laws</span>
            <span aria-hidden="true">·</span>
            <span>100% Built-in Offline</span>
          </div>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#1C1917] [text-wrap:balance] dark:text-[#F2ECE1]">
            Halachot of Krias HaTorah
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#696054] dark:text-[#A69C8E]">
            Essential laws of public Torah reading for Baalei Korei, Gabbaim, and Olim—covering
            preparation, correcting mistakes on the Bimah, Aliyah order and minimums, Birchot
            HaTorah, scroll errors, and special readings.
          </p>
        </div>

        {/* Interactive Quick Reference Switcher */}
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 self-start lg:self-end dark:bg-[#1E1C19]">
          <button
            type="button"
            onClick={() => setActiveQuickTool('mistakes')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeQuickTool === 'mistakes'
                ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bimah Mistake Helper</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveQuickTool('aliyot')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeQuickTool === 'aliyot'
                ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Aliyot Count Table</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveQuickTool('berachot')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeQuickTool === 'berachot'
                ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Birchot HaTorah</span>
          </button>
        </div>
      </div>

      {/* Interactive Top Reference Panel (One Dominant Practical Anchor) */}
      <section
        aria-label="Quick Halachic Reference Tools"
        className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-6 dark:border-[#332E27] dark:bg-[#1E1C19]"
      >
        {activeQuickTool === 'mistakes' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Mistake on the Bimah? Quick Decision Guide
                </h2>
                <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                  Select what happened during leyning to see the immediate practical ruling (Halacha L’Maaseh).
                </p>
              </div>
              <span className="text-xs text-[#696054] dark:text-[#A69C8E]">
                Shulchan Aruch O.C. 142–143
              </span>
            </div>

            {/* Scenario Selector Buttons */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {BIMAH_MISTAKE_SCENARIOS.map((scenario) => {
                const isSelected = scenario.id === selectedMistake.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setSelectedMistakeId(scenario.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 text-[#1C1917] dark:border-[#60A5FA] dark:bg-[#60A5FA]/14 dark:text-[#F2ECE1]'
                        : 'border-[#E4DCCB] bg-[#FAF7F0]/60 text-[#696054] hover:border-[#CBBFA8] hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311]/70 dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      {scenario.shortLabel}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#696054] dark:text-[#A69C8E]">
                      {scenario.question}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Verdict Readout */}
            <div className="border-t border-[#E4DCCB] pt-5 dark:border-[#332E27]">
              <div className="flex flex-wrap items-center gap-2.5">
                {selectedMistake.verdict === 'must-repeat' ? (
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 text-[#991B1B] dark:text-[#FCA5A5]"
                    aria-hidden="true"
                  />
                ) : selectedMistake.verdict === 'do-not-repeat' ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#166534] dark:text-[#86EFAC]"
                    aria-hidden="true"
                  />
                ) : (
                  <HelpCircle
                    className="h-4 w-4 shrink-0 text-[#9A6B26] dark:text-[#FCD34D]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`text-sm font-semibold ${
                    selectedMistake.verdict === 'must-repeat'
                      ? 'text-[#991B1B] dark:text-[#FCA5A5]'
                      : selectedMistake.verdict === 'do-not-repeat'
                        ? 'text-[#166534] dark:text-[#86EFAC]'
                        : 'text-[#854D0E] dark:text-[#FCD34D]'
                  }`}
                >
                  {selectedMistake.verdictLabel}
                </span>
                <span aria-hidden="true" className="text-xs text-[#696054] dark:text-[#A69C8E]">
                  ·
                </span>
                <span className="text-xs text-[#696054] dark:text-[#A69C8E]">
                  {selectedMistake.sources}
                </span>
              </div>

              <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]">
                {selectedMistake.action}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                {selectedMistake.explanation}
              </p>
              {selectedMistake.example && (
                <p className="mt-2 text-xs text-[#1C1917] dark:text-[#E5DDD0]">
                  <span className="font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                    Example:{' '}
                  </span>
                  {selectedMistake.example}
                </p>
              )}
            </div>
          </div>
        )}

        {activeQuickTool === 'aliyot' && (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Number of Aliyot &amp; Minimum Verses by Occasion
                </h2>
                <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                  Quick Bimah reference for Gabbaim and Baalei Korei (Shulchan Aruch O.C. 135, 137, 282, 423).
                </p>
              </div>
              <span className="text-xs text-[#696054] dark:text-[#A69C8E]">
                Shabbat allows Hosafot (extra Aliyot)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E4DCCB] text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
                    <th className="py-2.5 pr-4 font-semibold">Occasion</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Hebrew</th>
                    <th className="py-2.5 px-3 font-semibold">Aliyot</th>
                    <th className="py-2.5 px-3 font-semibold">Maftir</th>
                    <th className="py-2.5 px-3 font-semibold">Minimum Verses</th>
                    <th className="py-2.5 pl-3 font-semibold">Extra Aliyot (Hosafot)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DCCB]/75 dark:divide-[#332E27]">
                  {ALIYOT_OCCASIONS_TABLE.map((row) => (
                    <tr
                      key={row.occasion}
                      className="transition-colors hover:bg-[#FAF7F0]/70 dark:hover:bg-[#141311]/60"
                    >
                      <td className="py-2.5 pr-4 font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                        {row.occasion}
                      </td>
                      <td
                        dir="rtl"
                        className="py-2.5 px-3 text-right font-hebrew-study-classic text-sm text-[#854D0E] dark:text-[#FCD34D]"
                      >
                        {row.hebrew}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                        {row.aliyot}
                      </td>
                      <td className="py-2.5 px-3 text-[#1C1917] dark:text-[#E5DDD0]">
                        {row.maftir}
                      </td>
                      <td className="py-2.5 px-3 font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                        {row.minVerses}
                      </td>
                      <td className="py-2.5 pl-3 text-[#696054] dark:text-[#A69C8E]">
                        {row.canAddExtra}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeQuickTool === 'berachot' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  Birchot HaTorah — Complete Bimah Reference
                </h2>
                <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                  Vocalized Hebrew, clear transliteration, and step-by-step etiquette for anyone called for an Aliyah.
                </p>
              </div>
              <span className="text-xs text-[#696054] dark:text-[#A69C8E]">
                Shulchan Aruch O.C. 139:4–11
              </span>
            </div>

            <div className="divide-y divide-[#E4DCCB] dark:divide-[#332E27]">
              {BIRCHOT_HATORAH_TEXTS.map((block) => (
                <div key={block.id} className="py-4 first:pt-1 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                      {block.stage}
                    </span>
                    <span className="text-xs text-[#696054] dark:text-[#A69C8E]">
                      {block.title}
                    </span>
                  </div>
                  <p
                    dir="rtl"
                    className="mt-2.5 whitespace-pre-line font-hebrew-study-classic text-2xl leading-[2] text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    {block.hebrew}
                  </p>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-[#1C1917] dark:text-[#E5DDD0]">
                    {block.transliteration}
                  </p>
                  <p className="mt-1 text-xs italic leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                    “{block.translation}”
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#854D0E] dark:text-[#FCD34D]">
                    <span className="font-semibold">Bimah Etiquette: </span>
                    {block.tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Search & Category Filter Controls */}
      <section aria-label="Filter Halachot" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          {/* Category Segmented Buttons */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              All ({KRIAS_HATORAH_HALACHOT.length})
            </button>
            {HALACHA_CATEGORIES.map((cat) => {
              const count = KRIAS_HATORAH_HALACHOT.filter((h) => h.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat.id
                      ? 'bg-[#FFFFFF] font-semibold text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {cat.title} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input & Expand/Collapse All */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 lg:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search laws, siman, kohen, pasul…"
                aria-label="Search Halachot of Krias HaTorah"
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] py-1.5 pr-8 pl-8 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:focus:border-[#60A5FA]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleExpandAll}
              disabled={filteredHalachot.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] disabled:opacity-45 whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              {allVisibleExpanded ? (
                <>
                  <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Collapse All</span>
                </>
              ) : (
                <>
                  <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Expand All</span>
                </>
              )}
            </button>
          </div>
        </div>

        {practiceError && (
          <div className="rounded-lg border border-[#991B1B]/30 bg-[#991B1B]/8 px-4 py-2.5 text-xs text-[#991B1B] dark:border-[#FCA5A5]/30 dark:bg-[#991B1B]/20 dark:text-[#FCA5A5]">
            {practiceError}
          </div>
        )}
      </section>

      {/* Grouped Halachot Accordion Sections */}
      {groupedHalachot.length === 0 ? (
        <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] px-6 py-10 text-center dark:border-[#332E27] dark:bg-[#1E1C19]">
          <p className="text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
            No halachot matched “{searchQuery}”.
          </p>
          <p className="mt-1 text-xs text-[#696054] dark:text-[#A69C8E]">
            Try searching for terms like “mistake”, “kohen”, “3 verses”, “pasul”, “zachor”, or “142”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
            className="mt-4 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedHalachot.map(({ category, items }, sectionIdx) => (
            <section key={category.id} aria-labelledby={`halacha-cat-${category.id}`}>
              {/* Section Heading */}
              <div className="mb-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                    {String(sectionIdx + 1).padStart(2, '0')}.
                  </span>
                  <h2
                    id={`halacha-cat-${category.id}`}
                    className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    {category.title}
                  </h2>
                  <span
                    dir="rtl"
                    className="font-hebrew-study-classic text-base text-[#854D0E] dark:text-[#FCD34D]"
                  >
                    {category.hebrewTitle}
                  </span>
                </div>
                <span className="text-xs text-[#696054] dark:text-[#A69C8E]">
                  {category.simanRange} · {items.length}{' '}
                  {items.length === 1 ? 'topic' : 'topics'}
                </span>
              </div>

              {/* Clean Single-Elevation Container with Hairline Dividers */}
              <div className="divide-y divide-[#E4DCCB] overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#1E1C19]">
                {items.map((item) => {
                  const isOpen = expandedIds.has(item.id) || searchQuery.trim().length > 0;
                  return (
                    <article key={item.id} className="transition-colors">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(item.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAF7F0]/70 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E3A8A] dark:hover:bg-[#141311]/55 dark:focus-visible:outline-[#60A5FA]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                              {item.title}
                            </h3>
                            <span
                              dir="rtl"
                              className="font-hebrew-study-classic text-sm text-[#854D0E] dark:text-[#FCD34D]"
                            >
                              {item.hebrewTitle}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                            {item.ruling}
                          </p>
                        </div>

                        <span className="mt-0.5 shrink-0 text-[#696054] dark:text-[#A69C8E]">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[#E4DCCB]/60 bg-[#FAF7F0]/45 px-5 py-4 dark:border-[#332E27]/75 dark:bg-[#141311]/45">
                          <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed text-[#1C1917] dark:text-[#E5DDD0]">
                            {item.details.map((detail, idx) => (
                              <li key={idx}>{detail}</li>
                            ))}
                          </ul>

                          {item.customsNote && (
                            <p className="mt-3 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                              <span className="font-semibold text-[#854D0E] dark:text-[#FCD34D]">
                                Minhagim &amp; Opinions:{' '}
                              </span>
                              {item.customsNote}
                            </p>
                          )}

                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCB]/60 pt-3 dark:border-[#332E27]/75">
                            <span className="text-[11px] font-medium text-[#696054] dark:text-[#A69C8E]">
                              Sources: {item.sources}
                            </span>

                            {item.practiceRef && (
                              <button
                                type="button"
                                disabled={loadingPracticeRef === item.practiceRef.ref}
                                onClick={() => void handleOpenPracticeRef(item.practiceRef!.ref)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A8A]/35 bg-[#1E3A8A]/8 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/15 disabled:opacity-50 whitespace-nowrap dark:border-[#60A5FA]/40 dark:bg-[#60A5FA]/14 dark:text-[#93C5FD] dark:hover:bg-[#60A5FA]/22"
                              >
                                {loadingPracticeRef === item.practiceRef.ref ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span>Practice {item.practiceRef.label}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Respectful Halachic Disclaimer */}
      <footer className="border-t border-[#E4DCCB] pt-5 text-xs leading-relaxed text-[#696054] dark:border-[#332E27] dark:text-[#A69C8E]">
        <strong className="font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
          Study &amp; Bimah Reference Note:
        </strong>{' '}
        This guide summarizes widely accepted rulings from the Shulchan Aruch (Orach Chaim 134–149,
        685), Rema, Mishnah Berurah, Shulchan Aruch HaRav, and Sha’arei Ephraim. Customs vary across
        Ashkenazi, Chabad, Sephardic, and Yemenite communities—always consult your local Orthodox
        Rabbi for practical halachic questions (she’elot) in your congregation.
      </footer>
    </div>
  );
};
