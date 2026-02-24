import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CalendarView } from '../../components/calendar/CalendarView';
import { EventForm } from '../../components/events/EventForm';
import { useAuthStore } from '../../store/authStore';

export const CalendarPage: React.FC = () => {
  const { user } = useAuthStore();
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">School Calendar</h1>
          <p className="text-gray-500 text-sm mt-1">View and join upcoming school events</p>
        </div>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
        )}
      </div>

      <CalendarView />

      {showForm && (
        <EventForm onClose={() => setShowForm(false)} />
      )}
    </div>
  );
};
