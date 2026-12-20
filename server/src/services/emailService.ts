import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface EmailSendResult {
  sent: boolean;
  provider: 'smtp' | 'dev-log-only';
  messageId?: string;
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.hasSmtpConfig) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendEmail(to: string, subject: string, html: string, text: string): Promise<EmailSendResult> {
  const client = getTransporter();
  if (!client) {
    if (env.isProduction) {
      throw new Error('SMTP email service is not configured in production (set SMTP_HOST, SMTP_USER, SMTP_PASS).');
    }
    logger.warn('SMTP not configured (development mode). Email not dispatched externally.', {
      to,
      subject,
    });
    return { sent: false, provider: 'dev-log-only' };
  }

  const info = await client.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });

  logger.info('Email sent via SMTP', { to, subject, messageId: info.messageId });
  return { sent: true, provider: 'smtp', messageId: info.messageId };
}

export async function sendVerificationEmail(to: string, name: string, token: string): Promise<EmailSendResult> {
  const verifyUrl = `${env.CLIENT_URL.split(',')[0].trim()}/verify-email?token=${encodeURIComponent(token)}`;
  const subject = 'Verify your Saathi AI Hub email address';
  const text = `Hello ${name},\n\nPlease verify your Saathi AI Hub account by opening this link:\n${verifyUrl}\n\nThis link expires in 24 hours.`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
      <h2 style="color:#10233F;margin-top:0;">Welcome to Saathi AI Hub</h2>
      <p style="color:#334155;">Hello ${name}, please verify your email address to activate all account features.</p>
      <p style="margin:24px 0;">
        <a href="${verifyUrl}" style="background:#14B8A6;color:#ffffff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:600;">
          Verify Email Address
        </a>
      </p>
      <p style="color:#64748B;font-size:12px;">This link expires in 24 hours. If you did not create an account, you can safely ignore this message.</p>
    </div>
  `;
  return sendEmail(to, subject, html, text);
}

export async function sendPasswordResetEmail(to: string, name: string, token: string): Promise<EmailSendResult> {
  const resetUrl = `${env.CLIENT_URL.split(',')[0].trim()}/reset-password?token=${encodeURIComponent(token)}`;
  const subject = 'Reset your Saathi AI Hub password';
  const text = `Hello ${name},\n\nYou requested a password reset. Open this link to set a new password:\n${resetUrl}\n\nThis link expires in 1 hour.`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
      <h2 style="color:#10233F;margin-top:0;">Password Reset Request</h2>
      <p style="color:#334155;">Hello ${name}, click the button below to choose a new password for your Saathi AI Hub account.</p>
      <p style="margin:24px 0;">
        <a href="${resetUrl}" style="background:#10233F;color:#ffffff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:600;">
          Reset Password
        </a>
      </p>
      <p style="color:#64748B;font-size:12px;">This link expires in 1 hour. If you did not request this reset, ignore this email.</p>
    </div>
  `;
  return sendEmail(to, subject, html, text);
}
