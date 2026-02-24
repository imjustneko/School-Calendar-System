import { prisma } from '../../config/database';
import { CreateEventInput, UpdateEventInput } from './event.schema';

const eventWithDetails = {
  creator: { select: { id: true, name: true, email: true } },
  _count: { select: { joins: true, reviews: true } },
};

export const createEvent = async (input: CreateEventInput, creatorId: string) => {
  const dateObj = new Date(input.date + 'T00:00:00.000Z');

  return prisma.event.create({
    data: {
      title: input.title,
      description: input.description,
      date: dateObj,
      startTime: input.startTime,
      endTime: input.endTime,
      location: input.location,
      creatorId,
    },
    include: eventWithDetails,
  });
};

export const getAllEvents = async (userId?: string) => {
  const events = await prisma.event.findMany({
    include: {
      ...eventWithDetails,
      ...(userId ? { joins: { where: { userId }, select: { id: true } } } : {}),
    },
    orderBy: { date: 'asc' },
  });

  return events.map((event) => ({
    ...event,
    joinCount: event._count.joins,
    reviewCount: event._count.reviews,
    hasJoined: userId ? (event as any).joins?.length > 0 : false,
    joins: undefined,
    _count: undefined,
  }));
};

export const getEventById = async (id: string, userId?: string) => {
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, name: true, email: true } },
      _count: { select: { joins: true, reviews: true } },
      ...(userId ? { joins: { where: { userId }, select: { id: true } } } : {}),
      reviews: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      },
    },
  });

  if (!event) throw new Error('Event not found');

  return {
    ...event,
    joinCount: event._count.joins,
    reviewCount: event._count.reviews,
    hasJoined: userId ? (event as any).joins?.length > 0 : false,
    joins: undefined,
    _count: undefined,
  };
};

export const updateEvent = async (id: string, input: UpdateEventInput) => {
  const exists = await prisma.event.findUnique({ where: { id } });
  if (!exists) throw new Error('Event not found');

  const data: Record<string, unknown> = { ...input };
  if (input.date) {
    data.date = new Date(input.date + 'T00:00:00.000Z');
  }

  return prisma.event.update({
    where: { id },
    data,
    include: eventWithDetails,
  });
};

export const deleteEvent = async (id: string) => {
  const exists = await prisma.event.findUnique({ where: { id } });
  if (!exists) throw new Error('Event not found');
  return prisma.event.delete({ where: { id } });
};

export const joinEvent = async (eventId: string, userId: string) => {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error('Event not found');

  const existing = await prisma.eventJoin.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });
  if (existing) throw new Error('Already joined this event');

  return prisma.eventJoin.create({
    data: { userId, eventId },
    include: { event: { select: { id: true, title: true } } },
  });
};

export const leaveEvent = async (eventId: string, userId: string) => {
  const join = await prisma.eventJoin.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });
  if (!join) throw new Error('You have not joined this event');

  return prisma.eventJoin.delete({ where: { id: join.id } });
};

export const getEventAttendees = async (eventId: string) => {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error('Event not found');

  const joins = await prisma.eventJoin.findMany({
    where: { eventId },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { joinedAt: 'asc' },
  });

  return joins.map((j) => ({ ...j.user, joinedAt: j.joinedAt }));
};

export const getUserJoinedEvents = async (userId: string) => {
  const joins = await prisma.eventJoin.findMany({
    where: { userId },
    include: {
      event: {
        include: {
          creator: { select: { id: true, name: true } },
          _count: { select: { joins: true } },
        },
      },
    },
    orderBy: { event: { date: 'asc' } },
  });

  return joins.map((j) => ({
    ...j.event,
    joinCount: j.event._count.joins,
    hasJoined: true,
    joinedAt: j.joinedAt,
  }));
};

// Admin dashboard stats
export const getEventStats = async (eventId: string) => {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      _count: { select: { joins: true, reviews: true } },
      reviews: { select: { rating: true } },
    },
  });
  if (!event) throw new Error('Event not found');

  const avgRating =
    event.reviews.length > 0
      ? event.reviews.reduce((sum, r) => sum + r.rating, 0) / event.reviews.length
      : null;

  return {
    joinCount: event._count.joins,
    reviewCount: event._count.reviews,
    averageRating: avgRating ? Math.round(avgRating * 10) / 10 : null,
  };
};
