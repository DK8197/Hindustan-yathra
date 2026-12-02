'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Flame, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { AdminTourSummary } from '@/lib/tours-repository';
import type { UpcomingTour } from '@/types/tour';
import { normalizeImageUrl } from '@/lib/image-cdn';

interface UpcomingToursManagerProps {
  tours: AdminTourSummary[];
  initialItems: UpcomingTour[];
  initialTourSlug?: string;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(startIso: string, deltaDays: number): string {
  if (!startIso) return '';
  const [y, m, d] = startIso.split('-').map(Number);
  if (y === undefined || m === undefined || d === undefined || [y, m, d].some(Number.isNaN)) {
    return '';
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function computeStatus(startIso: string, endIso: string, todayIso: string): 'ongoing' | 'upcoming' | 'completed' {
  if (!startIso || !endIso) return 'upcoming';
  if (startIso <= todayIso && todayIso <= endIso) return 'ongoing';
  if (todayIso < startIso) return 'upcoming';
  return 'completed';
}

interface RowDraft {
  start_date: string;
  end_date: string;
  badge_note: string;
  display_order: number;
}

export default function UpcomingToursManager({
  tours,
  initialItems,
  initialTourSlug,
}: UpcomingToursManagerProps) {
  const todayIso = getLocalTodayIso();
  const [items, setItems] = useState<UpcomingTour[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const defaultTour = useMemo(() => {
    if (initialTourSlug) {
      const matched = tours.find((t) => t.slug === initialTourSlug);
      if (matched) return matched;
    }
    return tours.find((t) => t.active) || tours[0];
  }, [tours, initialTourSlug]);

  const [selectedTourId, setSelectedTourId] = useState<number>(
    defaultTour?.id ?? 0
  );
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(() => {
    const days = defaultTour?.durationDays && defaultTour.durationDays > 0 ? defaultTour.durationDays : 1;
    return addDaysIso(todayIso, days - 1);
  });
  const [endDateTouched, setEndDateTouched] = useState(false);
  const [badgeNote, setBadgeNote] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);

  const [drafts, setDrafts] = useState<Record<number, RowDraft>>({});

  useEffect(() => {
    const nextDrafts: Record<number, RowDraft> = {};
    for (const item of items) {
      nextDrafts[item.id] = {
        start_date: item.start_date,
        end_date: item.end_date,
        badge_note: item.badge_note ?? '',
        display_order: item.display_order ?? 1,
      };
    }
    setDrafts(nextDrafts);
  }, [items]);

  const selectedTour = useMemo(
    () => tours.find((t) => t.id === selectedTourId),
    [tours, selectedTourId]
  );

  const refreshItems = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/upcoming-tours', {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Failed to load upcoming tours');
      }
      const data: unknown = await response.json();
      setItems(Array.isArray(data) ? (data as UpcomingTour[]) : []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load upcoming tours');
    } finally {
      setLoading(false);
    }
  }, []);

  function handleTourChange(nextTourId: number) {
    setSelectedTourId(nextTourId);
    const tour = tours.find((t) => t.id === nextTourId);
    if (!endDateTouched && startDate) {
      const days = tour?.durationDays && tour.durationDays > 0 ? tour.durationDays : 1;
      setEndDate(addDaysIso(startDate, days - 1));
    }
  }

  function handleStartDateChange(nextStart: string) {
    setStartDate(nextStart);
    if (!endDateTouched && nextStart) {
      const days = selectedTour?.durationDays && selectedTour.durationDays > 0 ? selectedTour.durationDays : 1;
      setEndDate(addDaysIso(nextStart, days - 1));
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedTourId) {
      setErrorMsg('Please select a tour.');
      return;
    }
    if (!startDate) {
      setErrorMsg('Please select a start date.');
      return;
    }
    const effectiveEnd = endDate || startDate;
    if (effectiveEnd < startDate) {
      setErrorMsg('End date cannot be earlier than start date.');
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch('/api/admin/upcoming-tours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tour_id: selectedTourId,
          start_date: startDate,
          end_date: effectiveEnd,
          badge_note: badgeNote.trim(),
          display_order: displayOrder,
          active: true,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to schedule upcoming tour');
      }

      setBadgeNote('');
      setEndDateTouched(false);
      await refreshItems();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add upcoming tour');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveRow(id: number) {
    const draft = drafts[id];
    if (!draft) return;
    setErrorMsg(null);

    if (!draft.start_date || !draft.end_date) {
      setErrorMsg('Both start and end dates are required.');
      return;
    }
    if (draft.end_date < draft.start_date) {
      setErrorMsg('End date cannot be earlier than start date.');
      return;
    }

    try {
      setSavingId(id);
      const response = await fetch(`/api/admin/upcoming-tours/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_date: draft.start_date,
          end_date: draft.end_date,
          badge_note: draft.badge_note.trim(),
          display_order: draft.display_order,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to update dates');
      }

      setSavedId(id);
      setTimeout(() => {
        setSavedId((prev) => (prev === id ? null : prev));
      }, 2200);
      await refreshItems();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSavingId(null);
    }
  }

  async function handleToggleActive(item: UpcomingTour) {
    setErrorMsg(null);
    try {
      setSavingId(item.id);
      const response = await fetch(`/api/admin/upcoming-tours/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !item.active }),
      });
      if (!response.ok) {
        throw new Error('Failed to toggle visibility');
      }
      await refreshItems();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to toggle visibility');
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Remove this upcoming tour from the Hero carousel?')) {
      return;
    }
    setErrorMsg(null);
    try {
      const response = await fetch(`/api/admin/upcoming-tours/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete schedule');
      }
      await refreshItems();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const previewStatus = computeStatus(startDate, endDate || startDate, todayIso);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Hero Upcoming &amp; Ongoing Tours
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Schedule upcoming tour dates to display flashy tour cards on the Hero carousel.
          When today&apos;s date falls within a tour&apos;s dates, the Hero card automatically
          displays a live ongoing tour banner.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {/* Add Upcoming Tour Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Sparkles className="h-5 w-5 text-saffron-600" />
            Add Tour to Hero Carousel
          </h2>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              previewStatus === 'ongoing'
                ? 'bg-emerald-100 text-emerald-800'
                : previewStatus === 'upcoming'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-gray-100 text-gray-600'
            }`}
          >
            {previewStatus === 'ongoing' && (
              <>
                <Flame className="h-3.5 w-3.5 text-emerald-600" />
                Will display as LIVE ONGOING today
              </>
            )}
            {previewStatus === 'upcoming' && 'Will display as UPCOMING TOUR'}
            {previewStatus === 'completed' && 'Past date (hidden on public Hero)'}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="md:col-span-2">
            <label
              htmlFor="upcoming-tour-select"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600"
            >
              Select Tour
            </label>
            <select
              id="upcoming-tour-select"
              value={selectedTourId}
              onChange={(e) => handleTourChange(Number(e.target.value))}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-saffron-600 focus:outline-none"
            >
              {tours.map((tour) => (
                <option key={tour.id} value={tour.id}>
                  {tour.title?.en || tour.slug}
                  {tour.durationDays ? ` (${tour.durationDays}D/${tour.durationNights ?? 0}N)` : ''}
                  {tour.active ? '' : ' [Deactivated]'}
                </option>
              ))}
            </select>
            {selectedTour && !selectedTour.active && (
              <p className="mt-1 text-xs text-amber-700">
                Note: This tour is currently deactivated and will not appear on the public Hero until activated.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="upcoming-start-date"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600"
            >
              Start Date
            </label>
            <input
              id="upcoming-start-date"
              type="date"
              required
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-saffron-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="upcoming-end-date"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600"
            >
              End Date
            </label>
            <input
              id="upcoming-end-date"
              type="date"
              required
              min={startDate}
              value={endDate}
              onChange={(e) => {
                setEndDateTouched(true);
                setEndDate(e.target.value);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-saffron-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label
              htmlFor="upcoming-badge-note"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600"
            >
              Flashy Highlight Note (Optional)
            </label>
            <input
              id="upcoming-badge-note"
              type="text"
              maxLength={160}
              value={badgeNote}
              onChange={(e) => setBadgeNote(e.target.value)}
              placeholder="e.g. Limited Seats • Special Group Batch"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-saffron-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="upcoming-display-order"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600"
            >
              Display Order
            </label>
            <input
              id="upcoming-display-order"
              type="number"
              min={1}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-saffron-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={submitting || tours.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-saffron-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-saffron-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {submitting ? 'Scheduling...' : 'Add Upcoming Tour'}
          </button>
        </div>
      </form>

      {/* Scheduled Tours Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-himalaya-600" />
            <h2 className="text-base font-semibold text-gray-900">
              Scheduled Upcoming Tours ({items.length})
            </h2>
          </div>
          {loading && (
            <span className="text-xs text-gray-500">Refreshing...</span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Tour</th>
                <th className="px-4 py-3">Live Status</th>
                <th className="px-4 py-3">Start Date</th>
                <th className="px-4 py-3">End Date</th>
                <th className="px-4 py-3">Highlight Note</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No upcoming tours scheduled yet. Use the form above to add
                    one to the Hero carousel.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const draft = drafts[item.id] ?? {
                    start_date: item.start_date,
                    end_date: item.end_date,
                    badge_note: item.badge_note ?? '',
                    display_order: item.display_order ?? 1,
                  };
                  const liveStatus = computeStatus(
                    draft.start_date,
                    draft.end_date,
                    todayIso
                  );
                  const isDirty =
                    draft.start_date !== item.start_date ||
                    draft.end_date !== item.end_date ||
                    draft.badge_note !== (item.badge_note ?? '') ||
                    draft.display_order !== item.display_order;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.heroImage ? (
                            <Image
                              src={normalizeImageUrl(item.heroImage)}
                              alt={item.title?.en || item.slug}
                              width={56}
                              height={40}
                              unoptimized
                              className="h-10 w-14 shrink-0 rounded-md border object-cover"
                            />
                          ) : (
                            <div className="h-10 w-14 shrink-0 rounded-md border bg-gray-100" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-900">
                              {item.title?.en || item.slug}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.slug}
                              {!item.tourActive && (
                                <span className="ml-1.5 text-red-600">
                                  (Tour deactivated)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {liveStatus === 'ongoing' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                            <span className="h-2 w-2 rounded-full bg-emerald-600" />
                            ONGOING NOW
                          </span>
                        ) : liveStatus === 'upcoming' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                            UPCOMING
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                            COMPLETED
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="date"
                          aria-label={`Start date for ${item.title?.en || item.slug}`}
                          value={draft.start_date}
                          onChange={(e) => {
                            const nextStart = e.target.value;
                            setDrafts((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...draft,
                                start_date: nextStart,
                                end_date:
                                  draft.end_date < nextStart
                                    ? nextStart
                                    : draft.end_date,
                              },
                            }));
                          }}
                          className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 focus:border-saffron-600 focus:outline-none"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="date"
                          aria-label={`End date for ${item.title?.en || item.slug}`}
                          min={draft.start_date}
                          value={draft.end_date}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...draft,
                                end_date: e.target.value,
                              },
                            }))
                          }
                          className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 focus:border-saffron-600 focus:outline-none"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="text"
                          aria-label={`Highlight note for ${item.title?.en || item.slug}`}
                          maxLength={160}
                          value={draft.badge_note}
                          placeholder="Optional note..."
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...draft,
                                badge_note: e.target.value,
                              },
                            }))
                          }
                          className="w-40 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-900 focus:border-saffron-600 focus:outline-none"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={1}
                          aria-label={`Display order for ${item.title?.en || item.slug}`}
                          value={draft.display_order}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...draft,
                                display_order: Number(e.target.value) || 1,
                              },
                            }))
                          }
                          className="w-16 rounded-md border border-gray-300 px-2 py-1.5 text-xs text-gray-900 focus:border-saffron-600 focus:outline-none"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => handleToggleActive(item)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                            item.active
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                          }`}
                        >
                          {item.active ? 'Shown' : 'Hidden'}
                        </button>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={savingId === item.id || (!isDirty && savedId !== item.id)}
                            onClick={() => handleSaveRow(item.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                              savedId === item.id
                                ? 'bg-emerald-600 text-white'
                                : isDirty
                                  ? 'bg-saffron-700 text-white hover:bg-saffron-600'
                                  : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            {savedId === item.id ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Saved
                              </>
                            ) : savingId === item.id ? (
                              'Saving...'
                            ) : (
                              'Update Date'
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            aria-label={`Delete schedule for ${item.title?.en || item.slug}`}
                            className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
