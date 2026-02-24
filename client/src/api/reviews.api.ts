import api from './axios';
import { Review, ApiResponse } from '../types';

export const reviewsApi = {
  getForEvent: async (eventId: string): Promise<Review[]> => {
    const res = await api.get<ApiResponse<Review[]>>(`/reviews/events/${eventId}/reviews`);
    return res.data.data!;
  },

  create: async (eventId: string, data: { content: string; rating: number }): Promise<Review> => {
    const res = await api.post<ApiResponse<Review>>(`/reviews/events/${eventId}/reviews`, data);
    return res.data.data!;
  },

  update: async (id: string, data: { content?: string; rating?: number }): Promise<Review> => {
    const res = await api.put<ApiResponse<Review>>(`/reviews/${id}`, data);
    return res.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/reviews/${id}`);
  },
};
