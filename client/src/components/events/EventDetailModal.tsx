import { X, MapPin, Clock, Calendar, Users, Star, UserCheck, UserX } from 'lucide-react';
import { formatDate, formatTime, getInitials } from '../../lib/utils';
import { useEvent, useJoinEvent, useLeaveEvent } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import { ReviewList } from '../reviews/ReviewList';
import { ReviewForm } from '../reviews/ReviewForm';
import { useState } from 'react';

interface Props {
  eventId: string;
  onClose: () => void;
}

export const EventDetailModal: React.FC<Props> = ({ eventId, onClose }) => {
  const { data: event, isLoading } = useEvent(eventId);
  const { user } = useAuthStore();
  const joinMutation = useJoinEvent();
  const leaveMutation = useLeaveEvent();
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  if (!event) return null;

  const handleJoin = () => joinMutation.mutate(event.id);
  const handleLeave = () => leaveMutation.mutate(event.id);
  const isLoading2 = joinMutation.isPending || leaveMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-xl shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-xl font-bold text-gray-900 truncate">{event.title}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Created by <span className="font-medium">{event.creator.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {(['details', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab} {tab === 'reviews' && event.reviewCount > 0 && `(${event.reviewCount})`}
            </button>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'details' ? (
            <div className="space-y-4">
              <p className="text-gray-700 leading-relaxed">{event.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="text-sm font-medium">{formatDate(event.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Clock className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Time</p>
                    <p className="text-sm font-medium">
                      {formatTime(event.startTime)} – {formatTime(event.endTime)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg sm:col-span-2">
                  <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="text-sm font-medium">{event.location}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                <span><strong>{event.joinCount}</strong> people joined</span>
                {event.reviewCount > 0 && (
                  <>
                    <span className="text-gray-300">•</span>
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span>{event.reviewCount} reviews</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {user && event.hasJoined && (
                <ReviewForm eventId={event.id} />
              )}
              {!event.hasJoined && user?.role !== 'ADMIN' && (
                <div className="text-center py-4 text-sm text-gray-500 bg-gray-50 rounded-lg">
                  Join this event to leave a review
                </div>
              )}
              <ReviewList eventId={event.id} currentUserId={user?.id} />
            </div>
          )}
        </div>

        {/* Footer with join/leave */}
        {user && user.role !== 'ADMIN' && (
          <div className="p-6 border-t border-gray-100">
            {event.hasJoined ? (
              <button
                onClick={handleLeave}
                disabled={isLoading2}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium disabled:opacity-50"
              >
                <UserX className="h-5 w-5" />
                {isLoading2 ? 'Updating...' : 'Leave Event'}
              </button>
            ) : (
              <button
                onClick={handleJoin}
                disabled={isLoading2}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              >
                <UserCheck className="h-5 w-5" />
                {isLoading2 ? 'Joining...' : 'Join Event'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
