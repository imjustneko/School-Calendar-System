import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import { useState } from 'react';
import { useEvents } from '../../hooks/useEvents';
import { EventDetailModal } from '../events/EventDetailModal';
import { EventContentArg } from '@fullcalendar/core';
import { Users } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { data: events = [], isLoading } = useEvents();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const calendarEvents = events.map((event) => ({
    id: event.id,
    title: event.title,
    start: event.date.split('T')[0], // Just date part
    extendedProps: {
      location: event.location,
      joinCount: event.joinCount,
      hasJoined: event.hasJoined,
      startTime: event.startTime,
    },
  }));

  const renderEventContent = (arg: EventContentArg) => {
    const { hasJoined, joinCount } = arg.event.extendedProps as {
      hasJoined: boolean;
      joinCount: number;
    };

    return (
      <div className={`px-1.5 py-0.5 truncate text-xs font-medium flex items-center gap-1 ${
        hasJoined ? 'opacity-100' : 'opacity-90'
      }`}>
        {hasJoined && <span className="w-1.5 h-1.5 bg-white rounded-full flex-shrink-0" />}
        <span className="truncate">{arg.event.title}</span>
        <span className="flex items-center gap-0.5 flex-shrink-0 opacity-75">
          <Users className="w-2.5 h-2.5" />{joinCount}
        </span>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : (
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek',
          }}
          events={calendarEvents}
          eventClick={(info) => setSelectedEventId(info.event.id)}
          eventContent={renderEventContent}
          height="auto"
          aspectRatio={1.8}
          dayMaxEvents={3}
          moreLinkClick="popover"
          nowIndicator={true}
        />
      )}

      {selectedEventId && (
        <EventDetailModal
          eventId={selectedEventId}
          onClose={() => setSelectedEventId(null)}
        />
      )}
    </div>
  );
};
