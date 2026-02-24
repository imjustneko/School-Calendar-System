import { prisma } from '../../config/database';
import { CreateReviewInput } from './review.schema';

export const createReview = async (
  eventId: string,
  userId: string,
  input: CreateReviewInput
) => {
  // Verify event exists
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error('Event not found');

  // User must have joined the event to review it
  const join = await prisma.eventJoin.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });
  if (!join) throw new Error('You must join an event before leaving a review');

  return prisma.review.create({
    data: { content: input.content, rating: input.rating, userId, eventId },
    include: { user: { select: { id: true, name: true } } },
  });
};

export const getReviewsForEvent = async (eventId: string) => {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new Error('Event not found');

  return prisma.review.findMany({
    where: { eventId },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

export const updateReview = async (
  reviewId: string,
  userId: string,
  role: string,
  input: Partial<CreateReviewInput>
) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new Error('Review not found');

  if (review.userId !== userId && role !== 'ADMIN') {
    throw new Error('Not authorized to update this review');
  }

  return prisma.review.update({
    where: { id: reviewId },
    data: input,
    include: { user: { select: { id: true, name: true } } },
  });
};

export const deleteReview = async (reviewId: string, userId: string, role: string) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new Error('Review not found');

  if (review.userId !== userId && role !== 'ADMIN') {
    throw new Error('Not authorized to delete this review');
  }

  return prisma.review.delete({ where: { id: reviewId } });
};
