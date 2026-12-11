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
    const shareText = `trippish group shortlist (Room #${roomId}):\n${summaryLines.join('\n')}`;

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: 'trippish — Group Hotel Shortlist',
          text: shareText,
          dialogTitle: 'Share shortlist with your group',
        });
        setShareFeedback('Shared!');
      } else if (navigator.share) {
        await navigator.share({
          title: 'trippish — Group Hotel Shortlist',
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
      <section className="glass-surface rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto mt-4 animate-fade-up">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Your shortlist is empty</h2>
        <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
          Tap the heart icon on any stay in Explore to save it here for group voting and
          itinerary planning.
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className="mt-5 min-h-[44px] px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all duration-200"
        >
          Explore Stays
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-5 animate-fade-up">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-surface rounded-3xl p-4 sm:p-5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Group Shortlist ({shortlistedProperties.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Upvote favorites to reach group consensus, then assign winners to your itinerary.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleShareShortlist()}
          className="min-h-[44px] px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.97] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all duration-200 shrink-0"
        >
          {shareFeedback ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          <span>{shareFeedback || 'Share Shortlist'}</span>
        </button>
      </div>

      {/* Shortlisted Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shortlistedProperties.map((property) => {
          const voteCount = votes[property.id] ?? 0;
          const hasVoted = userVotedIds.includes(property.id);
          const targetDayId = selectedDayMap[property.id] || itineraryDays[0]?.id || '';

          return (
            <article
              key={property.id}
              className="glass-surface rounded-3xl p-4 sm:p-5 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-slate-900 truncate">{property.name}</h3>
                  <p className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    {property.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleShortlist(property.id)}
                  aria-label={`Remove ${property.name} from shortlist`}
                  className="min-w-[44px] min-h-[44px] rounded-2xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 flex items-center justify-center transition-colors shrink-0"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>

              {/* Consensus Voting + Deals */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleVote(property.id)}
                  className={`min-h-[44px] px-4 rounded-2xl border text-sm font-semibold inline-flex items-center gap-2 transition-all duration-200 active:scale-95 ${
                    hasVoted
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/25'
                      : 'bg-white/80 text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${hasVoted ? 'fill-current' : ''}`} />
                  <span>{voteCount} {voteCount === 1 ? 'Vote' : 'Votes'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDealProperty(property)}
                  className="min-h-[44px] px-4 rounded-2xl bg-slate-900/5 hover:bg-slate-900/10 text-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Compare Deals</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              {/* Assign to Itinerary Day */}
              {itineraryDays.length > 0 && (
                <div className="pt-3 border-t border-slate-200/70 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <select
                    aria-label={`Select day for ${property.name}`}
                    value={targetDayId}
                    onChange={(e) =>
                      setSelectedDayMap((prev) => ({ ...prev, [property.id]: e.target.value }))
                    }
                    className="min-h-[44px] flex-1 px-3 rounded-xl bg-white/85 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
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
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.97] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>Assign to Day</span>
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
});

ShortlistView.displayName = 'ShortlistView';
