import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Pencil,
  Pin,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { FavoriteItem, PinnedVerse, TorahReading } from '../types/torah';
import { toHebrewNumeral } from '../utils/hebrewParser';

interface FavoritesDrawerProps {
  isOpen: boolean;
  initialTab?: 'favorites' | 'pins';
  favorites: FavoriteItem[];
  pinnedVerses: PinnedVerse[];
  activeReading: TorahReading;
  activeVerseIndex: number;
  onToggleFavoriteCurrent: () => void;
  onOpenFavorite: (fav: FavoriteItem) => void;
  onRemoveFavorite: (fav: FavoriteItem) => void;
  onTogglePinCurrentVerse: () => void;
  onJumpToPin: (pin: PinnedVerse) => void;
  onUpdatePinNote: (pinId: string, note: string) => void;
  onRemovePin: (pinId: string) => void;
  onClose: () => void;
}

export const FavoritesDrawer: React.FC<FavoritesDrawerProps> = ({
  isOpen,
  initialTab = 'favorites',
  favorites,
  pinnedVerses,
  activeReading,
  activeVerseIndex,
  onToggleFavoriteCurrent,
  onOpenFavorite,
  onRemoveFavorite,
  onTogglePinCurrentVerse,
  onJumpToPin,
  onUpdatePinNote,
  onRemovePin,
  onClose,
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'favorites' | 'pins'>(initialTab);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'current'>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const currentVerse =
    activeReading.verses[Math.max(0, Math.min(activeVerseIndex, activeReading.verses.length - 1))] ??
    activeReading.verses[0];
  const currentVerseRefLabel = currentVerse
    ? `${activeReading.book} ${currentVerse.chapter}:${currentVerse.verse}`
    : activeReading.title;
  const currentVersePinId = currentVerse
    ? `${activeReading.id}:${currentVerse.chapter}:${currentVerse.verse}`
    : '';
  const isCurrentReadingFavorited = favorites.some((f) => f.readingId === activeReading.id);
  const isCurrentVersePinned = pinnedVerses.some((p) => p.id === currentVersePinId);

  const currentReadingPinsCount = useMemo(
    () => pinnedVerses.filter((p) => p.readingId === activeReading.id).length,
    [pinnedVerses, activeReading.id]
  );

  const filteredPins = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pinnedVerses.filter((p) => {
      if (scopeFilter === 'current' && p.readingId !== activeReading.id) return false;
      if (!q) return true;
      return (
        p.readingTitle.toLowerCase().includes(q) ||
        p.book.toLowerCase().includes(q) ||
        `${p.chapter}:${p.verse}`.includes(q) ||
        p.hebrewSnippet.includes(q) ||
        (p.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [pinnedVerses, scopeFilter, activeReading.id, query]);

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
      aria-labelledby="favorites-drawer-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-s border-[#E4DCCB] bg-[#FAF7F0] shadow-2xl dark:border-[#332E27] dark:bg-[#141311]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4DCCB] bg-[#FFFFFF] px-5 py-4 dark:border-[#332E27] dark:bg-[#1E1C19]">
          <div>
            <h2
              id="favorites-drawer-title"
              className="flex items-center gap-2 font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]"
            >
              <Star className="h-4 w-4 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <span>{t.favoritesDrawer.title}</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              {t.favoritesDrawer.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.favoritesDrawer.closeAria}
            className="rounded-lg p-1.5 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="border-b border-[#E4DCCB] bg-[#FAF7F0] px-5 py-3 dark:border-[#332E27] dark:bg-[#141311]">
          <div
            role="tablist"
            aria-label={t.favoritesDrawer.title}
            className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'favorites'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              <Star className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.favoritesDrawer.tabReadings}</span>
              <span className="font-mono-tabular text-[11px] opacity-75">({favorites.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pins'}
              onClick={() => setActiveTab('pins')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'pins'
                  ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                  : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
              }`}
            >
              <Pin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.favoritesDrawer.tabPins}</span>
              <span className="font-mono-tabular text-[11px] opacity-75">
                ({pinnedVerses.length})
              </span>
            </button>
          </div>

          {activeTab === 'favorites' ? (
            <button
              type="button"
              onClick={onToggleFavoriteCurrent}
              className={`mt-2.5 flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                isCurrentReadingFavorited
                  ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                  : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:border-[#1E3A8A]/45 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/45 dark:hover:text-[#60A5FA]'
              }`}
            >
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Star
                  className={`h-3.5 w-3.5 shrink-0 ${isCurrentReadingFavorited ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate">
                  {isCurrentReadingFavorited
                    ? `${t.favoritesDrawer.starredCurrent}: ${activeReading.title}`
                    : `${t.favoritesDrawer.starCurrent} (${activeReading.title})`}
                </span>
              </span>
              <span className="shrink-0 text-[11px] opacity-80">
                {isCurrentReadingFavorited ? t.favoritesDrawer.remove : t.favoritesDrawer.addStar}
              </span>
            </button>
          ) : (
            <div className="mt-2.5 space-y-2">
              <button
                type="button"
                onClick={onTogglePinCurrentVerse}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  isCurrentVersePinned
                    ? 'border-[#9A6B26]/50 bg-[#9A6B26]/12 text-[#854D0E] dark:border-[#E2B365]/50 dark:bg-[#E2B365]/15 dark:text-[#FCD34D]'
                    : 'border-[#E4DCCB] bg-[#FFFFFF] text-[#1C1917] hover:border-[#1E3A8A]/45 hover:text-[#1E3A8A] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:hover:border-[#60A5FA]/45 dark:hover:text-[#60A5FA]'
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                  <Pin
                    className={`h-3.5 w-3.5 shrink-0 ${isCurrentVersePinned ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {isCurrentVersePinned
                      ? `${t.favoritesDrawer.pinnedCurrent}: ${currentVerseRefLabel}`
                      : `${t.favoritesDrawer.pinCurrent} (${currentVerseRefLabel})`}
                  </span>
                </span>
                <span className="shrink-0 text-[11px] opacity-80">
                  {isCurrentVersePinned ? t.favoritesDrawer.unpin : t.favoritesDrawer.addPin}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F3EDE1] p-1 dark:bg-[#1E1C19]">
                <button
                  type="button"
                  onClick={() => setScopeFilter('all')}
                  className={`rounded-md py-1 text-xs font-medium transition-colors ${
                    scopeFilter === 'all'
                      ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {t.favoritesDrawer.allSaved} ({pinnedVerses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter('current')}
                  className={`rounded-md px-1 py-1 text-xs font-medium transition-colors truncate ${
                    scopeFilter === 'current'
                      ? 'bg-[#FFFFFF] text-[#1E3A8A] shadow-xs dark:bg-[#26231F] dark:text-[#60A5FA]'
                      : 'text-[#696054] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {t.favoritesDrawer.thisReading} ({currentReadingPinsCount})
                </button>
              </div>

              {pinnedVerses.length >= 4 && (
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#696054] dark:text-[#A69C8E]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.favoritesDrawer.searchPlaceholder}
                    className="w-full rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] py-1.5 pe-3 ps-8 text-xs text-[#1C1917] placeholder:text-[#696054]/70 focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#F2ECE1] dark:placeholder:text-[#A69C8E]/70"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {activeTab === 'favorites' ? (
            favorites.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E4DCCB] bg-[#FFFFFF]/70 p-6 text-center dark:border-[#332E27] dark:bg-[#1E1C19]/70">
                <Star
                  className="mx-auto h-6 w-6 text-[#9A6B26]/65 dark:text-[#E2B365]/65"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                  {t.favoritesDrawer.noFavoritesTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                  {t.favoritesDrawer.noFavoritesDesc}
                </p>
              </div>
            ) : (
              favorites.map((fav) => {
                const isCurrent = fav.readingId === activeReading.id;
                return (
                  <div
                    key={fav.readingId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-3.5 transition-colors hover:border-[#1E3A8A]/45 dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:border-[#60A5FA]/45"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenFavorite(fav);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-start focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                    >
                      <div className="flex items-center gap-2">
                        <BookOpen
                          className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A] dark:text-[#60A5FA]"
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                          {fav.title}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#696054] dark:text-[#A69C8E]">
                        <span dir="rtl" className="font-hebrew-study-classic text-sm text-[#854D0E] dark:text-[#FCD34D]">
                          {fav.hebrewTitle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{fav.book}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {fav.verseCount} {t.favoritesDrawer.versesUnit}
                        </span>
                        {isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                              {t.favoritesDrawer.currentBadge}
                            </span>
                          </>
                        )}
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenFavorite(fav);
                          onClose();
                        }}
                        title={t.favoritesDrawer.jump}
                        aria-label={`${t.favoritesDrawer.jump}: ${fav.title}`}
                        className="rounded-md p-1.5 text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/10 dark:text-[#60A5FA] dark:hover:bg-[#60A5FA]/15"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFavorite(fav)}
                        title={t.favoritesDrawer.remove}
                        aria-label={`${t.favoritesDrawer.remove}: ${fav.title}`}
                        className="rounded-md p-1.5 text-[#696054] transition-colors hover:bg-[#881337]/10 hover:text-[#881337] dark:text-[#A69C8E] dark:hover:bg-[#FB7185]/15 dark:hover:text-[#FB7185]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : filteredPins.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E4DCCB] bg-[#FFFFFF]/70 p-6 text-center dark:border-[#332E27] dark:bg-[#1E1C19]/70">
              <Pin
                className="mx-auto h-6 w-6 text-[#9A6B26]/65 dark:text-[#E2B365]/65"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-medium text-[#1C1917] dark:text-[#F2ECE1]">
                {scopeFilter === 'current'
                  ? t.favoritesDrawer.noPinsCurrentTitle
                  : pinnedVerses.length === 0
                    ? t.favoritesDrawer.noPinsTitle
                    : t.favoritesDrawer.noPinsMatch}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#696054] dark:text-[#A69C8E]">
                {t.favoritesDrawer.noPinsDesc}
              </p>
            </div>
          ) : (
            filteredPins.map((pin) => {
              const isEditing = editingId === pin.id;
              const isSameReading = pin.readingId === activeReading.id;

              return (
                <div
                  key={pin.id}
                  className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-3 transition-colors hover:border-[#1E3A8A]/45 dark:border-[#332E27] dark:bg-[#1E1C19] dark:hover:border-[#60A5FA]/45"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToPin(pin);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-start focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono-tabular font-semibold text-[#1E3A8A] dark:text-[#60A5FA]">
                          {pin.book} {pin.chapter}:{pin.verse}
                        </span>
                        <span
                          dir="rtl"
                          className="font-hebrew-study-classic text-[#9A6B26] dark:text-[#E2B365]"
                        >
                          ({toHebrewNumeral(pin.verse)})
                        </span>
                        {isSameReading && (
                          <>
                            <span aria-hidden="true" className="text-[#696054] dark:text-[#A69C8E]">
                              ·
                            </span>
                            <span className="text-[11px] font-medium text-[#1E3A8A] dark:text-[#93C5FD]">
                              {t.favoritesDrawer.currentBadge}
                            </span>
                          </>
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
                        title={t.favoritesDrawer.jump}
                        aria-label={`${t.favoritesDrawer.jump} ${pin.book} ${pin.chapter}:${pin.verse}`}
                        className="rounded-md p-1.5 text-[#1E3A8A] transition-colors hover:bg-[#1E3A8A]/10 dark:text-[#60A5FA] dark:hover:bg-[#60A5FA]/15"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditNote(pin)}
                        aria-label="Edit note"
                        className="rounded-md p-1.5 text-[#696054] transition-colors hover:bg-[#F3EDE1] hover:text-[#1C1917] dark:text-[#A69C8E] dark:hover:bg-[#26231F] dark:hover:text-[#F2ECE1]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemovePin(pin.id)}
                        aria-label={`${t.favoritesDrawer.unpin} ${pin.book} ${pin.chapter}:${pin.verse}`}
                        className="rounded-md p-1.5 text-[#696054] transition-colors hover:bg-[#881337]/10 hover:text-[#881337] dark:text-[#A69C8E] dark:hover:bg-[#FB7185]/15 dark:hover:text-[#FB7185]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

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
                        placeholder={t.favoritesDrawer.notePlaceholder}
                        className="min-w-0 flex-1 rounded-md border border-[#E4DCCB] bg-[#FAF7F0] px-2 py-1 text-xs text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-md bg-[#1E3A8A] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311]"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>{t.favoritesDrawer.save}</span>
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
