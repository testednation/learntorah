import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { StepBadge } from './BeginnerTooltip';

export interface ShortcutEntry {
  keys: string[];
  separator?: 'or' | '+';
  label: string;
  detail?: string;
}

export interface ShortcutGroup {
  step: number;
  title: string;
  subtitle: string;
  items: ShortcutEntry[];
}

export const STUDIO_SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    step: 1,
    title: 'Navigation & Scrolling',
    subtitle: 'Move through verses, chapters, and infinite scroll',
    items: [
      {
        keys: ['↓', 'J'],
        separator: 'or',
        label: 'Next verse',
        detail: 'Auto-loads the next Torah chapter with Infinite Scroll',
      },
      {
        keys: ['↑', 'K'],
        separator: 'or',
        label: 'Previous verse',
      },
      {
        keys: ['PgDn', 'Space'],
        separator: 'or',
        label: 'Scroll down one page',
        detail: 'Steps to next verse in Focus view',
      },
      {
        keys: ['PgUp', 'Shift + Space'],
        separator: 'or',
        label: 'Scroll up one page',
        detail: 'Steps to previous verse in Focus view',
      },
      {
        keys: ['Home'],
        label: 'Jump to first verse',
      },
      {
        keys: ['End'],
        label: 'Jump to last loaded verse',
        detail: 'Also fetches the next chapter if Infinite Scroll is on',
      },
    ],
  },
  {
    step: 2,
    title: 'Playback Control',
    subtitle: 'Control cantillation audio without leaving the text',
    items: [
      {
        keys: ['A', 'Enter'],
        separator: 'or',
        label: 'Play or stop active verse',
        detail: 'Chants the selected verse with Ashkenaz/Chabad tropes',
      },
      {
        keys: ['L'],
        label: 'Toggle verse loop',
        detail: 'Repeats the current verse continuously for drilling',
      },
      {
        keys: ['['],
        label: 'Slow down tempo (−0.1×)',
        detail: 'Minimum 0.6× for careful beginner practice',
      },
      {
        keys: [']'],
        label: 'Speed up tempo (+0.1×)',
        detail: 'Maximum 1.4× for fluent reading pace',
      },
      {
        keys: ['Esc'],
        label: 'Stop audio / close modal',
      },
    ],
  },
  {
    step: 3,
    title: 'Bookmarking & Pins',
    subtitle: 'Save tricky verses and jump back instantly',
    items: [
      {
        keys: ['P'],
        label: 'Pin or unpin active verse',
        detail: 'Adds the highlighted verse to your quick-jump list',
      },
      {
        keys: ['B'],
        label: 'Open or close Pinned Verses',
        detail: 'Toggles the saved bookmarks drawer',
      },
    ],
  },
  {
    step: 4,
    title: 'Studio View & Help',
    subtitle: 'Self-testing and quick reference',
    items: [
      {
        keys: ['V'],
        label: 'Toggle Veil Study Column',
        detail: 'Blurs vowels in Two-Column Tikkun mode to test yourself',
      },
      {
        keys: ['?'],
        label: 'Open or close Keyboard Shortcuts',
      },
    ],
  },
];

const KeyCap: React.FC<{ label: string }> = ({ label }) => (
  <kbd className="inline-flex min-w-[26px] items-center justify-center rounded-md border border-[#D8CCB7] bg-[#FAF7F0] px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#1C1917] shadow-[0_1px_0_rgba(28,25,23,0.12)] dark:border-[#443D33] dark:bg-[#141311] dark:text-[#F2ECE1] dark:shadow-[0_1px_0_rgba(0,0,0,0.45)]">
    {label}
  </kbd>
);

const KeyCombo: React.FC<{ keys: string[]; separator?: 'or' | '+' | '/' }> = ({
  keys,
  separator = 'or',
}) => (
  <span className="inline-flex shrink-0 items-center gap-1">
    {keys.map((k, idx) => (
      <React.Fragment key={k}>
        {idx > 0 && (
          <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">{separator}</span>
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
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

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
                Keyboard Shortcuts
              </h2>
              <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                Navigate verses, control cantillation playback, and pin bookmarks hands-free
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Categorized Shortcut Grid */}
        <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-2">
          {STUDIO_SHORTCUT_GROUPS.map((group) => (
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
                    <KeyCombo keys={item.keys} separator={item.separator} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCB] bg-[#FFFFFF] px-6 py-3.5 text-xs text-[#696054] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]">
          <span>
            Shortcuts automatically pause while typing in search fields or bookmark notes.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            Got It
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
        aria-label="Open keyboard shortcuts guide (press ?)"
        className={
          variant === 'toolbar'
            ? 'inline-flex items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:bg-[#26231F] dark:focus-visible:outline-[#60A5FA]'
            : 'inline-flex items-center gap-1.5 rounded-md border border-[#E4DCCB] bg-[#FFFFFF] px-2 py-1 text-[11px] font-medium text-[#696054] transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA] dark:focus-visible:outline-[#60A5FA]'
        }
      >
        <Keyboard className={variant === 'toolbar' ? 'h-3.5 w-3.5' : 'h-3 w-3'} aria-hidden="true" />
        <span>{variant === 'toolbar' ? 'Keys' : 'Shortcuts'}</span>
        <kbd className="hidden rounded border border-[#E4DCCB] bg-[#FAF7F0] px-1 font-mono-tabular text-[10px] text-[#696054] sm:inline dark:border-[#332E27] dark:bg-[#141311] dark:text-[#A69C8E]">
          ?
        </kbd>
      </button>

      {/* Instant hover/focus cheat-sheet tooltip preview */}
      {showPreview && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute top-full z-40 mt-2 hidden w-72 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-3.5 text-left shadow-xl sm:block dark:border-[#332E27] dark:bg-[#1E1C19] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E4DCCB] pb-1.5 dark:border-[#332E27]">
            <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              Quick Keyboard Shortcuts
            </span>
            <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">
              Click for all
            </span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">Next / Prev verse</span>
              <KeyCombo keys={['↓', '↑']} separator="/" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">Smooth scroll page</span>
              <KeyCombo keys={['Space']} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">Play / Stop audio</span>
              <KeyCombo keys={['A']} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">Loop / Tempo</span>
              <span className="inline-flex items-center gap-1">
                <KeyCap label="L" />
                <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">·</span>
                <KeyCap label="[" />
                <KeyCap label="]" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">Pin verse / Bookmarks</span>
              <span className="inline-flex items-center gap-1">
                <KeyCap label="P" />
                <span className="text-[10px] text-[#696054] dark:text-[#A69C8E]">·</span>
                <KeyCap label="B" />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#696054] dark:text-[#A69C8E]">Veil study column</span>
              <KeyCombo keys={['V']} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
