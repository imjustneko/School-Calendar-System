import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth.middleware';
import { prisma } from '../../config/database';
import { sendSuccess } from '../../utils/response';
import { Request, Response, NextFunction } from 'express';

const router = Router();

// Admin: list all users
router.get('/', requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { joinedEvents: true, reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, users);
  } catch (err) {
    next(err);
  }
});

// Admin: get single user
router.get('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        joinedEvents: {
          include: { event: { select: { id: true, title: true, date: true } } },
        },
      },
    });
    if (!user) {
      sendSuccess(res, null, 'User not found');
      return;
    }
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
});

export default router;
