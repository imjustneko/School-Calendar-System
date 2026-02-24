export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  creatorId: string;
  creator: { id: string; name: string; email: string };
  joinCount: number;
  reviewCount: number;
  hasJoined: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventWithReviews extends Event {
  reviews: Review[];
}

export interface Review {
  id: string;
  content: string;
  rating: number;
  userId: string;
  eventId: string;
  user: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface EventJoin {
  id: string;
  userId: string;
  eventId: string;
  joinedAt: string;
  event?: { id: string; title: string };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface CreateEventInput {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
}
