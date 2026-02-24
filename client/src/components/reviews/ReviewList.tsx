import { Star, Trash2 } from 'lucide-react';
import { useReviews, useDeleteReview } from '../../hooks/useReviews';
import { getInitials, formatDate } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';

interface Props {
  eventId: string;
  currentUserId?: string;
}

export const ReviewList: React.FC<Props> = ({ eventId }) => {
  const { data: reviews, isLoading } = useReviews(eventId);
  const { user } = useAuthStore();
  const deleteMutation = useDeleteReview(eventId);

  if (isLoading) return <div className="text-center py-4 text-gray-400 text-sm">Loading reviews...</div>;
  if (!reviews || reviews.length === 0) {
    return <div className="text-center py-6 text-gray-400 text-sm">No reviews yet</div>;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-700">{reviews.length} Review{reviews.length !== 1 ? 's' : ''}</p>
      {reviews.map((review) => (
        <div key={review.id} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium text-gray-600">
                {getInitials(review.user.name)}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{review.user.name}</p>
                <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-200'
                    }`}
                  />
                ))}
              </div>
              {(user?.id === review.userId || user?.role === 'ADMIN') && (
                <button
                  onClick={() => deleteMutation.mutate(review.id)}
                  disabled={deleteMutation.isPending}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-gray-700">{review.content}</p>
        </div>
      ))}
    </div>
  );
};
