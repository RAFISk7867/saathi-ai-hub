import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  User,
  UserProfile,
  RefreshToken,
  AIInteraction,
  SavedResource,
  DietPlan,
  Conversation,
  Message,
  Notification,
  SymptomAssessment,
  MedicineIdentification,
} from '../models';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';

const router = Router();
router.use(requireAuth);

const profileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  ageGroup: z.string().max(30).optional(),
  preferredLanguage: z.enum(['en', 'te', 'hi']).optional(),
  phone: z.string().max(25).optional(),
  state: z.string().max(80).optional(),
  district: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  dietaryPreference: z.string().max(40).optional(),
  allergies: z.array(z.string().max(50)).max(20).optional(),
  healthPreferences: z.array(z.string().max(50)).max(20).optional(),
});

const preferencesSchema = z.object({
  preferredLanguage: z.enum(['en', 'te', 'hi']).optional(),
  notificationsEnabled: z.boolean().optional(),
  emailUpdatesEnabled: z.boolean().optional(),
  dietaryPreference: z.string().max(40).optional(),
});

router.get('/profile', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) return next(AppError.notFound('User not found.'));
    let profile = await UserProfile.findOne({ userId: user._id }).lean();
    if (!profile) {
      profile = (await UserProfile.create({ userId: user._id })).toObject();
    }
    return res.json({
      success: true,
      data: {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          preferredLanguage: user.preferredLanguage,
          ageGroup: user.ageGroup,
          isEmailVerified: user.isEmailVerified,
          createdAt: user.createdAt,
        },
        profile,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/profile', validateBody(profileSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) return next(AppError.notFound('User not found.'));

    if (req.body.name) user.name = req.body.name.trim();
    if (req.body.ageGroup !== undefined) user.ageGroup = req.body.ageGroup;
    if (req.body.preferredLanguage) user.preferredLanguage = req.body.preferredLanguage;
    await user.save();

    const profileUpdate: Record<string, unknown> = {};
    for (const key of ['phone', 'state', 'district', 'city', 'dietaryPreference', 'allergies', 'healthPreferences']) {
      if (req.body[key] !== undefined) profileUpdate[key] = req.body[key];
    }

    const profile = await UserProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: profileUpdate },
      { upsert: true, new: true }
    );

    return res.json({
      success: true,
      data: {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          preferredLanguage: user.preferredLanguage,
          ageGroup: user.ageGroup,
          isEmailVerified: user.isEmailVerified,
        },
        profile,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/preferences', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [user, profile] = await Promise.all([
      User.findById(req.user!.userId).lean(),
      UserProfile.findOne({ userId: req.user!.userId }).lean(),
    ]);
    res.json({
      success: true,
      data: {
        preferredLanguage: user?.preferredLanguage || 'en',
        notificationsEnabled: profile?.notificationsEnabled ?? true,
        emailUpdatesEnabled: profile?.emailUpdatesEnabled ?? false,
        dietaryPreference: profile?.dietaryPreference || 'vegetarian',
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/preferences', validateBody(preferencesSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (req.body.preferredLanguage) {
      await User.findByIdAndUpdate(req.user!.userId, { preferredLanguage: req.body.preferredLanguage });
    }
    const update: Record<string, unknown> = {};
    if (req.body.notificationsEnabled !== undefined) update.notificationsEnabled = req.body.notificationsEnabled;
    if (req.body.emailUpdatesEnabled !== undefined) update.emailUpdatesEnabled = req.body.emailUpdatesEnabled;
    if (req.body.dietaryPreference !== undefined) update.dietaryPreference = req.body.dietaryPreference;
    await UserProfile.findOneAndUpdate({ userId: req.user!.userId }, { $set: update }, { upsert: true });
    res.json({ success: true, data: { message: 'Preferences updated.' } });
  } catch (err) {
    return next(err);
  }
});

router.get('/export', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const [user, profile, interactions, savedResources, dietPlans, conversations] = await Promise.all([
      User.findById(userId).lean(),
      UserProfile.findOne({ userId }).lean(),
      AIInteraction.find({ userId }).sort({ createdAt: -1 }).lean(),
      SavedResource.find({ userId }).sort({ createdAt: -1 }).lean(),
      DietPlan.find({ userId }).sort({ createdAt: -1 }).lean(),
      Conversation.find({ userId }).sort({ lastMessageAt: -1 }).lean(),
    ]);
    res.setHeader('Content-Disposition', 'attachment; filename="saathi-my-data.json"');
    res.json({
      success: true,
      data: {
        exportedAt: new Date().toISOString(),
        account: user
          ? { name: user.name, email: user.email, preferredLanguage: user.preferredLanguage, ageGroup: user.ageGroup }
          : null,
        profile,
        interactions,
        savedResources,
        dietPlans,
        conversations,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/notifications', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const items = await Notification.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ success: true, data: { notifications: items } });
  } catch (err) {
    return next(err);
  }
});

router.post('/notifications/read-all', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await Notification.updateMany({ userId: req.user!.userId, read: false }, { $set: { read: true } });
    res.json({ success: true, data: { message: 'All notifications marked as read.' } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/account', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    await Promise.all([
      User.findByIdAndDelete(userId),
      UserProfile.deleteMany({ userId }),
      RefreshToken.deleteMany({ userId }),
      AIInteraction.deleteMany({ userId }),
      SavedResource.deleteMany({ userId }),
      DietPlan.deleteMany({ userId }),
      Conversation.deleteMany({ userId }),
      Message.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
      SymptomAssessment.deleteMany({ userId }),
      MedicineIdentification.deleteMany({ userId }),
    ]);
    res.clearCookie('saathi_access_token');
    res.clearCookie('saathi_refresh_token');
    res.json({ success: true, data: { message: 'Your account and all saved data have been permanently deleted.' } });
  } catch (err) {
    return next(err);
  }
});

export default router;
