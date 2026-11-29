import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { UI_LANGUAGES } from '../i18n/translations';
import { UiLanguage } from '../types/torah';

interface LanguageFlagIconProps {
  lang: UiLanguage;
  className?: string;
}

/**
 * Crisp inline SVG flags so every OS (Windows, macOS, Linux, iOS, Android)
 * renders true national flags instead of two-letter fallback text.
 */
export const LanguageFlagIcon: React.FC<LanguageFlagIconProps> = ({
  lang,
  className = 'h-3.5 w-5',
}) => {
  switch (lang) {
    case 'en':
      return (
        <svg
          viewBox="0 0 24 16"
          aria-hidden="true"
          className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/15 dark:ring-white/20`}
        >
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="0" width="24" height="1.35" fill="#B91C1C" />
          <rect y="2.65" width="24" height="1.35" fill="#B91C1C" />
          <rect y="5.3" width="24" height="1.35" fill="#B91C1C" />
          <rect y="7.95" width="24" height="1.35" fill="#B91C1C" />
          <rect y="10.6" width="24" height="1.35" fill="#B91C1C" />
          <rect y="13.25" width="24" height="1.35" fill="#B91C1C" />
          <rect y="15.2" width="24" height="0.8" fill="#B91C1C" />
          <rect width="10.5" height="9.2" fill="#1E3A8A" />
          <g fill="#FFFFFF">
            <circle cx="2.1" cy="2" r="0.6" />
            <circle cx="5.2" cy="2" r="0.6" />
            <circle cx="8.3" cy="2" r="0.6" />
            <circle cx="3.6" cy="4.6" r="0.6" />
            <circle cx="6.8" cy="4.6" r="0.6" />
            <circle cx="2.1" cy="7.2" r="0.6" />
            <circle cx="5.2" cy="7.2" r="0.6" />
            <circle cx="8.3" cy="7.2" r="0.6" />
          </g>
        </svg>
      );
    case 'he':
      return (
        <svg
          viewBox="0 0 24 16"
          aria-hidden="true"
          className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/15 dark:ring-white/20`}
        >
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="1.6" width="24" height="2.2" fill="#0038B8" />
          <rect y="12.2" width="24" height="2.2" fill="#0038B8" />
          <polygon
            points="12,4.8 14.7,9.5 9.3,9.5"
            fill="none"
            stroke="#0038B8"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <polygon
            points="12,11.2 14.7,6.5 9.3,6.5"
            fill="none"
            stroke="#0038B8"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'es':
      return (
        <svg
          viewBox="0 0 24 16"
          aria-hidden="true"
          className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/15 dark:ring-white/20`}
        >
          <rect width="24" height="16" fill="#AA151B" />
          <rect y="4" width="24" height="8" fill="#F1BF00" />
          <rect x="6" y="6.2" width="2.4" height="3.4" rx="0.5" fill="#AA151B" />
          <rect x="6.5" y="6.7" width="1.4" height="2.2" fill="#F1BF00" />
        </svg>
      );
    case 'ru':
      return (
        <svg
          viewBox="0 0 24 16"
          aria-hidden="true"
          className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/15 dark:ring-white/20`}
        >
          <rect width="24" height="5.35" y="0" fill="#FFFFFF" />
          <rect width="24" height="5.35" y="5.33" fill="#0039A6" />
          <rect width="24" height="5.35" y="10.66" fill="#D52B1E" />
        </svg>
      );
    case 'fr':
      return (
        <svg
          viewBox="0 0 24 16"
          aria-hidden="true"
          className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/15 dark:ring-white/20`}
        >
          <rect width="8" height="16" x="0" fill="#002395" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#ED2939" />
        </svg>
      );
  }
};

export const LanguageFlagSwitcher: React.FC = () => {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentMeta = UI_LANGUAGES.find((l) => l.code === lang) ?? UI_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.header.languageTitle}: ${currentMeta.nativeName}`}
        title={`${t.header.languageTitle} (${currentMeta.nativeName})`}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1E3A8A]/45 hover:bg-[#F3EDE1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/45 dark:hover:bg-[#26231F] dark:focus-visible:outline-[#60A5FA]"
      >
        <LanguageFlagIcon lang={currentMeta.code} />
        <span className="hidden font-mono-tabular text-[11px] sm:inline">
          {currentMeta.shortCode}
        </span>
        <ChevronDown
          className={`h-3 w-3 text-[#696054] transition-transform dark:text-[#A69C8E] ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.header.languageTitle}
          className="absolute end-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-1.5 shadow-xl dark:border-[#332E27] dark:bg-[#1E1C19]"
        >
          {UI_LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-start text-xs transition-colors ${
                  active
                    ? 'bg-[#1E3A8A]/10 font-semibold text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]'
                    : 'font-medium text-[#1C1917] hover:bg-[#F3EDE1] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <LanguageFlagIcon lang={item.code} />
                  <span>{item.nativeName}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="font-mono-tabular text-[10px] text-[#696054] dark:text-[#A69C8E]">
                    {item.shortCode}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
