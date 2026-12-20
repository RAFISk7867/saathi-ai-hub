import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Feedback } from '../models';
import { optionalAuth, requireAuth, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

const feedbackSchema = z.object({
  category: z.enum(['general', 'ai-accuracy', 'feature', 'bug']).default('general'),
  rating: z.coerce.number().min(1).max(5),
  message: z.string().min(4, 'Please share a brief note').max(1500),
  feature: z.string().max(80).optional().default(''),
});

router.post('/', optionalAuth, validateBody(feedbackSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const entry = await Feedback.create({
      userId: req.user?.userId || null,
      category: req.body.category,
      rating: req.body.rating,
      message: req.body.message,
      feature: req.body.feature || '',
      status: 'new',
    });
    res.status(201).json({
      success: true,
      data: { feedback: entry, message: 'Thank you for helping improve Saathi AI Hub.' },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/', requireAuth, requireRole('admin'), async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const items = await Feedback.find().sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, data: { feedback: items, total: items.length } });
  } catch (err) {
    return next(err);
  }
});

export default router;
