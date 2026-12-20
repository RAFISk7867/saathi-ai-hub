import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import {
  SAMPLE_CAMPAIGNS,
  SAMPLE_FACILITIES,
  SAMPLE_PROGRAMS,
  SAMPLE_WELLNESS_ARTICLES,
  CampaignSeed,
  FacilitySeed,
  ProgramSeed,
  WellnessArticleSeed,
} from '../data/seedData';
import { env } from '../config/env';

export interface StoredUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  preferredLanguage: 'en' | 'te' | 'hi';
  ageGroup: string;
  isEmailVerified: boolean;
  consentAccepted: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface StoredProfile {
  userId: string;
  phone: string;
  state: string;
  district: string;
  city: string;
  dietaryPreference: string;
  allergies: string[];
  healthPreferences: string[];
  notificationsEnabled: boolean;
  emailUpdatesEnabled: boolean;
}

export interface StoredRefreshToken {
  userId: string;
  tokenHash: string;
  expiresAt: number;
  revokedAt?: number | null;
}

export interface StoredInteraction {
  _id: string;
  userId: string;
  type: 'symptom' | 'medicine' | 'diet' | 'chat' | 'wellness';
  title: string;
  summary: string;
  language: string;
  payload: unknown;
  source: 'gemini' | 'fallback';
  isDemoMode: boolean;
  createdAt: string;
}

export interface StoredSavedResource {
  _id: string;
  userId: string;
  resourceType: 'facility' | 'program' | 'campaign' | 'article' | 'symptom' | 'medicine' | 'chat';
  resourceId: string;
  title: string;
  subtitle: string;
  metadata?: unknown;
  createdAt: string;
}

export interface StoredDietPlan {
  _id: string;
  userId: string;
  title: string;
  preferences: unknown;
  plan: unknown;
  language: string;
  source: 'gemini' | 'fallback';
  isDemoMode: boolean;
  createdAt: string;
}

export interface StoredConversation {
  _id: string;
  userId: string;
  title: string;
  language: 'en' | 'te' | 'hi';
  messages: Array<{
    _id: string;
    role: 'user' | 'assistant';
    content: string;
    language: 'en' | 'te' | 'hi';
    createdAt: string;
    isEmergency?: boolean;
    source?: 'gemini' | 'fallback';
    isDemoMode?: boolean;
  }>;
  lastMessageAt: string;
  createdAt: string;
}

export interface StoredNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  createdAt: string;
}

export interface StoredFeedback {
  _id: string;
  userId: string | null;
  category: 'general' | 'ai-accuracy' | 'feature' | 'bug';
  rating: number;
  message: string;
  feature: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface StoredAIUsageLog {
  _id: string;
  userId: string | null;
  feature: 'chat' | 'symptom' | 'medicine' | 'diet' | 'wellness';
  language: string;
  source: 'gemini' | 'fallback';
  success: boolean;
  latencyMs: number;
  errorCode: string;
  createdAt: string;
}

export interface StoredAdminLog {
  _id: string;
  adminId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

const makeId = (prefix: string) => `${prefix}-${crypto.randomBytes(6).toString('hex')}`;

class InMemoryDataStore {
  users: StoredUser[] = [];
  profiles: Map<string, StoredProfile> = new Map();
  refreshTokens: StoredRefreshToken[] = [];
  resetTokens: Map<string, { userId: string; expiresAt: number }> = new Map();
  verifyTokens: Map<string, { userId: string; expiresAt: number }> = new Map();
  facilities: FacilitySeed[] = [...SAMPLE_FACILITIES];
  programs: ProgramSeed[] = [...SAMPLE_PROGRAMS];
  campaigns: CampaignSeed[] = [...SAMPLE_CAMPAIGNS];
  articles: WellnessArticleSeed[] = [...SAMPLE_WELLNESS_ARTICLES];
  interactions: StoredInteraction[] = [];
  savedResources: StoredSavedResource[] = [];
  dietPlans: StoredDietPlan[] = [];
  conversations: StoredConversation[] = [];
  notifications: StoredNotification[] = [];
  feedback: StoredFeedback[] = [];
  usageLogs: StoredAIUsageLog[] = [];
  adminLogs: StoredAdminLog[] = [];
  initialized = false;

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    // Seed a single clearly-labeled demo admin account for local/demo exploration
    const adminHash = await bcrypt.hash(env.DEMO_ADMIN_PASSWORD, 10);
    const adminUser: StoredUser = {
      _id: 'usr-demo-admin',
      name: 'Saathi Admin',
      email: env.DEMO_ADMIN_EMAIL.toLowerCase(),
      passwordHash: adminHash,
      role: 'admin',
      preferredLanguage: 'en',
      ageGroup: '26-35',
      isEmailVerified: true,
      consentAccepted: true,
      createdAt: new Date().toISOString(),
    };
    this.users.push(adminUser);
    this.profiles.set(adminUser._id, {
      userId: adminUser._id,
      phone: '',
      state: 'Telangana',
      district: 'Hyderabad',
      city: 'Hyderabad',
      dietaryPreference: 'vegetarian',
      allergies: [],
      healthPreferences: ['preventive-wellness'],
      notificationsEnabled: true,
      emailUpdatesEnabled: false,
    });
  }

  newId(prefix: string) {
    return makeId(prefix);
  }
}

export const memoryStore = new InMemoryDataStore();
