import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import { bootstrapMongoData } from '../services/bootstrapData';
import { HealthcareFacility, AIInteraction, SavedResource, DietPlan, Conversation } from '../models';

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/saathi_ai_hub_test';
const app = createApp();

let mongoAvailable = false;

beforeAll(async () => {
  try {
    await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 2500 });
    await mongoose.connection.dropDatabase();
    await bootstrapMongoData();
    mongoAvailable = true;
  } catch (err) {
    console.warn(
      `[Integration Test Notice] Local MongoDB not reachable at ${TEST_URI}: ${
        err instanceof Error ? err.message : 'unknown'
      }. Skipping DB-bound tests.`
    );
    mongoAvailable = false;
  }
});

afterAll(async () => {
  if (mongoAvailable && mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

describe('Saathi AI Hub — Real MongoDB Integration Suite', () => {
  let userToken = '';
  let refreshToken = '';
  let adminToken = '';
  let createdResourceId = '';
  let savedItemId = '';
  let savedDietId = '';
  let conversationId = '';

  it('GET /api/health reports live status and config flags', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.version).toBe('2.0.0');
    expect(typeof res.body.data.geminiConfigured).toBe('boolean');
    expect(typeof res.body.data.smtpConfigured).toBe('boolean');
    expect(typeof res.body.data.cloudinaryConfigured).toBe('boolean');
  });

  it('POST /api/auth/register persists user and profile in MongoDB', async () => {
    if (!mongoAvailable) return;
    const res = await request(app).post('/api/auth/register').send({
      name: 'Mongo Test User',
      email: 'mongouser@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      preferredLanguage: 'en',
      consentAccepted: true,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();
    userToken = res.body.data.accessToken;
    refreshToken = res.body.data.refreshToken;
  });

  it('POST /api/auth/refresh rotates refresh token in MongoDB', async () => {
    if (!mongoAvailable) return;
    const res = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).not.toBe(refreshToken);
    userToken = res.body.data.accessToken;
    refreshToken = res.body.data.refreshToken;
  });

  it('GET/PUT /api/users/profile persists updates to MongoDB', async () => {
    if (!mongoAvailable) return;
    const put = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ city: 'Hyderabad', state: 'Telangana', dietaryPreference: 'vegan' });
    expect(put.status).toBe(200);
    expect(put.body.data.profile.city).toBe('Hyderabad');

    const get = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${userToken}`);
    expect(get.status).toBe(200);
    expect(get.body.data.profile.dietaryPreference).toBe('vegan');
  });

  it('POST /api/ai/symptom-assessment flags emergency & persists to AIInteraction', async () => {
    if (!mongoAvailable) return;
    const res = await request(app)
      .post('/api/ai/symptom-assessment')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        symptoms: ['Chest pain', 'Shortness of breath'],
        duration: 'Less than 24 hours',
        severity: 'severe',
        language: 'en',
      });
    expect(res.status).toBe(200);
    expect(res.body.data.result.isEmergency).toBe(true);
    const count = await AIInteraction.countDocuments({ type: 'symptom' });
    expect(count).toBeGreaterThanOrEqual(1);
  });

  it('POST /api/ai/chat persists conversation and messages in MongoDB', async () => {
    if (!mongoAvailable) return;
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ message: 'What is a healthy evening snack?', language: 'en' });
    expect(res.status).toBe(200);
    expect(res.body.data.conversationId).toBeTruthy();
    conversationId = res.body.data.conversationId;
    const convCount = await Conversation.countDocuments({ _id: conversationId });
    expect(convCount).toBe(1);
  });

  it('POST/GET/DELETE /api/saved-resources persists bookmarks in MongoDB', async () => {
    if (!mongoAvailable) return;
    const create = await request(app)
      .post('/api/saved-resources')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        resourceType: 'facility',
        resourceId: 'test-fac-1',
        title: 'Test General Hospital',
        subtitle: 'Hyderabad, Telangana',
      });
    expect(create.status).toBe(201);
    savedItemId = create.body.data.item._id;

    const list = await request(app)
      .get('/api/saved-resources')
      .set('Authorization', `Bearer ${userToken}`);
    expect(list.body.data.total).toBe(1);

    const del = await request(app)
      .delete(`/api/saved-resources/${savedItemId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(del.status).toBe(200);
    expect(await SavedResource.countDocuments({ _id: savedItemId })).toBe(0);
  });

  it('POST/GET/DELETE /api/diet-plans persists diet plans in MongoDB', async () => {
    if (!mongoAvailable) return;
    const create = await request(app)
      .post('/api/diet-plans')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Balanced South Indian Plan',
        preferences: { diet: 'vegetarian' },
        plan: { meals: {} },
      });
    expect(create.status).toBe(201);
    savedDietId = create.body.data.plan._id;
    expect(await DietPlan.countDocuments({ _id: savedDietId })).toBe(1);
  });

  it('blocks normal users from admin routes and allows admin CRUD on HealthcareFacility', async () => {
    if (!mongoAvailable) return;
    const denied = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(denied.status).toBe(403);

    const login = await request(app).post('/api/auth/login').send({
      email: 'admin@saathiaihub.demo',
      password: process.env.DEMO_ADMIN_PASSWORD || 'SaathiAdmin!2026',
    });
    expect(login.status).toBe(200);
    adminToken = login.body.data.accessToken;

    const createRes = await request(app)
      .post('/api/admin/resources')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Verified District Hospital Test',
        resourceType: 'Government Hospital',
        description: 'Official public hospital added via integration test.',
        state: 'Telangana',
        district: 'Hyderabad',
        city: 'Hyderabad',
        address: 'Test Road, Hyderabad',
        services: ['General OPD'],
        specialties: ['General Medicine'],
        eligibility: 'Open to all citizens',
        source: 'Telangana Health Portal',
        verificationStatus: 'verified',
      });
    expect(createRes.status).toBe(201);
    createdResourceId = createRes.body.data.resource._id;
    expect(createRes.body.data.resource.isSampleData).toBe(false);
    expect(await HealthcareFacility.countDocuments({ _id: createdResourceId })).toBe(1);

    const delRes = await request(app)
      .delete(`/api/admin/resources/${createdResourceId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });

  it('DELETE /api/users/account cascades deletion across collections', async () => {
    if (!mongoAvailable) return;
    const res = await request(app)
      .delete('/api/users/account')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(await DietPlan.countDocuments({ _id: savedDietId })).toBe(0);
    expect(await Conversation.countDocuments({ _id: conversationId })).toBe(0);
  });
});
