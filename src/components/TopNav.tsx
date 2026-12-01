import React from 'react';
import { Keyboard, Mail, Printer, Star } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { AppView } from '../types/torah';
import { LanguageFlagSwitcher } from './LanguageFlagSwitcher';

interface TopNavProps {
  activeView: AppView;
  favoritesCount: number;
  pinnedCount: number;
  onSelectView: (view: AppView) => void;
  onOpenFavorites: () => void;
  onOpenFeedback: () => void;
  onOpenShortcuts: () => void;
  onOpenPrint: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  favoritesCount,
  pinnedCount,
  onSelectView,
  onOpenFavorites,
  onOpenFeedback,
  onOpenShortcuts,
  onOpenPrint,
}) => {
  const { t } = useI18n();
  const savedTotal = favoritesCount + pinnedCount;

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'practice', label: t.nav.practice },
    { id: 'generator', label: t.nav.generator },
    { id: 'tropes', label: t.nav.tropes },
    { id: 'halachot', label: t.nav.halachot },
    { id: 'library', label: t.nav.library },
    { id: 'sessions', label: t.nav.sessions },
    { id: 'export', label: t.nav.export },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DCCB] bg-[#FAF7F0]/95 backdrop-blur-sm dark:border-[#332E27] dark:bg-[#141311]/95">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('practice')}
          className="font-display text-lg font-semibold tracking-tight text-[#1C1917] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 dark:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
        >
          {t.brand}
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label={t.nav.primaryAria}
          className="flex items-center gap-4 overflow-x-auto sm:gap-6"
        >
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] dark:focus-visible:outline-[#60A5FA] ${
                  active
                    ? 'text-[#1E3A8A] dark:text-[#60A5FA]'
                    : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1E3A8A] dark:bg-[#60A5FA]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Header Shortcuts (Favorites, Feedback, Shortcuts, Language Flag) & Print CTA */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={onOpenFavorites}
            title={t.header.favoritesTitle}
            aria-label={
              savedTotal > 0
                ? `${t.header.favorites} (${savedTotal})`
                : t.header.favorites
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-[#696054] transition-colors hover:border-[#E4DCCB] hover:bg-[#FFFFFF] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 dark:text-[#A69C8E] dark:hover:border-[#332E27] dark:hover:bg-[#1E1C19] dark:hover:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
          >
            <Star
              className={`h-4 w-4 shrink-0 ${
                savedTotal > 0 ? 'fill-[#9A6B26]/25 text-[#9A6B26] dark:fill-[#E2B365]/25 dark:text-[#E2B365]' : ''
              }`}
              aria-hidden="true"
            />
            <span className="hidden xl:inline">{t.header.favorites}</span>
            {savedTotal > 0 && (
              <span className="font-mono-tabular text-[11px] font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                {savedTotal}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenFeedback}
            title={t.header.feedbackTitle}
            aria-label={t.header.feedbackTitle}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-transparent px-2 text-xs font-medium text-[#696054] transition-colors hover:border-[#E4DCCB] hover:bg-[#FFFFFF] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 dark:text-[#A69C8E] dark:hover:border-[#332E27] dark:hover:bg-[#1E1C19] dark:hover:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
          >
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">{t.header.feedback}</span>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            title={t.header.shortcutsTitle}
            aria-label={t.header.shortcutsTitle}
            className="hidden h-9 items-center gap-1 rounded-lg border border-transparent px-2 text-xs font-medium text-[#696054] transition-colors hover:border-[#E4DCCB] hover:bg-[#FFFFFF] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 md:inline-flex dark:text-[#A69C8E] dark:hover:border-[#332E27] dark:hover:bg-[#1E1C19] dark:hover:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
          >
            <Keyboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <kbd className="font-mono-tabular text-[11px] font-semibold">?</kbd>
          </button>

          <LanguageFlagSwitcher />

          <button
            type="button"
            onClick={onOpenPrint}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 sm:px-3.5 sm:text-sm dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.header.printPdf}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
