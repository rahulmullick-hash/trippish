import React, { memo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import {
  ArrowUpRight,
  CalendarPlus,
  Check,
  Heart,
  MapPin,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { formatPrice } from '../utils/currency';

export const ShortlistView: React.FC = memo(() => {
  const {
    shortlistedProperties,
    toggleShortlist,
    votes,
    userVotedIds,
    toggleVote,
    itineraryDays,
    assignPropertyToDay,
    setSelectedDealProperty,
    setActiveTab,
    currency,
    roomId,
  } = useTrip();

  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [selectedDayMap, setSelectedDayMap] = useState<Record<string, string>>({});

  const handleShareShortlist = async () => {
    if (shortlistedProperties.length === 0) return;

    const summaryLines = shortlistedProperties.map(
      (p, idx) =>
        `${idx + 1}. ${p.name} (${p.location}) — ${votes[p.id] ?? 0} group votes • from ${formatPrice(p.basePricePerNight, currency)}/night`
    );
    const shareText = `trip-ish group shortlist (Room #${roomId}):\n${summaryLines.join('\n')}`;

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: 'trip-ish — Group Hotel Shortlist',
          text: shareText,
          dialogTitle: 'Share shortlist with the group',
        });
        setShareFeedback('Shared!');
      } else if (navigator.share) {
        await navigator.share({
          title: 'trip-ish — Group Hotel Shortlist',
          text: shareText,
        });
        setShareFeedback('Shared!');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback('Copied to clipboard!');
      }
    } catch {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback('Copied to clipboard!');
      }
    }

    setTimeout(() => setShareFeedback(null), 2400);
  };

  if (shortlistedProperties.length === 0) {
    return (
      <div className="glass-surface rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto mt-4">
        <div
          aria-hidden="true"
          className="w-14 h-14 rounded-2xl bg-rose-600/10 text-rose-700 flex items-center justify-center mx-auto mb-4"
        >
          <Heart className="w-7 h-7" />
        </div>
        <h1 id="main-heading" tabIndex={-1} className="text-xl font-extrabold text-slate-950">
          Group Shortlist is empty
        </h1>
        <p className="text-sm text-slate-700 mt-1.5 max-w-[48ch] mx-auto">
          Tap the heart button on any stay in Explore to save it here for group voting and
          itinerary planning.
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className="mt-5 min-h-[44px] px-6 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold shadow-sm transition-colors"
        >
          Explore Stays
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-surface rounded-3xl p-4 sm:p-5">
        <div>
          <h1
            id="main-heading"
            tabIndex={-1}
            className="text-lg sm:text-xl font-extrabold text-slate-950"
          >
            Group Shortlist ({shortlistedProperties.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-700">
            Upvote favorites to reach group consensus, then assign winners to the itinerary.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleShareShortlist()}
          className="min-h-[44px] px-5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors shrink-0"
        >
          {shareFeedback ? (
            <Check className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Share2 className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{shareFeedback || 'Share Shortlist'}</span>
        </button>
      </div>

      {/* Semantic List of Shortlisted Cards */}
      <ul role="list" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shortlistedProperties.map((property) => {
          const voteCount = votes[property.id] ?? 0;
          const hasVoted = userVotedIds.includes(property.id);
          const targetDayId = selectedDayMap[property.id] || itineraryDays[0]?.id || '';
          const selectId = `assign-day-select-${property.id}`;

          return (
            <li key={property.id}>
              <article className="glass-surface rounded-3xl p-4 sm:p-5 flex flex-col gap-4 h-full">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-slate-950 leading-snug">
                      {property.name}
                    </h2>
                    <p className="flex items-center gap-1 text-xs sm:text-sm text-slate-700 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>{property.location}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleShortlist(property.id)}
                    aria-label={`Remove ${property.name} from shortlist`}
                    className="min-w-[44px] min-h-[44px] rounded-2xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-300 flex items-center justify-center transition-colors shrink-0"
                  >
                    <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
                  </button>
                </div>

                {/* Consensus Voting + Deals */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-pressed={hasVoted}
                    onClick={() => toggleVote(property.id)}
                    className={`min-h-[44px] px-4 rounded-2xl border text-sm font-bold inline-flex items-center gap-2 transition-colors ${
                      hasVoted
                        ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-blue-600'
                    }`}
                  >
                    <ThumbsUp
                      className={`w-4 h-4 ${hasVoted ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {voteCount} {voteCount === 1 ? 'Vote' : 'Votes'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDealProperty(property)}
                    aria-label={`Compare Deals for ${property.name}`}
                    className="min-h-[44px] px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Compare Deals</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Assign to Itinerary Day */}
                {itineraryDays.length > 0 && (
                  <div className="pt-3 border-t border-slate-300 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <label htmlFor={selectId} className="visually-hidden">
                      Choose itinerary day for {property.name}
                    </label>
                    <select
                      id={selectId}
                      value={targetDayId}
                      onChange={(e) =>
                        setSelectedDayMap((prev) => ({
                          ...prev,
                          [property.id]: e.target.value,
                        }))
                      }
                      className="min-h-[44px] flex-1 px-3 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900"
                    >
                      {itineraryDays.map((day) => (
                        <option key={day.id} value={day.id}>
                          Day {day.dayNumber} ({day.dateLabel}) — {day.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (targetDayId) {
                          assignPropertyToDay(targetDayId, property.id);
                          setActiveTab('itinerary');
                        }
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                      <span>Assign to Day</span>
                    </button>
                  </div>
                )}
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
});

ShortlistView.displayName = 'ShortlistView';
