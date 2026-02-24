import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2 } from 'lucide-react';
import { useCreateEvent, useUpdateEvent } from '../../hooks/useEvents';
import { Event } from '../../types';
import { formatDateForInput } from '../../lib/utils';
import { useToast } from '../../hooks/useToast.tsx';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date is required'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time required'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time required'),
  location: z.string().min(3, 'Location required'),
}).refine((d) => d.startTime < d.endTime, {
  message: 'End time must be after start time',
  path: ['endTime'],
});

type FormValues = z.infer<typeof schema>;

interface Props {
  event?: Event;
  onClose: () => void;
  onSuccess?: () => void;
}

export const EventForm: React.FC<Props> = ({ event, onClose, onSuccess }) => {
  const { toast } = useToast();
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent(event?.id || '');
  const isEditing = !!event;

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: event ? {
      title: event.title,
      description: event.description,
      date: formatDateForInput(event.date),
      startTime: event.startTime,
      endTime: event.endTime,
      location: event.location,
    } : undefined,
  });

  const onSubmit = async (data: FormValues) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data);
        toast({ title: 'Event updated', variant: 'success' });
      } else {
        await createMutation.mutateAsync(data);
        toast({ title: 'Event created', variant: 'success' });
      }
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast({ title: 'Error', description: msg || 'Something went wrong', variant: 'destructive' });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const inputClass = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";
  const errorClass = "text-xs text-red-600 mt-1";

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-900">
            {isEditing ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className={labelClass}>Title</label>
            <input {...register('title')} className={inputClass} placeholder="Event title" />
            {errors.title && <p className={errorClass}>{errors.title.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              {...register('description')}
              className={`${inputClass} resize-none`}
              rows={3}
              placeholder="Describe the event..."
            />
            {errors.description && <p className={errorClass}>{errors.description.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Date</label>
            <input {...register('date')} type="date" className={inputClass} />
            {errors.date && <p className={errorClass}>{errors.date.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Start Time</label>
              <input {...register('startTime')} type="time" className={inputClass} />
              {errors.startTime && <p className={errorClass}>{errors.startTime.message}</p>}
            </div>
            <div>
              <label className={labelClass}>End Time</label>
              <input {...register('endTime')} type="time" className={inputClass} />
              {errors.endTime && <p className={errorClass}>{errors.endTime.message}</p>}
            </div>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <input {...register('location')} className={inputClass} placeholder="Where is this event?" />
            {errors.location && <p className={errorClass}>{errors.location.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
