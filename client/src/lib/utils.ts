import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, isValid } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return isValid(date) ? format(date, 'MMMM d, yyyy') : dateStr;
  } catch {
    return dateStr;
  }
}

export function formatTime(time: string): string {
  try {
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return format(date, 'h:mm a');
  } catch {
    return time;
  }
}

export function formatDateForInput(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return isValid(date) ? format(date, 'yyyy-MM-dd') : dateStr;
  } catch {
    return dateStr;
  }
}

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const getRatingColor = (rating: number): string => {
  if (rating >= 4) return 'text-green-600';
  if (rating >= 3) return 'text-yellow-600';
  return 'text-red-600';
};
