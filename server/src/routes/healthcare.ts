import { Router, Request, Response, NextFunction } from 'express';
import {
  HealthcareFacility,
  GovernmentHealthcareProgram,
  MedicalCampaign,
  WellnessArticle,
} from '../models';
import { AppError } from '../utils/errors';

const router = Router();

router.get('/resources', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, state, district, city, type, specialty } = req.query as Record<string, string | undefined>;
    const filter: Record<string, unknown> = {};

    if (state && state !== 'All') filter.state = new RegExp(`^${state}$`, 'i');
    if (district) filter.district = new RegExp(district, 'i');
    if (city) filter.city = new RegExp(city, 'i');
    if (type && type !== 'All') filter.resourceType = type;
    if (specialty && specialty !== 'All') filter.specialties = new RegExp(specialty, 'i');
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ name: rx }, { description: rx }, { city: rx }, { services: rx }];
    }

    const [resources, states] = await Promise.all([
      HealthcareFacility.find(filter).sort({ verificationStatus: -1, createdAt: -1 }).lean(),
      HealthcareFacility.distinct('state'),
    ]);

    res.json({
      success: true,
      data: {
        resources,
        total: resources.length,
        states: states.sort(),
        hasSampleData: resources.some((i) => i.isSampleData),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/resources/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const resource = await HealthcareFacility.findById(req.params.id).lean().catch(() => null);
    if (!resource) return next(AppError.notFound('Healthcare resource not found.'));
    res.json({ success: true, data: { resource } });
  } catch (err) {
    return next(err);
  }
});

router.get('/programs', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const programs = await GovernmentHealthcareProgram.find().sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      data: {
        programs,
        total: programs.length,
        hasSampleData: programs.some((p) => p.isSampleData),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/campaigns', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, state, city, eventType, specialty, date } = req.query as Record<string, string | undefined>;
    const filter: Record<string, unknown> = {};

    if (state && state !== 'All') filter.state = new RegExp(`^${state}$`, 'i');
    if (city) filter.city = new RegExp(city, 'i');
    if (eventType && eventType !== 'All') filter.eventType = eventType;
    if (specialty && specialty !== 'All') filter.specialty = new RegExp(specialty, 'i');
    if (date) filter.date = date;
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ name: rx }, { organizer: rx }, { city: rx }, { services: rx }];
    }

    const campaigns = await MedicalCampaign.find(filter).sort({ date: 1 }).lean();
    res.json({
      success: true,
      data: {
        campaigns,
        total: campaigns.length,
        hasSampleData: campaigns.some((c) => c.isSampleData),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/campaigns/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await MedicalCampaign.findById(req.params.id).lean().catch(() => null);
    if (!campaign) return next(AppError.notFound('Medical campaign not found.'));
    res.json({ success: true, data: { campaign } });
  } catch (err) {
    return next(err);
  }
});

router.get('/wellness-articles', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, category } = req.query as Record<string, string | undefined>;
    const filter: Record<string, unknown> = {};
    if (category && category !== 'All') filter.category = category;
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ title: rx }, { summary: rx }, { tags: rx }];
    }
    const articles = await WellnessArticle.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: { articles, total: articles.length } });
  } catch (err) {
    return next(err);
  }
});

export default router;
