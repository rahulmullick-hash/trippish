import React, { memo, useState } from 'react';
import {
  Building2,
  CalendarDays,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { getAllKnownProperties } from '../services/hotelService';
import { formatPrice } from '../utils/currency';

export const ItineraryBoard: React.FC = memo(() => {
  const {
    itineraryDays,
    shortlistedProperties,
    assignPropertyToDay,
    addItineraryDay,
    updateItineraryDay,
    removeItineraryDay,
    groupNotes,
    addGroupNote,
    deleteGroupNote,
    currency,
  } = useTrip();

  const [newDateLabel, setNewDateLabel] = useState('');
  const [newDayTitle, setNewDayTitle] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('Traveler');
  const [noteText, setNoteText] = useState('');

  const allKnown = getAllKnownProperties();
  const assignableProperties =
    shortlistedProperties.length > 0 ? shortlistedProperties : allKnown;

  const handleAddDay = (e: React.FormEvent) => {
    e.preventDefault();
    addItineraryDay(newDateLabel, newDayTitle);
    setNewDateLabel('');
    setNewDayTitle('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addGroupNote(noteAuthor, noteText);
    setNoteText('');
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-up">
      {/* Left: Day-by-Day Timeline */}
      <div className="lg:col-span-7 space-y-4">
        <div className="glass-surface rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                Trip Itinerary
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Add trip dates and assign your shortlisted stays to each day.
              </p>
            </div>
          </div>

          {/* Add Day Form */}
          <form onSubmit={handleAddDay} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newDateLabel}
              onChange={(e) => setNewDateLabel(e.target.value)}
              placeholder="Date (e.g. Dec 17)"
              aria-label="New day date"
              className="sm:col-span-4 min-h-[44px] px-3.5 rounded-xl bg-white/85 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <input
              type="text"
              value={newDayTitle}
              onChange={(e) => setNewDayTitle(e.target.value)}
              placeholder="Day plan (e.g. Beach & Snorkel)"
              aria-label="New day title"
              className="sm:col-span-5 min-h-[44px] px-3.5 rounded-xl bg-white/85 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <button
              type="submit"
              className="sm:col-span-3 min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.97] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Day</span>
            </button>
          </form>
        </div>

        {/* Day Cards */}
        <div className="space-y-3">
          {itineraryDays.map((day) => {
            const assignedProperty = allKnown.find((p) => p.id === day.propertyId);

            return (
              <div
                key={day.id}
                className="glass-surface rounded-3xl p-4 sm:p-5 space-y-3 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white font-extrabold text-sm flex flex-col items-center justify-center shrink-0 shadow-sm shadow-blue-600/20">
                      <span className="text-[9px] uppercase opacity-80 leading-none">Day</span>
                      <span>{day.dayNumber}</span>
                    </div>
                    <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={day.dateLabel}
                        onChange={(e) =>
                          updateItineraryDay(day.id, { dateLabel: e.target.value })
                        }
                        aria-label={`Day ${day.dayNumber} date`}
                        className="min-h-[38px] px-2.5 rounded-lg bg-white/70 border border-slate-200/80 text-xs font-bold text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                      <input
                        type="text"
                        value={day.title}
                        onChange={(e) => updateItineraryDay(day.id, { title: e.target.value })}
                        aria-label={`Day ${day.dayNumber} title`}
                        className="min-h-[38px] px-2.5 rounded-lg bg-white/70 border border-slate-200/80 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                  </div>

                  {itineraryDays.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItineraryDay(day.id)}
                      aria-label={`Remove Day ${day.dayNumber}`}
                      className="min-w-[44px] min-h-[44px] rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Stay Assignment */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-200/70">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Stay:</span>
                  </div>
                  <select
                    aria-label={`Assign stay for Day ${day.dayNumber}`}
                    value={day.propertyId || ''}
                    onChange={(e) =>
                      assignPropertyToDay(day.id, e.target.value ? e.target.value : undefined)
                    }
                    className="min-h-[44px] flex-1 px-3 rounded-xl bg-white/85 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  >
                    <option value="">No stay assigned yet</option>
                    {assignableProperties.map((prop) => (
                      <option key={prop.id} value={prop.id}>
                        {prop.name} ({prop.destination})
                      </option>
                    ))}
                  </select>
                </div>

                {assignedProperty && (
                  <div className="rounded-2xl bg-blue-600/8 border border-blue-500/20 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-blue-800 truncate">
                      Booked/Planned: {assignedProperty.name}
                    </span>
                    <span className="font-bold text-blue-700 shrink-0">
                      from {formatPrice(assignedProperty.basePricePerNight, currency)}/nt
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Group Discussion Panel */}
      <div className="lg:col-span-5">
        <div className="glass-surface rounded-3xl p-4 sm:p-5 space-y-4 sticky top-36">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Group Discussion
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Drop quick notes for the group—saved automatically.
            </p>
          </div>

          <form onSubmit={handleAddNote} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={noteAuthor}
                onChange={(e) => setNoteAuthor(e.target.value)}
                placeholder="Display name"
                aria-label="Display name"
                className="w-28 min-h-[44px] px-3 rounded-xl bg-white/85 border border-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note for the group..."
                aria-label="Group note"
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-white/85 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <button
                type="submit"
                aria-label="Post group note"
                className="min-w-[44px] min-h-[44px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shadow-sm transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {groupNotes.map((note) => (
              <div
                key={note.id}
                className="rounded-2xl bg-white/80 border border-slate-200/80 p-3 flex items-start gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-full ${note.avatarColor} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                >
                  {note.author.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{note.author}</span>
                    <span className="text-[10px] text-slate-400">{note.timestamp}</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-700 mt-0.5 leading-relaxed">
                    {note.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteGroupNote(note.id)}
                  aria-label="Delete note"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

ItineraryBoard.displayName = 'ItineraryBoard';
