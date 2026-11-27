import React from 'react';
import { Printer } from 'lucide-react';
import { AppView } from '../types/torah';

interface TopNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenPrint: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'practice', label: 'Practice' },
  { id: 'generator', label: 'Generator' },
  { id: 'tropes', label: 'Trope Guide' },
  { id: 'library', label: 'Library' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'export', label: 'Export' },
];

export const TopNav: React.FC<TopNavProps> = ({ activeView, onSelectView, onOpenPrint }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DCCB] bg-[#FAF7F0]/95 backdrop-blur-sm dark:border-[#332E27] dark:bg-[#141311]/95">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('practice')}
          className="font-display text-lg font-semibold tracking-tight text-[#1C1917] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 dark:text-[#F2ECE1] dark:focus-visible:outline-[#60A5FA]"
        >
          Tikun Korim
        </button>

        {/* Zone 2: 4 Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-4 overflow-x-auto sm:gap-7"
        >
          {NAV_ITEMS.map((item) => {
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

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenPrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 sm:px-4 sm:text-sm dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};
