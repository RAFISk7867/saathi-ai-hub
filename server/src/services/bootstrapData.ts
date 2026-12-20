import bcrypt from 'bcryptjs';
import {
  User,
  UserProfile,
  HealthcareFacility,
  GovernmentHealthcareProgram,
  MedicalCampaign,
  WellnessArticle,
} from '../models';
import {
  SAMPLE_FACILITIES,
  SAMPLE_PROGRAMS,
  SAMPLE_CAMPAIGNS,
  SAMPLE_WELLNESS_ARTICLES,
} from '../data/seedData';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Ensures initial admin account exists and seeds clearly-labeled baseline directory records
 * ONLY when collections are empty. Never overwrites admin-managed live data.
 */
export async function bootstrapMongoData(): Promise<void> {
  const adminEmail = env.DEMO_ADMIN_EMAIL.toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail }).lean();

  if (!existingAdmin && !env.isProduction) {
    const passwordHash = await bcrypt.hash(env.DEMO_ADMIN_PASSWORD, 10);
    const admin = await User.create({
      name: 'Saathi Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin',
      preferredLanguage: 'en',
      ageGroup: '26-35',
      isEmailVerified: true,
      consentAccepted: true,
    });
    await UserProfile.create({ userId: admin._id, state: 'Telangana', city: 'Hyderabad' });
    logger.info('Seeded development admin account in MongoDB.', { email: adminEmail });
  }

  const [facCount, progCount, campCount, artCount] = await Promise.all([
    HealthcareFacility.countDocuments(),
    GovernmentHealthcareProgram.countDocuments(),
    MedicalCampaign.countDocuments(),
    WellnessArticle.countDocuments(),
  ]);

  if (facCount === 0) {
    await HealthcareFacility.insertMany(
      SAMPLE_FACILITIES.map(({ _id, verifiedAt, ...rest }) => ({
        ...rest,
        verifiedAt: verifiedAt ? new Date(verifiedAt) : undefined,
      }))
    );
    logger.info('Seeded baseline HealthcareFacility entries (marked isSampleData: true).');
  }
  if (progCount === 0) {
    await GovernmentHealthcareProgram.insertMany(SAMPLE_PROGRAMS.map(({ _id, ...rest }) => rest));
  }
  if (campCount === 0) {
    await MedicalCampaign.insertMany(SAMPLE_CAMPAIGNS.map(({ _id, ...rest }) => rest));
  }
  if (artCount === 0) {
    await WellnessArticle.insertMany(SAMPLE_WELLNESS_ARTICLES.map(({ _id, ...rest }) => rest));
  }
}
