import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Pencil, Pin, Search, Trash2, X } from 'lucide-react';
import { PinnedVerse } from '../types/torah';
import { toHebrewNumeral } from '../utils/hebrewParser';

interface PinnedVersesDrawerProps {
  isOpen: boolean;
  pinnedVerses: PinnedVerse[];
  activeReadingId: string;
  activeReadingTitle: string;
  currentVerseRefLabel: string;
  isCurrentVersePinned: boolean;
  onPinCurrentVerse: () => void;
  onJumpToPin: (pin: PinnedVerse) => void;
  onUpdatePinNote: (pinId: string, note: string) => void;
  onRemovePin: (pinId: string) => void;
  onClose: () => void;
}

export const PinnedVersesDrawer: React.FC<PinnedVersesDrawerProps> = ({
  isOpen,
  pinnedVerses,
  activeReadingId,
  activeReadingTitle,
  currentVerseRefLabel,
  isCurrentVersePinned,
  onPinCurrentVerse,
  onJumpToPin,
  onUpdatePinNote,
  onRemovePin,
  onClose,
}) => {
  const [scopeFilter, setScopeFilter] = useState<'all' | 'current'>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const currentReadingCount = useMemo(
    () => pinnedVerses.filter((p) => p.readingId === activeReadingId).length,
    [pinnedVerses, activeReadingId]
  );

  const filteredPins = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pinnedVerses.filter((p) => {
      if (scopeFilter === 'current' && p.readingId !== activeReadingId) return false;
      if (!q) return true;
      return (
        p.readingTitle.toLowerCase().includes(q) ||
        p.book.toLowerCase().includes(q) ||
        `${p.chapter}:${p.verse}`.includes(q) ||
        p.hebrewSnippet.includes(q) ||
        (p.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [pinnedVerses, scopeFilter, activeReadingId, query]);

  if (!isOpen) return null;

  const startEditNote = (pin: PinnedVerse) => {
    setEditingId(pin.id);
    setDraftNote(pin.note ?? '');
  };

  const commitEditNote = (pinId: string) => {
    onUpdatePinNote(pinId, draftNote.trim());
    setEditingId(null);
    setDraftNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pinned-verses-drawer-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-sm flex-col border-l border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#141311]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4DCCB] bg-[#FFFFFF] px-5 py-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div>
            <h2
              id="pinned-verses-drawer-title"
              className="flex items-center gap-2 font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
            >
              <Pin className="h-4 w-4 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <span>Pinned Verses</span>
              <span className="rounded bg-[#F3EDE1] px-1.5 py-0.5 font-mono-tabular text-xs font-medium text-[#696054] dark:bg-[#26231F] dark:text-[#A69C8E]">
                {pinnedVerses.length}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              Jump straight back to saved verses across any Parsha or book
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pinned verses sidebar"
            className="rounded-lg p-1.5 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Pin Current Verse Bar + Scope Filter */}
        <div className="space-y-2.5 border-b border-[#E4DCCB] bg-[#FAF7F0] px-5 py-3 dark:border-[#332E27] dark:bg-[#141311]">
          <button
            type="button"
            onClick={onPinCurrentVerse}
            className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              isCurrentVersePinned
                ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:border-[#1E3A8A]/45 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/45 dark:hover:text-[#60A5FA]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Pin
                className={`h-3.5 w-3.5 shrink-0 ${isCurrentVersePinned ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span className="truncate">
                {isCurrentVersePinned
                  ? `Pinned: ${currentVerseRefLabel}`
                  : `Pin Current Verse (${currentVerseRefLabel})`}
              </span>
            </span>
            <span className="shrink-0 text-[11px] opacity-80">
              {isCurrentVersePinned ? 'Unpin' : '+ Pin'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
            <button
              type="button"
              onClick={() => setScopeFilter('all')}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                scopeFilter === 'all'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              All Saved ({pinnedVerses.length})
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter('current')}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors truncate px-1 ${
                scopeFilter === 'current'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              This Reading ({currentReadingCount})
            </button>
          </div>

          {pinnedVerses.length >= 4 && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by Parsha, verse, or note..."
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] py-1.5 pr-3 pl-8 text-xs text-[#1C1917] placeholder:text-[#696054]/70 focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:placeholder:text-[#A69C8E]/70"
              />
            </div>
          )}
        </div>

        {/* Pinned List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {filteredPins.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E4DCCB] bg-[#FFFFFF]/70 p-6 text-center dark:border-[#332E27] dark:bg-[#1E1C19]/70">
              <Pin
                className="mx-auto h-6 w-6 text-[#9A6B26]/65 dark:text-[#E2B365]/65"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                {scopeFilter === 'current'
                  ? `No pinned verses in ${activeReadingTitle}`
                  : pinnedVerses.length === 0
                    ? 'No pinned verses yet'
                    : 'No matching bookmarks'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                Click the pin icon on any verse in the Tikkun center spine or Focus view to save tricky tropes, Aliyah starts, or review spots.
              </p>
            </div>
          ) : (
            filteredPins.map((pin) => {
              const isEditing = editingId === pin.id;
              const isSameReading = pin.readingId === activeReadingId;

              return (
                <div
                  key={pin.id}
                  className="group rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-3 transition-colors hover:border-[#1E3A8A]/45 dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:border-[#60A5FA]/45"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToPin(pin);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono-tabular text-xs font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                          {pin.book} {pin.chapter}:{pin.verse}
                        </span>
                        <span
                          dir="rtl"
                          className="font-hebrew-study-classic text-xs text-[#9A6B26] dark:text-[#E2B365]"
                        >
                          ({toHebrewNumeral(pin.verse)})
                        </span>
                        {isSameReading && (
                          <span className="rounded bg-[#1E3A8A]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#1E3A8A] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD]">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#696054] dark:text-[#A69C8E]">
                        {pin.readingTitle}
                      </div>
                      <div
                        dir="rtl"
                        className="mt-1.5 truncate font-hebrew-study-classic text-base leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]"
                      >
                        {pin.hebrewSnippet}
                      </div>
                    </button>

                    <div className="flex shrink-0 flex-col items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToPin(pin);
                          onClose();
                        }}
                        title="Jump to verse"
                        aria-label={`Jump to ${pin.book} ${pin.chapter}:${pin.verse}`}
                        className="rounded-md p-1.5 text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/10 dark:text-[#60A5FA] dark:hover:bg-[#60A5FA]/15"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditNote(pin)}
                        title="Add or edit reminder note"
                        aria-label="Edit note"
                        className="rounded-md p-1.5 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemovePin(pin.id)}
                        title="Remove pinned verse"
                        aria-label={`Unpin ${pin.book} ${pin.chapter}:${pin.verse}`}
                        className="rounded-md p-1.5 text-[#696054] transition-colors hover:bg-[#881337]/10 hover:text-[#881337] dark:text-[#A69C8E] dark:hover:bg-[#FB7185]/15 dark:hover:text-[#FB7185]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Optional Inline Note Editor or Display */}
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitEditNote(pin.id);
                      }}
                      className="mt-2 flex items-center gap-1.5 border-t border-[#E4DCCB] pt-2 dark:border-[#332E27]"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={draftNote}
                        onChange={(e) => setDraftNote(e.target.value)}
                        placeholder="e.g., Shalshelet trope, watch Kamatz Katan..."
                        className="min-w-0 flex-1 rounded-md border border-[#E4DCCB] bg-[#FAF7F0] px-2 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                      />
                      <button
                        type="submit"
                        aria-label="Save note"
                        className="inline-flex items-center gap-1 rounded-md bg-[#1E3A8A] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311]"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                    </form>
                  ) : pin.note ? (
                    <div className="mt-2 border-t border-[#E4DCCB]/70 pt-1.5 text-[11px] text-[#854D0E] dark:border-[#332E27]/70 dark:text-[#FCD34D]">
                      {pin.note}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

interface PinnedVersesQuickCardProps {
  pinnedVerses: PinnedVerse[];
  activeReadingId: string;
  currentVerseRefLabel: string;
  isCurrentVersePinned: boolean;
  onPinCurrentVerse: () => void;
  onJumpToPin: (pin: PinnedVerse) => void;
  onRemovePin: (pinId: string) => void;
  onOpenDrawer: () => void;
}

export const PinnedVersesQuickCard: React.FC<PinnedVersesQuickCardProps> = ({
  pinnedVerses,
  activeReadingId,
  currentVerseRefLabel,
  isCurrentVersePinned,
  onPinCurrentVerse,
  onJumpToPin,
  onRemovePin,
  onOpenDrawer,
}) => {
  // Prioritize pins from the current reading first, then recent pins from other readings
  const quickPins = useMemo(() => {
    const inCurrent = pinnedVerses.filter((p) => p.readingId === activeReadingId);
    const other = pinnedVerses.filter((p) => p.readingId !== activeReadingId);
    return [...inCurrent, ...other].slice(0, 4);
  }, [pinnedVerses, activeReadingId]);

  return (
    <div className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Pin className="h-3.5 w-3.5 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
          <h3 className="text-xs font-semibold tracking-wide text-[#1C1917] dark:text-[#F2ECE1]">
            Pinned Verses
          </h3>
          {pinnedVerses.length > 0 && (
            <span className="rounded bg-[#F3EDE1] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#696054] dark:bg-[#26231F] dark:text-[#A69C8E]">
              {pinnedVerses.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPinCurrentVerse}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              isCurrentVersePinned
                ? 'border-[#9A6B26]/55 bg-[#9A6B26]/14 text-[#854D0E] dark:border-[#E2B365]/55 dark:bg-[#E2B365]/18 dark:text-[#FCD34D]'
                : 'border-[#E4DCCB] bg-[#FAF7F0] text-[#1C1917] hover:bg-[#F3EDE1] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]'
            }`}
          >
            <Pin
              className={`h-3 w-3 ${isCurrentVersePinned ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isCurrentVersePinned ? 'Pinned' : `Pin ${currentVerseRefLabel}`}</span>
          </button>
          {pinnedVerses.length > 0 && (
            <button
              type="button"
              onClick={onOpenDrawer}
              className="text-[11px] font-medium text-[#1E3A8A] hover:underline whitespace-nowrap dark:text-[#60A5FA]"
            >
              All ({pinnedVerses.length})
            </button>
          )}
        </div>
      </div>

      {quickPins.length === 0 ? (
        <p className="mt-2.5 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
          Pin any verse from the Tikkun spine or Focus header to create a quick-jump bookmark list.
        </p>
      ) : (
        <div className="mt-2.5 space-y-1.5">
          {quickPins.map((pin) => (
            <div
              key={pin.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#E4DCCB]/80 bg-[#FAF7F0]/75 px-2.5 py-1.5 transition-colors hover:border-[#1E3A8A]/40 dark:border-[#332E27] dark:bg-[#141311]/75 dark:hover:border-[#60A5FA]/40"
            >
              <button
                type="button"
                onClick={() => onJumpToPin(pin)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono-tabular text-[11px] font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                    {pin.book} {pin.chapter}:{pin.verse}
                  </span>
                  <span
                    dir="rtl"
                    className="max-w-[140px] truncate font-hebrew-study-classic text-xs text-[#1C1917] dark:text-[#F2ECE1]"
                  >
                    {pin.hebrewSnippet}
                  </span>
                </div>
                {pin.note && (
                  <div className="mt-0.5 truncate text-[10px] text-[#854D0E] dark:text-[#FCD34D]">
                    {pin.note}
                  </div>
                )}
              </button>
              <button
                type="button"
                onClick={() => onRemovePin(pin.id)}
                aria-label={`Remove pin ${pin.book} ${pin.chapter}:${pin.verse}`}
                title="Unpin"
                className="shrink-0 rounded p-1 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#881337] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#FB7185]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
