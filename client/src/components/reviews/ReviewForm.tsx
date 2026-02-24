import { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { useCreateReview } from '../../hooks/useReviews';
import { useToast } from '../../hooks/useToast.tsx';

interface Props { eventId: string; }

export const ReviewForm: React.FC<Props> = ({ eventId }) => {
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const { toast } = useToast();
  const mutation = useCreateReview(eventId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) { toast({ title: 'Please select a rating', variant: 'destructive' }); return; }
    if (content.trim().length < 10) { toast({ title: 'Review must be at least 10 characters', variant: 'destructive' }); return; }

    try {
      await mutation.mutateAsync({ content: content.trim(), rating });
      setContent('');
      setRating(0);
      toast({ title: 'Review posted!', variant: 'success' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast({ title: 'Error', description: msg || 'Could not post review', variant: 'destructive' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-blue-50 rounded-lg p-4 space-y-3">
      <p className="text-sm font-medium text-gray-700">Leave a Review</p>

      {/* Star rating */}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className="focus:outline-none"
          >
            <Star
              className={`h-6 w-6 transition-colors ${
                star <= (hovered || rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
        {rating > 0 && (
          <span className="text-sm text-gray-500 ml-2 self-center">{rating}/5</span>
        )}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your experience..."
        rows={3}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />

      <button
        type="submit"
        disabled={mutation.isPending}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Post Review
      </button>
    </form>
  );
};
