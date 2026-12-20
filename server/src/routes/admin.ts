import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  User,
  HealthcareFacility,
  MedicalCampaign,
  WellnessArticle,
  Feedback,
  AIUsageLog,
  AdminActivityLog,
} from '../models';
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../utils/errors';
import { env } from '../config/env';
import { getDatabaseMode } from '../config/db';

const router = Router();
router.use(requireAuth, requireRole('admin'));

async function logAdminAction(adminId: string, action: string, entityType: string, entityId: string, details: string) {
  await AdminActivityLog.create({ adminId, action, entityType, entityId, details }).catch(() => {});
}

router.get('/dashboard', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [
      registeredUsers,
      activeUsers,
      aiRequests,
      failedAiRequests,
      healthcareResources,
      medicalCampaigns,
      wellnessArticles,
      feedbackCount,
      breakdownAgg,
      recentAuditLogs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({
        $or: [{ lastLoginAt: { $gte: sevenDaysAgo } }, { createdAt: { $gte: sevenDaysAgo } }],
      }),
      AIUsageLog.countDocuments(),
      AIUsageLog.countDocuments({ success: false }),
      HealthcareFacility.countDocuments(),
      MedicalCampaign.countDocuments(),
      WellnessArticle.countDocuments(),
      Feedback.countDocuments(),
      AIUsageLog.aggregate([{ $group: { _id: '$feature', count: { $sum: 1 } } }]),
      AdminActivityLog.find().sort({ createdAt: -1 }).limit(15).lean(),
    ]);

    const breakdown: Record<string, number> = {};
    for (const row of breakdownAgg) {
      breakdown[String(row._id)] = Number(row.count);
    }

    res.json({
      success: true,
      data: {
        metrics: {
          registeredUsers,
          activeUsers,
          aiRequests,
          failedAiRequests,
          healthcareResources,
          medicalCampaigns,
          wellnessArticles,
          feedbackCount,
        },
        featureUsage: [
          { name: 'Symptom', count: breakdown.symptom || 0 },
          { name: 'Medicine', count: breakdown.medicine || 0 },
          { name: 'Diet', count: breakdown.diet || 0 },
          { name: 'Chat', count: breakdown.chat || 0 },
          { name: 'Wellness', count: breakdown.wellness || 0 },
        ],
        systemStatus: {
          databaseMode: getDatabaseMode(),
          geminiConfigured: env.hasGeminiKey,
          geminiModel: env.GEMINI_MODEL,
          smtpConfigured: env.hasSmtpConfig,
          cloudinaryConfigured: env.hasCloudinaryConfig,
          allowDemoFallback: env.allowDemoFallback,
          nodeEnv: env.NODE_ENV,
        },
        recentAuditLogs,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/users', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const docs = await User.find().sort({ createdAt: -1 }).limit(200).lean();
    const users = docs.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      preferredLanguage: u.preferredLanguage,
      isEmailVerified: u.isEmailVerified,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt || null,
    }));
    res.json({ success: true, data: { users, total: users.length } });
  } catch (err) {
    return next(err);
  }
});

const resourceSchema = z.object({
  name: z.string().min(3).max(160),
  resourceType: z.enum([
    'Government Hospital',
    'Primary Health Center',
    'Community Health Center',
    'Public Health Program',
    'Diagnostic Center',
  ]),
  description: z.string().min(10).max(800),
  state: z.string().min(2).max(80),
  district: z.string().min(2).max(80),
  city: z.string().min(2).max(80),
  address: z.string().min(4).max(300),
  services: z.array(z.string()).default([]),
  specialties: z.array(z.string()).default([]),
  eligibility: z.string().min(3).max(300),
  contactPhone: z.string().optional().default(''),
  officialWebsite: z.string().optional().default(''),
  source: z.string().min(2).max(200),
  verificationStatus: z.enum(['verified', 'sample-demo', 'pending-review']).default('pending-review'),
});

router.post('/resources', validateBody(resourceSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resource = await HealthcareFacility.create({
      ...req.body,
      isSampleData: req.body.verificationStatus === 'sample-demo',
      verifiedAt: req.body.verificationStatus === 'verified' ? new Date() : undefined,
    });
    await logAdminAction(req.user!.userId, 'CREATE', 'HealthcareFacility', String(resource._id), resource.name);
    res.status(201).json({ success: true, data: { resource } });
  } catch (err) {
    return next(err);
  }
});

router.put('/resources/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const update: Record<string, unknown> = { ...req.body };
    if (req.body.verificationStatus === 'verified') {
      update.isSampleData = false;
      update.verifiedAt = new Date();
    } else if (req.body.verificationStatus === 'sample-demo') {
      update.isSampleData = true;
    }
    const resource = await HealthcareFacility.findByIdAndUpdate(req.params.id, { $set: update }, { new: true }).lean().catch(() => null);
    if (!resource) return next(AppError.notFound('Resource not found.'));
    await logAdminAction(req.user!.userId, 'UPDATE', 'HealthcareFacility', String(resource._id), resource.name);
    res.json({ success: true, data: { resource } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/resources/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const removed = await HealthcareFacility.findByIdAndDelete(req.params.id).lean().catch(() => null);
    if (!removed) return next(AppError.notFound('Resource not found.'));
    await logAdminAction(req.user!.userId, 'DELETE', 'HealthcareFacility', String(removed._id), removed.name);
    res.json({ success: true, data: { message: 'Resource deleted.' } });
  } catch (err) {
    return next(err);
  }
});

const campaignSchema = z.object({
  name: z.string().min(3).max(160),
  organizer: z.string().min(2).max(140),
  eventType: z.enum([
    'Free Medical Camp',
    'Health Screening',
    'Awareness Program',
    'Vaccination Drive',
    'Community Health Initiative',
  ]),
  specialty: z.string().min(2).max(100),
  date: z.string().min(6).max(30),
  time: z.string().min(3).max(60),
  venue: z.string().min(3).max(200),
  city: z.string().min(2).max(80),
  district: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  services: z.array(z.string()).default([]),
  eligibility: z.string().min(2).max(200),
  registrationInfo: z.string().min(2).max(300),
  contactDetails: z.string().optional().default(''),
  source: z.string().min(2).max(200),
  verificationStatus: z.enum(['verified', 'sample-demo', 'pending-review']).default('pending-review'),
});

router.post('/campaigns', validateBody(campaignSchema), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await MedicalCampaign.create({
      ...req.body,
      isSampleData: req.body.verificationStatus === 'sample-demo',
    });
    await logAdminAction(req.user!.userId, 'CREATE', 'MedicalCampaign', String(campaign._id), campaign.name);
    res.status(201).json({ success: true, data: { campaign } });
  } catch (err) {
    return next(err);
  }
});

router.put('/campaigns/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await MedicalCampaign.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true }).lean().catch(() => null);
    if (!campaign) return next(AppError.notFound('Campaign not found.'));
    await logAdminAction(req.user!.userId, 'UPDATE', 'MedicalCampaign', String(campaign._id), campaign.name);
    res.json({ success: true, data: { campaign } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/campaigns/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const removed = await MedicalCampaign.findByIdAndDelete(req.params.id).lean().catch(() => null);
    if (!removed) return next(AppError.notFound('Campaign not found.'));
    await logAdminAction(req.user!.userId, 'DELETE', 'MedicalCampaign', String(removed._id), removed.name);
    res.json({ success: true, data: { message: 'Campaign deleted.' } });
  } catch (err) {
    return next(err);
  }
});

router.get('/audit-logs', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const logs = await AdminActivityLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, data: { logs } });
  } catch (err) {
    return next(err);
  }
});

export default router;
