import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface BeginnerTooltipProps {
  title?: string;
  content: string;
  tip?: string;
  align?: 'left' | 'right' | 'center';
  ariaLabel?: string;
}

export const BeginnerTooltip: React.FC<BeginnerTooltipProps> = ({
  title,
  content,
  tip,
  align = 'center',
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const positionClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-label={ariaLabel || (title ? `Explain ${title}` : 'More info')}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1E3A8A] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A8A] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#60A5FA]"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <span
          role="tooltip"
          className={`absolute top-full z-50 mt-2 w-64 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] p-3 text-left text-xs leading-relaxed text-[#1C1917] shadow-lg dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] ${positionClass}`}
        >
          {title && (
            <span className="mb-1 block font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
              {title}
            </span>
          )}
          <span className="block font-normal text-[#44403C] dark:text-[#D6CEC2]">{content}</span>
          {tip && (
            <span className="mt-1.5 block border-t border-[#E4DCCB] pt-1.5 text-[11px] text-[#854D0E] dark:border-[#332E27] dark:text-[#FCD34D]">
              Tip: {tip}
            </span>
          )}
        </span>
      )}
    </span>
  );
};

interface StepBadgeProps {
  step: number;
  active?: boolean;
}

export const StepBadge: React.FC<StepBadgeProps> = ({ step, active = false }) => (
  <span
    aria-hidden="true"
    className={`inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full font-mono-tabular text-[10px] font-bold ${
      active
        ? 'bg-[#1E3A8A] text-white dark:bg-[#60A5FA] dark:text-[#141311]'
        : 'bg-[#F3EDE1] text-[#854D0E] ring-1 ring-[#E4DCCB] dark:bg-[#26231F] dark:text-[#FCD34D] dark:ring-[#332E27]'
    }`}
  >
    {step}
  </span>
);
