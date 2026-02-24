import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eventsApi } from '../api/events.api';
import { CreateEventInput } from '../types';

export const EVENTS_KEY = ['events'];
export const EVENT_KEY = (id: string) => ['events', id];

export const useEvents = () =>
  useQuery({ queryKey: EVENTS_KEY, queryFn: eventsApi.getAll });

export const useEvent = (id: string) =>
  useQuery({ queryKey: EVENT_KEY(id), queryFn: () => eventsApi.getById(id), enabled: !!id });

export const useMyEvents = () =>
  useQuery({ queryKey: ['my-events'], queryFn: eventsApi.getMyEvents });

export const useCreateEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEventInput) => eventsApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: EVENTS_KEY }),
  });
};

export const useUpdateEvent = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CreateEventInput>) => eventsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: EVENTS_KEY });
      qc.invalidateQueries({ queryKey: EVENT_KEY(id) });
    },
  });
};

export const useDeleteEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: EVENTS_KEY }),
  });
};

export const useJoinEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventsApi.join(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: EVENTS_KEY });
      qc.invalidateQueries({ queryKey: EVENT_KEY(id) });
      qc.invalidateQueries({ queryKey: ['my-events'] });
    },
  });
};

export const useLeaveEvent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventsApi.leave(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: EVENTS_KEY });
      qc.invalidateQueries({ queryKey: EVENT_KEY(id) });
      qc.invalidateQueries({ queryKey: ['my-events'] });
    },
  });
};

export const useEventAttendees = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ['events', id, 'attendees'],
    queryFn: () => eventsApi.getAttendees(id),
    enabled,
  });

export const useEventStats = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ['events', id, 'stats'],
    queryFn: () => eventsApi.getStats(id),
    enabled,
  });
