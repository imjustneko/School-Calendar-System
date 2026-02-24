import { Request, Response, NextFunction } from 'express';
import {
  createEvent, getAllEvents, getEventById, updateEvent, deleteEvent,
  joinEvent, leaveEvent, getEventAttendees, getUserJoinedEvents, getEventStats,
} from './event.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';

export const listEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const events = await getAllEvents(req.user?.userId);
    sendSuccess(res, events);
  } catch (err) { next(err); }
};

export const getEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const event = await getEventById(req.params.id, req.user?.userId);
    sendSuccess(res, event);
  } catch (err) { next(err); }
};

export const createEventHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const event = await createEvent(req.body, req.user!.userId);
    sendCreated(res, event, 'Event created successfully');
  } catch (err) { next(err); }
};

export const updateEventHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const event = await updateEvent(req.params.id, req.body);
    sendSuccess(res, event, 'Event updated successfully');
  } catch (err) { next(err); }
};

export const deleteEventHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await deleteEvent(req.params.id);
    sendNoContent(res);
  } catch (err) { next(err); }
};

export const joinEventHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const join = await joinEvent(req.params.id, req.user!.userId);
    sendCreated(res, join, 'Successfully joined event');
  } catch (err) { next(err); }
};

export const leaveEventHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await leaveEvent(req.params.id, req.user!.userId);
    sendNoContent(res);
  } catch (err) { next(err); }
};

export const getAttendeesHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const attendees = await getEventAttendees(req.params.id);
    sendSuccess(res, attendees);
  } catch (err) { next(err); }
};

export const getMyEventsHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const events = await getUserJoinedEvents(req.user!.userId);
    sendSuccess(res, events);
  } catch (err) { next(err); }
};

export const getEventStatsHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await getEventStats(req.params.id);
    sendSuccess(res, stats);
  } catch (err) { next(err); }
};
