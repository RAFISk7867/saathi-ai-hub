import mongoose, { Schema } from 'mongoose';

// 1. User
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    preferredLanguage: { type: String, enum: ['en', 'te', 'hi'], default: 'en' },
    ageGroup: { type: String, default: '' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    consentAccepted: { type: Boolean, required: true, default: true },
    consentAcceptedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// 2. UserProfile
const userProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    phone: { type: String, default: '' },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    city: { type: String, default: '' },
    dietaryPreference: { type: String, default: 'vegetarian' },
    allergies: [{ type: String }],
    healthPreferences: [{ type: String }],
    notificationsEnabled: { type: Boolean, default: true },
    emailUpdatesEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 3. RefreshToken
const refreshTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    revokedAt: { type: Date, default: null },
    replacedByTokenHash: { type: String, default: null },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true }
);

// 4. Conversation
const conversationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 140 },
    language: { type: String, enum: ['en', 'te', 'hi'], default: 'en' },
    lastMessageAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

// 5. Message
const messageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    language: { type: String, enum: ['en', 'te', 'hi'], default: 'en' },
    metadata: {
      isEmergency: { type: Boolean, default: false },
      source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
      isDemoMode: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// 6. AIInteraction (unified history)
const aiInteractionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['symptom', 'medicine', 'diet', 'chat', 'wellness'],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    language: { type: String, default: 'en' },
    payload: { type: Schema.Types.Mixed },
    source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
    isDemoMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 7. SymptomAssessment
const symptomAssessmentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    symptoms: [{ type: String, required: true }],
    duration: { type: String, required: true },
    severity: { type: String, enum: ['mild', 'moderate', 'severe'], required: true },
    description: { type: String, default: '' },
    followUpAnswers: { type: Schema.Types.Mixed },
    language: { type: String, default: 'en' },
    result: { type: Schema.Types.Mixed, required: true },
    source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
    isDemoMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 8. MedicineIdentification
const medicineIdentificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    inputMode: { type: String, enum: ['image', 'text'], required: true },
    queryName: { type: String, default: '' },
    imageMimeType: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    imageProvider: { type: String, enum: ['cloudinary', 'local-ephemeral', 'none'], default: 'none' },
    language: { type: String, default: 'en' },
    result: { type: Schema.Types.Mixed, required: true },
    source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
    isDemoMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 9. HealthcareFacility
const healthcareFacilitySchema = new Schema(
  {
    name: { type: String, required: true, index: true },
    resourceType: {
      type: String,
      enum: [
        'Government Hospital',
        'Primary Health Center',
        'Community Health Center',
        'Public Health Program',
        'Diagnostic Center',
      ],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    state: { type: String, required: true, index: true },
    district: { type: String, required: true, index: true },
    city: { type: String, required: true, index: true },
    address: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    services: [{ type: String }],
    specialties: [{ type: String }],
    eligibility: { type: String, required: true },
    contactPhone: { type: String, default: '' },
    officialWebsite: { type: String, default: '' },
    source: { type: String, required: true },
    verificationStatus: {
      type: String,
      enum: ['verified', 'sample-demo', 'pending-review'],
      default: 'sample-demo',
    },
    isSampleData: { type: Boolean, default: true },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

// 10. GovernmentHealthcareProgram
const governmentHealthcareProgramSchema = new Schema(
  {
    name: { type: String, required: true, index: true },
    shortName: { type: String, default: '' },
    category: { type: String, required: true, index: true },
    description: { type: String, required: true },
    coverage: { type: String, required: true },
    eligibility: { type: String, required: true },
    state: { type: String, default: 'All India' },
    officialWebsite: { type: String, default: '' },
    source: { type: String, required: true },
    isSampleData: { type: Boolean, default: true },
    verificationStatus: {
      type: String,
      enum: ['verified', 'sample-demo', 'pending-review'],
      default: 'sample-demo',
    },
  },
  { timestamps: true }
);

// 11. MedicalCampaign
const medicalCampaignSchema = new Schema(
  {
    name: { type: String, required: true, index: true },
    organizer: { type: String, required: true },
    eventType: {
      type: String,
      enum: [
        'Free Medical Camp',
        'Health Screening',
        'Awareness Program',
        'Vaccination Drive',
        'Community Health Initiative',
      ],
      required: true,
      index: true,
    },
    specialty: { type: String, required: true, index: true },
    date: { type: String, required: true, index: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    city: { type: String, required: true, index: true },
    district: { type: String, required: true },
    state: { type: String, required: true, index: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    services: [{ type: String }],
    eligibility: { type: String, required: true },
    registrationInfo: { type: String, required: true },
    contactDetails: { type: String, default: '' },
    source: { type: String, required: true },
    verificationStatus: {
      type: String,
      enum: ['verified', 'sample-demo', 'pending-review'],
      default: 'sample-demo',
    },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 12. DietPlan
const dietPlanSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    preferences: { type: Schema.Types.Mixed, required: true },
    plan: { type: Schema.Types.Mixed, required: true },
    language: { type: String, default: 'en' },
    source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
    isDemoMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 13. WellnessArticle
const wellnessArticleSchema = new Schema(
  {
    title: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['Lifestyle', 'Nutrition', 'Herbs & Spices', 'Daily Routine', 'Mindfulness'],
      required: true,
      index: true,
    },
    summary: { type: String, required: true },
    content: { type: String, required: true },
    traditionalClaim: { type: String, required: true },
    evidenceNote: { type: String, required: true },
    precautions: { type: String, required: true },
    source: { type: String, required: true },
    tags: [{ type: String }],
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 14. SavedResource
const savedResourceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resourceType: {
      type: String,
      enum: ['facility', 'program', 'campaign', 'article', 'symptom', 'medicine', 'chat'],
      required: true,
    },
    resourceId: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// 15. Notification
const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'success', 'warning'], default: 'info' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 16. Feedback
const feedbackSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    category: { type: String, enum: ['general', 'ai-accuracy', 'feature', 'bug'], default: 'general' },
    rating: { type: Number, min: 1, max: 5, required: true },
    message: { type: String, required: true, maxlength: 1500 },
    feature: { type: String, default: '' },
    status: { type: String, enum: ['new', 'reviewed', 'resolved'], default: 'new' },
  },
  { timestamps: true }
);

// 17. AdminActivityLog
const adminActivityLogSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, default: '' },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

// 18. AIUsageLog
const aiUsageLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    feature: {
      type: String,
      enum: ['chat', 'symptom', 'medicine', 'diet', 'wellness'],
      required: true,
      index: true,
    },
    language: { type: String, default: 'en' },
    source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
    success: { type: Boolean, default: true, index: true },
    latencyMs: { type: Number, default: 0 },
    errorCode: { type: String, default: '' },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
export const UserProfile = mongoose.model('UserProfile', userProfileSchema);
export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
export const Conversation = mongoose.model('Conversation', conversationSchema);
export const Message = mongoose.model('Message', messageSchema);
export const AIInteraction = mongoose.model('AIInteraction', aiInteractionSchema);
export const SymptomAssessment = mongoose.model('SymptomAssessment', symptomAssessmentSchema);
export const MedicineIdentification = mongoose.model('MedicineIdentification', medicineIdentificationSchema);
export const HealthcareFacility = mongoose.model('HealthcareFacility', healthcareFacilitySchema);
export const GovernmentHealthcareProgram = mongoose.model('GovernmentHealthcareProgram', governmentHealthcareProgramSchema);
export const MedicalCampaign = mongoose.model('MedicalCampaign', medicalCampaignSchema);
export const DietPlan = mongoose.model('DietPlan', dietPlanSchema);
export const WellnessArticle = mongoose.model('WellnessArticle', wellnessArticleSchema);
export const SavedResource = mongoose.model('SavedResource', savedResourceSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
export const Feedback = mongoose.model('Feedback', feedbackSchema);
export const AdminActivityLog = mongoose.model('AdminActivityLog', adminActivityLogSchema);
export const AIUsageLog = mongoose.model('AIUsageLog', aiUsageLogSchema);
