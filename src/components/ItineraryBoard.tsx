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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Day-by-Day Ordered Timeline */}
      <div className="lg:col-span-7 space-y-4">
        <div className="glass-surface rounded-3xl p-4 sm:p-5">
          <div className="mb-4">
            <h1
              id="main-heading"
              tabIndex={-1}
              className="text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2"
            >
              <CalendarDays className="w-5 h-5 text-blue-700" aria-hidden="true" />
              <span>Trip Itinerary</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-700">
              Add trip dates and assign shortlisted stays to each day.
            </p>
          </div>

          {/* Add Day Form with Explicit Labels */}
          <form onSubmit={handleAddDay} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-4">
              <label htmlFor="new-day-date" className="block text-xs font-bold text-slate-800 mb-1">
                Date label
              </label>
              <input
                id="new-day-date"
                type="text"
                value={newDateLabel}
                onChange={(e) => setNewDateLabel(e.target.value)}
                placeholder="e.g. Dec 17"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            <div className="sm:col-span-5">
              <label htmlFor="new-day-plan" className="block text-xs font-bold text-slate-800 mb-1">
                Day plan
              </label>
              <input
                id="new-day-plan"
                type="text"
                value={newDayTitle}
                onChange={(e) => setNewDayTitle(e.target.value)}
                placeholder="e.g. Backwater Cruise"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            <div className="sm:col-span-3 flex items-end">
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Day</span>
              </button>
            </div>
          </form>
        </div>

        {/* Ordered List of Itinerary Days */}
        <ol role="list" className="space-y-3">
          {itineraryDays.map((day) => {
            const assignedProperty = allKnown.find((p) => p.id === day.propertyId);
            const dateInputId = `day-date-${day.id}`;
            const titleInputId = `day-title-${day.id}`;
            const staySelectId = `day-stay-${day.id}`;

            return (
              <li
                key={day.id}
                className="glass-surface rounded-3xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div
                      aria-hidden="true"
                      className="w-11 h-11 rounded-2xl bg-blue-700 text-white font-extrabold text-sm flex flex-col items-center justify-center shrink-0 shadow-sm"
                    >
                      <span className="text-xs leading-none">D{day.dayNumber}</span>
                    </div>

                    <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label htmlFor={dateInputId} className="visually-hidden">
                          Day {day.dayNumber} date
                        </label>
                        <input
                          id={dateInputId}
                          type="text"
                          value={day.dateLabel}
                          onChange={(e) =>
                            updateItineraryDay(day.id, { dateLabel: e.target.value })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-bold text-blue-800"
                        />
                      </div>

                      <div>
                        <label htmlFor={titleInputId} className="visually-hidden">
                          Day {day.dayNumber} plan title
                        </label>
                        <input
                          id={titleInputId}
                          type="text"
                          value={day.title}
                          onChange={(e) =>
                            updateItineraryDay(day.id, { title: e.target.value })
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-900"
                        />
                      </div>
                    </div>
                  </div>

                  {itineraryDays.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItineraryDay(day.id)}
                      aria-label={`Remove Day ${day.dayNumber}`}
                      className="min-w-[44px] min-h-[44px] rounded-xl text-slate-600 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Stay Assignment */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-300">
                  <label
                    htmlFor={staySelectId}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800 shrink-0"
                  >
                    <Building2 className="w-4 h-4 text-blue-700" aria-hidden="true" />
                    <span>Assigned Stay:</span>
                  </label>
                  <select
                    id={staySelectId}
                    value={day.propertyId || ''}
                    onChange={(e) =>
                      assignPropertyToDay(day.id, e.target.value ? e.target.value : undefined)
                    }
                    className="min-h-[44px] flex-1 px-3 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900"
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
                  <div className="rounded-2xl bg-blue-50 border border-blue-300 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-bold text-blue-900">
                      Planned: {assignedProperty.name}
                    </span>
                    <span className="font-extrabold text-blue-800 shrink-0">
                      from {formatPrice(assignedProperty.basePricePerNight, currency)}/nt
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Right: Group Discussion Panel */}
      <aside aria-label="Group discussion" className="lg:col-span-5">
        <div className="glass-surface rounded-3xl p-4 sm:p-5 space-y-4 sticky top-36">
          <div>
            <h2 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-700" aria-hidden="true" />
              <span>Group Discussion</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              Drop quick notes for the group—synced live across room members.
            </p>
          </div>

          <form onSubmit={handleAddNote} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-4">
                <label htmlFor="note-author-input" className="block text-xs font-bold text-slate-800 mb-1">
                  Display name
                </label>
                <input
                  id="note-author-input"
                  type="text"
                  autoComplete="nickname"
                  value={noteAuthor}
                  onChange={(e) => setNoteAuthor(e.target.value)}
                  placeholder="Traveler"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900"
                />
              </div>

              <div className="sm:col-span-8">
                <label htmlFor="note-message-input" className="block text-xs font-bold text-slate-800 mb-1">
                  Note for the group
                </label>
                <div className="flex gap-2">
                  <input
                    id="note-message-input"
                    type="text"
                    required
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Share flight or stay thoughts..."
                    className="flex-1 min-h-[44px] px-3 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    aria-label="Send group note"
                    className="min-w-[44px] min-h-[44px] px-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white flex items-center justify-center shadow-sm transition-colors"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </form>

          <ul role="list" className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {groupNotes.map((note) => (
              <li
                key={note.id}
                className="rounded-2xl bg-white border border-slate-300 p-3.5 flex items-start gap-3"
              >
                <div
                  aria-hidden="true"
                  className={`w-8 h-8 rounded-full ${note.avatarColor} text-white text-xs font-extrabold flex items-center justify-center shrink-0`}
                >
                  {note.author.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-950">
                      {note.author}
                    </span>
                    <span className="text-xs text-slate-600">{note.timestamp}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 mt-1 leading-relaxed max-w-[60ch]">
                    {note.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteGroupNote(note.id)}
                  aria-label={`Delete note from ${note.author}`}
                  className="min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
});

ItineraryBoard.displayName = 'ItineraryBoard';
