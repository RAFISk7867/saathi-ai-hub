import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User, UserProfile, RefreshToken, Notification } from '../models';
import { validateBody } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimiter';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { AppError } from '../utils/errors';
import {
  generateRandomToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens';
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/emailService';
import { env } from '../config/env';

const router = Router();

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name is required').max(100),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().optional(),
    preferredLanguage: z.enum(['en', 'te', 'hi']).default('en'),
    ageGroup: z.string().max(30).optional().default(''),
    consentAccepted: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the Privacy Policy and Terms to continue.' }),
    }),
  })
  .refine((d) => !d.confirmPassword || d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const forgotSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({ token: z.string().min(10), password: z.string().min(8) });
const verifySchema = z.object({ token: z.string().min(10) });

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const cookieBase = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: env.isProduction,
  };
  res.cookie('saathi_access_token', accessToken, { ...cookieBase, maxAge: 15 * 60 * 1000 });
  res.cookie('saathi_refresh_token', refreshToken, { ...cookieBase, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

function sanitizeUser(u: {
  _id: unknown;
  name: string;
  email: string;
  role: 'user' | 'admin';
  preferredLanguage: 'en' | 'te' | 'hi';
  ageGroup?: string;
  isEmailVerified: boolean;
  createdAt?: Date | string;
}) {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    preferredLanguage: u.preferredLanguage,
    ageGroup: u.ageGroup || '',
    isEmailVerified: u.isEmailVerified,
    createdAt: u.createdAt,
  };
}

router.post('/register', authLimiter, validateBody(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, preferredLanguage, ageGroup } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return next(AppError.conflict('An account with this email already exists.'));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verifyToken = generateRandomToken();
    const verifyTokenHash = hashToken(verifyToken);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'user',
      preferredLanguage,
      ageGroup: ageGroup || '',
      isEmailVerified: false,
      emailVerificationTokenHash: verifyTokenHash,
      emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      consentAccepted: true,
      consentAcceptedAt: new Date(),
    });

    await UserProfile.create({
      userId: newUser._id,
      phone: '',
      state: '',
      district: '',
      city: '',
      dietaryPreference: 'vegetarian',
      allergies: [],
      healthPreferences: [],
      notificationsEnabled: true,
      emailUpdatesEnabled: false,
    });

    await Notification.create({
      userId: newUser._id,
      title: 'Welcome to Saathi AI Hub',
      message: 'Your persistent healthcare companion account is ready. Explore Symptom Finder, Medicine Identifier, or Saathi AI Assistant.',
      type: 'success',
      read: false,
    });

    // Attempt SMTP verification email (non-blocking failure in dev)
    let emailStatus: { sent: boolean; provider: string } = { sent: false, provider: 'unconfigured' };
    try {
      emailStatus = await sendVerificationEmail(normalizedEmail, newUser.name, verifyToken);
    } catch (err) {
      if (env.isProduction) return next(err);
    }

    const payload = { userId: String(newUser._id), email: normalizedEmail, role: 'user' as const, name: newUser.name };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await RefreshToken.create({
      userId: newUser._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent: req.headers['user-agent'] || '',
    });

    setAuthCookies(res, accessToken, refreshToken);
    return res.status(201).json({
      success: true,
      data: {
        user: sanitizeUser(newUser),
        accessToken,
        refreshToken,
        emailVerification: emailStatus,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, validateBody(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user) {
      return next(AppError.unauthorized('Invalid email or password.'));
    }

    const valid = await bcrypt.compare(req.body.password, user.passwordHash);
    if (!valid) {
      return next(AppError.unauthorized('Invalid email or password.'));
    }

    user.lastLoginAt = new Date();
    await user.save();

    const payload = { userId: String(user._id), email: user.email, role: user.role, name: user.name };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await RefreshToken.create({
      userId: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent: req.headers['user-agent'] || '',
    });

    setAuthCookies(res, accessToken, refreshToken);
    return res.json({
      success: true,
      data: { user: sanitizeUser(user), accessToken, refreshToken },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/refresh', authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const incoming = (req.cookies?.saathi_refresh_token || req.body?.refreshToken) as string | undefined;
    if (!incoming) {
      return next(AppError.unauthorized('Refresh token missing.'));
    }

    const decoded = verifyRefreshToken(incoming);
    const tokenHash = hashToken(incoming);
    const stored = await RefreshToken.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });
    if (!stored) {
      return next(AppError.unauthorized('Refresh token is invalid or expired.'));
    }

    const user = await User.findById(decoded.userId);
    if (!user) return next(AppError.unauthorized('Account not found.'));

    const payload = { userId: String(user._id), email: user.email, role: user.role, name: user.name };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);
    const newHash = hashToken(newRefreshToken);

    stored.revokedAt = new Date();
    stored.replacedByTokenHash = newHash;
    await stored.save();

    await RefreshToken.create({
      userId: user._id,
      tokenHash: newHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent: req.headers['user-agent'] || '',
    });

    setAuthCookies(res, newAccessToken, newRefreshToken);
    return res.json({
      success: true,
      data: { accessToken: newAccessToken, refreshToken: newRefreshToken, user: sanitizeUser(user) },
    });
  } catch {
    return next(AppError.unauthorized('Could not refresh session. Please sign in again.'));
  }
});

router.post('/logout', async (req: Request, res: Response) => {
  const incoming = (req.cookies?.saathi_refresh_token || req.body?.refreshToken) as string | undefined;
  if (incoming) {
    await RefreshToken.updateOne({ tokenHash: hashToken(incoming) }, { $set: { revokedAt: new Date() } });
  }
  res.clearCookie('saathi_access_token');
  res.clearCookie('saathi_refresh_token');
  res.json({ success: true, data: { message: 'Signed out successfully.' } });
});

router.post('/verify-email', validateBody(verifySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hash = hashToken(req.body.token);
    const user = await User.findOne({
      emailVerificationTokenHash: hash,
      emailVerificationExpiresAt: { $gt: new Date() },
    }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');

    if (!user) {
      return next(AppError.badRequest('Verification link is invalid or has expired.'));
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpiresAt = undefined;
    await user.save();

    return res.json({ success: true, data: { message: 'Email verified successfully.' } });
  } catch (err) {
    return next(err);
  }
});

router.post('/forgot-password', authLimiter, validateBody(forgotSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
    if (user) {
      const token = generateRandomToken();
      user.passwordResetTokenHash = hashToken(token);
      user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      await sendPasswordResetEmail(user.email, user.name, token);
    }
    return res.json({
      success: true,
      data: {
        message: 'If an account exists for that email, password reset instructions have been sent.',
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset-password', authLimiter, validateBody(resetSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hash = hashToken(req.body.token);
    const user = await User.findOne({
      passwordResetTokenHash: hash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt');

    if (!user) {
      return next(AppError.badRequest('Reset link is invalid or has expired.'));
    }

    user.passwordHash = await bcrypt.hash(req.body.password, 10);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();

    // Revoke existing refresh tokens after password reset
    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });

    return res.json({ success: true, data: { message: 'Password updated successfully.' } });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) return next(AppError.unauthorized('Account not found.'));
    return res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    return next(err);
  }
});

export default router;
