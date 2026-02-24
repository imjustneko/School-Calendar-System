import { useState } from 'react';
import {
  CalendarDays, Users, Plus, Pencil, Trash2, BarChart3,
  MapPin, Clock, Star, UserCheck, ChevronDown, ChevronUp
} from 'lucide-react';
import { useEvents, useDeleteEvent, useEventAttendees, useEventStats } from '../../hooks/useEvents';
import { EventForm } from '../../components/events/EventForm';
import { Event } from '../../types';
import { formatDate, formatTime } from '../../lib/utils';
import { useToast } from '../../hooks/useToast.tsx';

export const AdminDashboard: React.FC = () => {
  const { data: events = [], isLoading } = useEvents();
  const deleteMutation = useDeleteEvent();
  const { toast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalJoins = events.reduce((sum, e) => sum + e.joinCount, 0);
  const upcoming = events.filter((e) => new Date(e.date) >= new Date());

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast({ title: 'Event deleted', variant: 'success' });
      setConfirmDeleteId(null);
    } catch {
      toast({ title: 'Failed to delete event', variant: 'destructive' });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all school events</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          New Event
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={<CalendarDays className="h-6 w-6 text-blue-600" />} bg="bg-blue-100"
          value={events.length} label="Total Events" />
        <StatCard icon={<Clock className="h-6 w-6 text-green-600" />} bg="bg-green-100"
          value={upcoming.length} label="Upcoming Events" />
        <StatCard icon={<Users className="h-6 w-6 text-purple-600" />} bg="bg-purple-100"
          value={totalJoins} label="Total RSVPs" />
      </div>

      {/* Events Table */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <CalendarDays className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No events yet</p>
          <button onClick={() => setShowForm(true)} className="mt-3 text-sm text-blue-600 hover:underline">
            Create your first event
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Event</th>
                  <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Date</th>
                  <th className="text-left px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Location</th>
                  <th className="text-center px-4 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">RSVPs</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {events.map((event) => (
                  <EventRow
                    key={event.id}
                    event={event}
                    isExpanded={expandedEventId === event.id}
                    onToggle={() => setExpandedEventId(expandedEventId === event.id ? null : event.id)}
                    onEdit={() => setEditingEvent(event)}
                    onDelete={() => setConfirmDeleteId(event.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {(showForm || editingEvent) && (
        <EventForm
          event={editingEvent || undefined}
          onClose={() => { setShowForm(false); setEditingEvent(null); }}
        />
      )}

      {/* Delete Confirmation */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-2">Delete Event?</h3>
            <p className="text-sm text-gray-500 mb-5">
              This will permanently delete the event and all associated RSVPs and reviews.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                disabled={deleteMutation.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; bg: string; value: number; label: string }> = ({
  icon, bg, value, label
}) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
    <div className={`p-3 ${bg} rounded-xl`}>{icon}</div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

interface EventRowProps {
  event: Event;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const EventRow: React.FC<EventRowProps> = ({ event, isExpanded, onToggle, onEdit, onDelete }) => {
  const { data: attendees } = useEventAttendees(event.id, isExpanded);
  const { data: stats } = useEventStats(event.id, isExpanded);
  const isPast = new Date(event.date) < new Date();

  return (
    <>
      <tr className={`hover:bg-gray-50 transition-colors ${isPast ? 'opacity-60' : ''}`}>
        <td className="px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggle}
              className="p-1 hover:bg-gray-200 rounded transition-colors"
              title="View details"
            >
              {isExpanded
                ? <ChevronUp className="h-4 w-4 text-gray-500" />
                : <ChevronDown className="h-4 w-4 text-gray-500" />}
            </button>
            <div>
              <p className="font-medium text-gray-900 text-sm">{event.title}</p>
              <p className="text-xs text-gray-400 md:hidden">{formatDate(event.date)}</p>
              {isPast && <span className="text-xs text-gray-400">Past</span>}
            </div>
          </div>
        </td>
        <td className="px-4 py-4 hidden md:table-cell">
          <div className="text-sm text-gray-700">{formatDate(event.date)}</div>
          <div className="text-xs text-gray-400">{formatTime(event.startTime)}</div>
        </td>
        <td className="px-4 py-4 hidden lg:table-cell">
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
            <span className="truncate max-w-[160px]">{event.location}</span>
          </div>
        </td>
        <td className="px-4 py-4 text-center">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
            <UserCheck className="h-3.5 w-3.5" />
            {event.joinCount}
          </span>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={onEdit}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              onClick={onDelete}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </td>
      </tr>

      {/* Expanded row */}
      {isExpanded && (
        <tr>
          <td colSpan={5} className="bg-blue-50 border-b border-blue-100">
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Stats */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" /> Event Stats
                  </h4>
                  {stats ? (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-white rounded-lg p-3 text-center border border-blue-100">
                        <p className="text-xl font-bold text-blue-600">{stats.joinCount}</p>
                        <p className="text-xs text-gray-500">Joined</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 text-center border border-blue-100">
                        <p className="text-xl font-bold text-blue-600">{stats.reviewCount}</p>
                        <p className="text-xs text-gray-500">Reviews</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 text-center border border-blue-100">
                        <p className="text-xl font-bold text-blue-600 flex items-center justify-center gap-1">
                          {stats.averageRating ? (
                            <><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />{stats.averageRating}</>
                          ) : '–'}
                        </p>
                        <p className="text-xs text-gray-500">Avg Rating</p>
                      </div>
                    </div>
                  ) : (
                    <div className="animate-pulse h-16 bg-gray-200 rounded-lg" />
                  )}
                </div>

                {/* Attendees */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4" /> Attendees
                  </h4>
                  {!attendees ? (
                    <div className="animate-pulse h-16 bg-gray-200 rounded-lg" />
                  ) : attendees.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">No attendees yet</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {attendees.slice(0, 10).map((a) => (
                        <div key={a.id} className="flex items-center gap-1.5 px-2 py-1 bg-white border border-blue-100 rounded-full text-xs text-gray-700">
                          <div className="w-4 h-4 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center font-bold text-[10px]">
                            {a.name[0]}
                          </div>
                          {a.name}
                        </div>
                      ))}
                      {attendees.length > 10 && (
                        <span className="text-xs text-gray-400 self-center">+{attendees.length - 10} more</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500 leading-relaxed line-clamp-2">{event.description}</p>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};
