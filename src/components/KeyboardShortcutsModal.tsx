import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { StepBadge } from './BeginnerTooltip';

export interface ShortcutEntry {
  keys: string[];
  separator?: 'or' | '+' | '/';
  label: string;
  detail?: string;
}

export interface ShortcutGroup {
  step: number;
  title: string;
  subtitle: string;
  items: ShortcutEntry[];
}

const KeyCap: React.FC<{ label: string }> = ({ label }) => (
  <kbd
    dir="ltr"
    className="inline-flex min-w-[26px] items-center justify-center rounded-md border border-[#D8CCB7] bg-[#FAF7F0] px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#1C1917] shadow-[0_1px_0_rgba(28,25,23,0.12)] dark:border-[#443D33] dark:bg-[#141311] dark:text-[#F2ECE1] dark:shadow-[0_1px_0_rgba(0,0,0,0.45)]"
  >
    {label}
  </kbd>
);

const KeyCombo: React.FC<{
  keys: string[];
  separator?: 'or' | '+' | '/';
  orWord?: string;
}> = ({ keys, separator = 'or', orWord = 'or' }) => (
  <span dir="ltr" className="inline-flex shrink-0 items-center gap-1">
    {keys.map((k, idx) => (
      <React.Fragment key={k}>
        {idx > 0 && (
          <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">
            {separator === 'or' ? orWord : separator}
          </span>
        )}
        <KeyCap label={k} />
      </React.Fragment>
    ))}
  </span>
);

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t } = useI18n();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const shortcutGroups = useMemo<ShortcutGroup[]>(() => {
    const g = t.shortcuts.groups;
    return [
      {
        step: 1,
        title: g.navigation.title,
        subtitle: g.navigation.subtitle,
        items: [
          {
            keys: ['↓', 'J'],
            separator: 'or',
            label: g.navigation.nextVerse,
            detail: g.navigation.nextVerseDetail,
          },
          {
            keys: ['↑', 'K'],
            separator: 'or',
            label: g.navigation.prevVerse,
          },
          {
            keys: ['PgDn', 'Space'],
            separator: 'or',
            label: g.navigation.scrollDown,
            detail: g.navigation.scrollDownDetail,
          },
          {
            keys: ['PgUp', 'Shift + Space'],
            separator: 'or',
            label: g.navigation.scrollUp,
            detail: g.navigation.scrollUpDetail,
          },
          {
            keys: ['Home'],
            label: g.navigation.firstVerse,
          },
          {
            keys: ['End'],
            label: g.navigation.lastVerse,
            detail: g.navigation.lastVerseDetail,
          },
          {
            keys: ['O'],
            label: 'Table of Contents (TOC)',
            detail: 'Open Whole Torah & current reading outline',
          },
        ],
      },
      {
        step: 2,
        title: g.tikkunView.title,
        subtitle: g.tikkunView.subtitle,
        items: [
          {
            keys: ['T'],
            label: g.tikkunView.toggleLayout,
            detail: g.tikkunView.toggleLayoutDetail,
          },
          {
            keys: ['G'],
            label: 'Full Sefer Torah Column (Amud)',
            detail: 'View 42-line parchment column with marked start & surrounding context',
          },
          {
            keys: ['F', 'Shift + F'],
            separator: '/',
            label: g.tikkunView.cycleScript,
            detail: g.tikkunView.cycleScriptDetail,
          },
          {
            keys: ['1', '2', '3', '4'],
            separator: '/',
            label: g.tikkunView.practiceModes,
            detail: g.tikkunView.practiceModesDetail,
          },
          {
            keys: ['S'],
            label: g.tikkunView.swapColumns,
            detail: g.tikkunView.swapColumnsDetail,
          },
          {
            keys: ['X'],
            label: g.tikkunView.toggleBoxes,
            detail: g.tikkunView.toggleBoxesDetail,
          },
          {
            keys: ['I'],
            label: g.tikkunView.infiniteScroll,
            detail: g.tikkunView.infiniteScrollDetail,
          },
          {
            keys: ['Z'],
            label: 'Zen / Bimah Reading Mode',
            detail: 'Hide sidebars & chrome for full-width distraction-free reading (Esc exits)',
          },
          {
            keys: ['D'],
            label: g.tikkunView.toggleTheme,
            detail: g.tikkunView.toggleThemeDetail,
          },
        ],
      },
      {
        step: 3,
        title: g.audio.title,
        subtitle: g.audio.subtitle,
        items: [
          {
            keys: ['A', 'Enter'],
            separator: 'or',
            label: g.audio.playStop,
            detail: g.audio.playStopDetail,
          },
          {
            keys: ['L'],
            label: g.audio.loop,
            detail: g.audio.loopDetail,
          },
          {
            keys: ['['],
            label: g.audio.slowDown,
            detail: g.audio.slowDownDetail,
          },
          {
            keys: [']'],
            label: g.audio.speedUp,
            detail: g.audio.speedUpDetail,
          },
          {
            keys: ['Esc'],
            label: g.audio.stopClose,
          },
        ],
      },
      {
        step: 4,
        title: g.reading.title,
        subtitle: g.reading.subtitle,
        items: [
          {
            keys: ['V'],
            label: g.reading.veilStudy,
            detail: g.reading.veilStudyDetail,
          },
          {
            keys: ['C'],
            label: g.reading.tropeColors,
            detail: g.reading.tropeColorsDetail,
          },
          {
            keys: ['N'],
            label: g.reading.highContrastNikud,
            detail: g.reading.highContrastNikudDetail,
          },
          {
            keys: ['Y'],
            label: 'Yad Pointer (Word-by-Word Reveal)',
            detail: 'Hide nikud & tropes across the verse and reveal one word at a time',
          },
          {
            keys: ['←', '→'],
            separator: '/',
            label: 'Step Word in Yad Mode',
            detail: 'Move the Yad pointer forward or backward through the active verse',
          },
          {
            keys: ['H'],
            label: 'Highlight Learning & Review Verses',
            detail: 'Toggle visual tint and labels for Learning & Needs Review verses',
          },
          {
            keys: ['+', '-', '0'],
            separator: '/',
            label: g.reading.scaleText,
            detail: `${g.reading.scaleTextDetail} · ${g.reading.resetTextSize}`,
          },
          {
            keys: ['P'],
            label: g.bookmarks.pinVerse,
            detail: g.bookmarks.pinVerseDetail,
          },
          {
            keys: ['B'],
            label: g.bookmarks.openFavorites,
            detail: g.bookmarks.openFavoritesDetail,
          },
          {
            keys: ['?'],
            label: g.bookmarks.openShortcuts,
          },
        ],
      },
    ];
  }, [t]);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-shortcuts-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#1E1C19]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E4DCCB] bg-[#FFFFFF] px-6 py-4 dark:border-[#332E27] dark:bg-[#141311]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#60A5FA]">
              <Keyboard className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="keyboard-shortcuts-title"
                className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
              >
                {t.shortcuts.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                {t.shortcuts.subtitle}
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.shortcuts.closeAria}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Categorized Shortcut Grid */}
        <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-2">
          {shortcutGroups.map((group) => (
            <section
              key={group.step}
              aria-labelledby={`shortcut-group-${group.step}`}
              className="flex flex-col"
            >
              <div className="mb-3 flex items-center gap-2">
                <StepBadge step={group.step} active />
                <div>
                  <h3
                    id={`shortcut-group-${group.step}`}
                    className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    {group.title}
                  </h3>
                  <p className="text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    {group.subtitle}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E4DCCB] rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] dark:divide-[#332E27] dark:border-[#332E27] dark:bg-[#141311]">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                        {item.label}
                      </div>
                      {item.detail && (
                        <p className="mt-0.5 text-[11px] leading-snug text-[#696054] dark:text-[#A69C8E]">
                          {item.detail}
                        </p>
                      )}
                    </div>
                    <KeyCombo
                      keys={item.keys}
                      separator={item.separator}
                      orWord={t.shortcuts.orWord}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCB] bg-[#FFFFFF] px-6 py-3.5 text-xs text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]">
          <span>{t.shortcuts.pauseNotice}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            {t.shortcuts.gotIt}
          </button>
        </div>
      </div>
    </div>
  );
};

interface KeyboardShortcutsTriggerProps {
  onOpenModal: () => void;
  variant?: 'toolbar' | 'inline';
  align?: 'left' | 'right';
}

/**
 * Interactive button with a compact hover/focus cheat-sheet tooltip
 * that opens the full KeyboardShortcutsModal on click.
 */
export const KeyboardShortcutsTrigger: React.FC<KeyboardShortcutsTriggerProps> = ({
  onOpenModal,
  variant = 'toolbar',
  align = 'right',
}) => {
  const { t } = useI18n();
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setShowPreview(true)}
      onMouseLeave={() => setShowPreview(false)}
    >
      <button
        type="button"
        onClick={() => {
          setShowPreview(false);
          onOpenModal();
        }}
        onFocus={() => setShowPreview(true)}
        onBlur={() => setShowPreview(false)}
        aria-label={t.header.shortcutsTitle}
        className={
          variant === 'toolbar'
            ? 'inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F] dark:focus-visible:outline-[#60A5FA]'
            : 'inline-flex items-center gap-1.5 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#696054] transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA] dark:focus-visible:outline-[#60A5FA]'
        }
      >
        <Keyboard className={variant === 'toolbar' ? 'h-3.5 w-3.5' : 'h-3 w-3'} aria-hidden="true" />
        <span>
          {variant === 'toolbar' ? t.shortcuts.triggerKeys : t.shortcuts.triggerShortcuts}
        </span>
        <kbd className="hidden rounded border border-[#E4DCCB] bg-[#FAF7F0] px-1 font-mono-tabular text-[10px] text-[#696054] sm:inline dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]">
          ?
        </kbd>
      </button>

      {/* Instant hover/focus cheat-sheet tooltip preview */}
      {showPreview && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute top-full z-40 mt-2 hidden w-72 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-3.5 text-start shadow-xl sm:block dark:border-[#332E27] dark:bg-[#1E1C19] ${
            align === 'right' ? 'end-0' : 'start-0'
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E4DCCB] pb-1.5 dark:border-[#332E27]">
            <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              {t.shortcuts.quickTitle}
            </span>
            <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">
              {t.shortcuts.clickForAll}
            </span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">{t.shortcuts.quick.nextPrev}</span>
              <KeyCombo keys={['↓', '↑']} separator="/" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">
                {t.shortcuts.quick.scrollPage}
              </span>
              <KeyCombo keys={['Space']} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">
                {t.shortcuts.quick.layoutScript}
              </span>
              <span dir="ltr" className="inline-flex items-center gap-1">
                <KeyCap label="T" />
                <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">·</span>
                <KeyCap label="F" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">
                {t.shortcuts.quick.practiceModes}
              </span>
              <KeyCombo keys={['1–4']} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">{t.shortcuts.quick.playStop}</span>
              <KeyCombo keys={['A']} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">{t.shortcuts.quick.loopTempo}</span>
              <span dir="ltr" className="inline-flex items-center gap-1">
                <KeyCap label="L" />
                <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">·</span>
                <KeyCap label="[" />
                <KeyCap label="]" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">
                {t.shortcuts.quick.readingToggles}
              </span>
              <span dir="ltr" className="inline-flex items-center gap-1">
                <KeyCap label="V" />
                <KeyCap label="N" />
                <KeyCap label="C" />
                <KeyCap label="S" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">
                {t.shortcuts.quick.pinBookmarks}
              </span>
              <span dir="ltr" className="inline-flex items-center gap-1">
                <KeyCap label="P" />
                <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">·</span>
                <KeyCap label="B" />
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
