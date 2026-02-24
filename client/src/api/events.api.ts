import api from './axios';
import { Event, EventWithReviews, ApiResponse, CreateEventInput } from '../types';

export const eventsApi = {
  getAll: async (): Promise<Event[]> => {
    const res = await api.get<ApiResponse<Event[]>>('/events');
    return res.data.data!;
  },

  getById: async (id: string): Promise<EventWithReviews> => {
    const res = await api.get<ApiResponse<EventWithReviews>>(`/events/${id}`);
    return res.data.data!;
  },

  create: async (data: CreateEventInput): Promise<Event> => {
    const res = await api.post<ApiResponse<Event>>('/events', data);
    return res.data.data!;
  },

  update: async (id: string, data: Partial<CreateEventInput>): Promise<Event> => {
    const res = await api.put<ApiResponse<Event>>(`/events/${id}`, data);
    return res.data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/events/${id}`);
  },

  join: async (id: string): Promise<void> => {
    await api.post(`/events/${id}/join`);
  },

  leave: async (id: string): Promise<void> => {
    await api.delete(`/events/${id}/join`);
  },

  getAttendees: async (id: string) => {
    const res = await api.get<ApiResponse<{ id: string; name: string; email: string; joinedAt: string }[]>>(
      `/events/${id}/attendees`
    );
    return res.data.data!;
  },

  getStats: async (id: string) => {
    const res = await api.get<ApiResponse<{ joinCount: number; reviewCount: number; averageRating: number | null }>>(
      `/events/${id}/stats`
    );
    return res.data.data!;
  },

  getMyEvents: async (): Promise<Event[]> => {
    const res = await api.get<ApiResponse<Event[]>>('/events/my-events');
    return res.data.data!;
  },
};
