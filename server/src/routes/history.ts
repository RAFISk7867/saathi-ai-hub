import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AIInteraction, SavedResource, DietPlan, Conversation, Message } from '../models';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';

export const historyRouter = Router();
historyRouter.use(requireAuth);

historyRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filter: Record<string, unknown> = { userId: req.user!.userId };
    const type = req.query.type as string | undefined;
    if (type && type !== 'all') filter.type = type;
    const items = await AIInteraction.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, data: { items, total: items.length } });
  } catch (err) {
    return next(err);
  }
});

historyRouter.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const item = await AIInteraction.findOne({ _id: req.params.id, userId: req.user!.userId }).lean().catch(() => null);
    if (!item) return next(AppError.notFound('History record not found.'));
    res.json({ success: true, data: { item } });
  } catch (err) {
    return next(err);
  }
});

historyRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await AIInteraction.findOneAndDelete({ _id: req.params.id, userId: req.user!.userId }).catch(() => null);
    if (!deleted) return next(AppError.notFound('History record not found.'));
    res.json({ success: true, data: { message: 'Record deleted.' } });
  } catch (err) {
    return next(err);
  }
});

export const savedResourcesRouter = Router();
savedResourcesRouter.use(requireAuth);

const saveResourceSchema = z.object({
  resourceType: z.enum(['facility', 'program', 'campaign', 'article', 'symptom', 'medicine', 'chat']),
  resourceId: z.string().min(1),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).optional().default(''),
  metadata: z.unknown().optional(),
});

savedResourcesRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const items = await SavedResource.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: { items, total: items.length } });
  } catch (err) {
    return next(err);
  }
});

savedResourcesRouter.post('/', validateBody(saveResourceSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const existing = await SavedResource.findOne({
      userId,
      resourceType: req.body.resourceType,
      resourceId: req.body.resourceId,
    }).lean();
    if (existing) {
      return res.json({ success: true, data: { item: existing, alreadySaved: true } });
    }
    const item = await SavedResource.create({
      userId,
      resourceType: req.body.resourceType,
      resourceId: req.body.resourceId,
      title: req.body.title,
      subtitle: req.body.subtitle || '',
      metadata: req.body.metadata,
    });
    return res.status(201).json({ success: true, data: { item } });
  } catch (err) {
    return next(err);
  }
});

savedResourcesRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await SavedResource.findOneAndDelete({ _id: req.params.id, userId: req.user!.userId }).catch(() => null);
    if (!deleted) return next(AppError.notFound('Saved resource not found.'));
    res.json({ success: true, data: { message: 'Removed from saved items.' } });
  } catch (err) {
    return next(err);
  }
});

export const dietPlansRouter = Router();
dietPlansRouter.use(requireAuth);

const saveDietSchema = z.object({
  title: z.string().min(1).max(160),
  preferences: z.unknown(),
  plan: z.unknown(),
  language: z.string().optional().default('en'),
  source: z.enum(['gemini', 'fallback']).optional().default('fallback'),
  isDemoMode: z.boolean().optional().default(false),
});

dietPlansRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const plans = await DietPlan.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: { plans, total: plans.length } });
  } catch (err) {
    return next(err);
  }
});

dietPlansRouter.post('/', validateBody(saveDietSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const plan = await DietPlan.create({
      userId: req.user!.userId,
      ...req.body,
    });
    res.status(201).json({ success: true, data: { plan } });
  } catch (err) {
    return next(err);
  }
});

dietPlansRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await DietPlan.findOneAndDelete({ _id: req.params.id, userId: req.user!.userId }).catch(() => null);
    if (!deleted) return next(AppError.notFound('Diet plan not found.'));
    res.json({ success: true, data: { message: 'Diet plan deleted.' } });
  } catch (err) {
    return next(err);
  }
});

export const conversationsRouter = Router();
conversationsRouter.use(requireAuth);

conversationsRouter.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const conversations = await Conversation.find({ userId: req.user!.userId }).sort({ lastMessageAt: -1 }).lean();
    res.json({ success: true, data: { conversations } });
  } catch (err) {
    return next(err);
  }
});

conversationsRouter.get('/:id/messages', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const conv = await Conversation.findOne({ _id: req.params.id, userId: req.user!.userId }).lean().catch(() => null);
    if (!conv) return next(AppError.notFound('Conversation not found.'));
    const messages = await Message.find({ conversationId: conv._id }).sort({ createdAt: 1 }).lean();
    res.json({ success: true, data: { conversation: conv, messages } });
  } catch (err) {
    return next(err);
  }
});

conversationsRouter.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const deleted = await Conversation.findOneAndDelete({ _id: req.params.id, userId: req.user!.userId }).catch(() => null);
    if (!deleted) return next(AppError.notFound('Conversation not found.'));
    await Message.deleteMany({ conversationId: deleted._id });
    res.json({ success: true, data: { message: 'Conversation cleared.' } });
  } catch (err) {
    return next(err);
  }
});
