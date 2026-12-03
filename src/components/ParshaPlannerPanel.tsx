import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Flag, Play, RefreshCw, Target } from 'lucide-react';
import { TorahReading, VerseProgress } from '../types/torah';
import {
  buildSmartReviewQueue,
  clearParshaGoal,
  computeDaysUntil,
  getNextShabbatDateString,
  loadParshaGoal,
  ParshaCountdownGoal,
  saveParshaGoal,
  SmartReviewItem,
} from '../utils/spacedReview';

interface ParshaPlannerPanelProps {
  readings: TorahReading[];
  progress: Record<string, VerseProgress>;
  onJumpToReviewItem: (item: SmartReviewItem) => void;
  onStartGoalPractice: (readingId: string) => void;
}

export const ParshaPlannerPanel: React.FC<ParshaPlannerPanelProps> = ({
  readings,
  progress,
  onJumpToReviewItem,
  onStartGoalPractice,
}) => {
  const [goal, setGoal] = useState<ParshaCountdownGoal | null>(() => loadParshaGoal());
  const [editingGoal, setEditingGoal] = useState<boolean>(() => loadParshaGoal() === null);

  const [draftReadingId, setDraftReadingId] = useState<string>(
    () => goal?.readingId ?? readings[0]?.id ?? ''
  );
  const [draftTargetDate, setDraftTargetDate] = useState<string>(
    () => goal?.targetDate ?? getNextShabbatDateString()
  );
  const [draftEventLabel, setDraftEventLabel] = useState<string>(
    () => goal?.eventLabel ?? 'Shabbat Reading'
  );

  const reviewQueue = useMemo(
    () => buildSmartReviewQueue(progress, readings),
    [progress, readings]
  );

  const goalReading = useMemo(
    () => (goal ? readings.find((r) => r.id === goal.readingId) ?? null : null),
    [goal, readings]
  );

  const goalMetrics = useMemo(() => {
    if (!goal || !goalReading) return null;
    const total = goalReading.verses.length;
    let mastered = 0;
    let learning = 0;
    let review = 0;

    for (const v of goalReading.verses) {
      const st = progress[`${goalReading.id}:${v.chapter}:${v.verse}`]?.status;
      if (st === 'mastered') mastered += 1;
      else if (st === 'review') review += 1;
      else if (st === 'learning') learning += 1;
    }

    const remaining = Math.max(0, total - mastered);
    const daysLeft = computeDaysUntil(goal.targetDate);
    const versesPerDay =
      remaining === 0 ? 0 : daysLeft <= 1 ? remaining : Math.ceil(remaining / daysLeft);
    const pctMastered = total > 0 ? Math.round((mastered / total) * 100) : 0;

    return {
      total,
      mastered,
      learning,
      review,
      remaining,
      daysLeft,
      versesPerDay,
      pctMastered,
    };
  }, [goal, goalReading, progress]);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const match = readings.find((r) => r.id === draftReadingId) ?? readings[0];
    if (!match || !draftTargetDate) return;
    const nextGoal: ParshaCountdownGoal = {
      readingId: match.id,
      readingTitle: match.title,
      targetDate: draftTargetDate,
      eventLabel: draftEventLabel.trim() || 'Target Shabbat',
    };
    saveParshaGoal(nextGoal);
    setGoal(nextGoal);
    setEditingGoal(false);
  };

  const handleClearGoal = () => {
    clearParshaGoal();
    setGoal(null);
    setEditingGoal(true);
  };

  return (
    <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 7 Cols: Spaced-Repetition Smart Review Queue */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 lg:col-span-7 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DCCB] pb-3.5 dark:border-[#332E27]">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              <RefreshCw className="h-4 w-4 text-[#1E3A8A] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>Smart Review Queue</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              Spaced-repetition priority: flagged verses, high-rep learning, and retention refreshers
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#696054] dark:text-[#A69C8E]">
            {reviewQueue.length} due
          </span>
        </div>

        {reviewQueue.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#696054] dark:text-[#A69C8E]">
            No verses are currently due for review. Flag tricky verses as{' '}
            <strong className="text-[#1C1917] dark:text-[#F2ECE1]">Needs Review</strong> or practice
            any passage to populate your daily spaced queue.
          </div>
        ) : (
          <div className="mt-3 max-h-[260px] divide-y divide-[#EFE8DA] overflow-y-auto dark:divide-[#2C2721]">
            {reviewQueue.slice(0, 12).map((item) => (
              <div
                key={item.verseKey}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {item.status === 'review' ? (
                      <Flag
                        className="h-3.5 w-3.5 shrink-0 fill-current text-[#9A6B26] dark:text-[#E2B365]"
                        aria-hidden="true"
                      />
                    ) : item.status === 'mastered' ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-[#166534] dark:text-[#4ADE80]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Clock
                        className="h-3.5 w-3.5 shrink-0 text-[#1E3A8A] dark:text-[#60A5FA]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      {item.readingTitle}
                    </span>
                    <span className="font-mono-tabular text-[#696054] dark:text-[#A69C8E]">
                      {item.chapter}:{item.verse}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                    {item.reason}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToReviewItem(item)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs font-semibold text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap dark:border-[#332E27] dark:bg-[#141311] dark:text-[#60A5FA] dark:hover:bg-[#26231F]"
                >
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>Drill</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Right 5 Cols: Bar Mitzvah / Shabbat Parsha Countdown Planner */}
      <section className="rounded-xl border border-[#E4DCCB] bg-[#FFFFFF] p-5 lg:col-span-5 dark:border-[#332E27] dark:bg-[#1E1C19]">
        <div className="flex items-start justify-between gap-2 border-b border-[#E4DCCB] pb-3.5 dark:border-[#332E27]">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
              <Target className="h-4 w-4 text-[#9A6B26] dark:text-[#E2B365]" aria-hidden="true" />
              <span>Parsha &amp; Bar Mitzvah Planner</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#696054] dark:text-[#A69C8E]">
              Daily pacing toward your upcoming Shabbat or Simchah
            </p>
          </div>
          {goal && !editingGoal && (
            <button
              type="button"
              onClick={() => setEditingGoal(true)}
              className="text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap dark:text-[#60A5FA]"
            >
              Edit Goal
            </button>
          )}
        </div>

        {editingGoal || !goal ? (
          <form onSubmit={handleSaveGoal} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="planner-reading"
                className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
              >
                Target Reading / Parsha
              </label>
              <select
                id="planner-reading"
                value={draftReadingId}
                onChange={(e) => setDraftReadingId(e.target.value)}
                className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-2 text-xs font-medium text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
              >
                {readings.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.verses.length} verses)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="planner-date"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Target Date
                </label>
                <input
                  id="planner-date"
                  type="date"
                  required
                  value={draftTargetDate}
                  onChange={(e) => setDraftTargetDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 font-mono-tabular text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                />
              </div>
              <div>
                <label
                  htmlFor="planner-label"
                  className="mb-1 block text-xs font-medium text-[#696054] dark:text-[#A69C8E]"
                >
                  Occasion
                </label>
                <input
                  id="planner-label"
                  type="text"
                  value={draftEventLabel}
                  onChange={(e) => setDraftEventLabel(e.target.value)}
                  placeholder="Shabbat / Bar Mitzvah"
                  className="w-full rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-2.5 py-1.5 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              {goal && (
                <button
                  type="button"
                  onClick={() => setEditingGoal(false)}
                  className="rounded-lg border border-[#E4DCCB] px-3 py-1.5 text-xs font-medium text-[#696054] hover:text-[#1C1917] dark:border-[#332E27] dark:text-[#A69C8E]"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-[#1E3A8A] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
              >
                Save Goal
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#9A6B26] dark:text-[#E2B365]">
                  {goal.eventLabel}
                </div>
                <div className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                  {goal.readingTitle}
                </div>
              </div>
              <div className="text-end font-mono-tabular">
                <div className="text-xl font-bold text-[#1E3A8A] dark:text-[#60A5FA]">
                  {goalMetrics ? goalMetrics.daysLeft : computeDaysUntil(goal.targetDate)}d
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#696054] dark:text-[#A69C8E]">
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  <span>{goal.targetDate}</span>
                </div>
              </div>
            </div>

            {goalMetrics ? (
              <>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#696054] dark:text-[#A69C8E]">Readiness</span>
                    <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
                      {goalMetrics.mastered}/{goalMetrics.total} mastered ({goalMetrics.pctMastered}
                      %)
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#EFE8DA] dark:bg-[#2C2721]">
                    <div
                      style={{ width: `${(goalMetrics.mastered / goalMetrics.total) * 100}%` }}
                      className="bg-[#166534] dark:bg-[#4ADE80]"
                    />
                    <div
                      style={{ width: `${(goalMetrics.learning / goalMetrics.total) * 100}%` }}
                      className="bg-[#2563EB] dark:bg-[#60A5FA]"
                    />
                    <div
                      style={{ width: `${(goalMetrics.review / goalMetrics.total) * 100}%` }}
                      className="bg-[#D97706] dark:bg-[#F59E0B]"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2.5 text-xs text-[#1C1917] dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1]">
                  {goalMetrics.remaining === 0 ? (
                    <span className="font-semibold text-[#166534] dark:text-[#86EFAC]">
                      Chazak! Every verse in this reading is marked Mastered.
                    </span>
                  ) : (
                    <span>
                      Daily Pace:{' '}
                      <strong className="font-mono-tabular">
                        {goalMetrics.versesPerDay} verse{goalMetrics.versesPerDay === 1 ? '' : 's'}/day
                      </strong>{' '}
                      ({goalMetrics.remaining} left · {goalMetrics.review} flagged for review)
                    </span>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-[#696054] dark:text-[#A69C8E]">
                Open this reading in Library or Practice Studio to sync its verse count.
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleClearGoal}
                className="text-xs text-[#696054] hover:text-[#1C1917] hover:underline dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
              >
                Clear Goal
              </button>
              <button
                type="button"
                onClick={() => onStartGoalPractice(goal.readingId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172E6E] whitespace-nowrap dark:bg-[#60A5FA] dark:text-[#141311] dark:hover:bg-[#93C5FD]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Practice Target Reading</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
