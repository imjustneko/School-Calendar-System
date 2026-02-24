import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewsApi } from '../api/reviews.api';
import { EVENT_KEY } from './useEvents';

export const useReviews = (eventId: string) =>
  useQuery({
    queryKey: ['reviews', eventId],
    queryFn: () => reviewsApi.getForEvent(eventId),
    enabled: !!eventId,
  });

export const useCreateReview = (eventId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { content: string; rating: number }) => reviewsApi.create(eventId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', eventId] });
      qc.invalidateQueries({ queryKey: EVENT_KEY(eventId) });
    },
  });
};

export const useDeleteReview = (eventId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => reviewsApi.delete(reviewId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', eventId] });
      qc.invalidateQueries({ queryKey: EVENT_KEY(eventId) });
    },
  });
};
