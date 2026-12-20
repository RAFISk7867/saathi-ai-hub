import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldCheck, MailCheck } from 'lucide-react';
import { SaathiLogo } from '../components/brand/SaathiLogo';
import { Button, Card, Input, Select, Alert } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, getErrorMessage } from '../lib/api';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z
  .object({
    name: z.string().min(2, 'Enter your full name'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirmPassword: z.string(),
    preferredLanguage: z.enum(['en', 'te', 'hi']),
    ageGroup: z.string().optional(),
    consentAccepted: z.boolean().refine((v) => v === true, {
      message: 'Please accept the Privacy Policy and Terms to continue',
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-hero-mesh flex flex-col items-center justify-center p-4 py-10">
      <Link to="/" className="mb-6">
        <SaathiLogo size={40} subtitle />
      </Link>
      <Card className="w-full max-w-md p-7 sm:p-8 shadow-2xl">
        <h1 className="font-display font-extrabold text-2xl text-navy text-center">{title}</h1>
        <p className="text-sm text-neutralgray text-center mt-1.5 mb-6">{subtitle}</p>
        {children}
      </Card>
      <p className="mt-6 text-xs text-neutralgray inline-flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-teal-600" />
        Encrypted sessions • Privacy-first healthcare companion
      </p>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setError('');
    try {
      const user = await login(values.email, values.password);
      notify(`Welcome back, ${user.name}!`, 'success');
      if (fromPath && fromPath !== '/login' && fromPath !== '/register') {
        navigate(fromPath, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to access Saathi AI Hub features">
      {fromPath && (
        <Alert variant="info" className="mb-4">
          Please sign in or create an account to access <strong>{fromPath.replace('/', '') || 'this feature'}</strong>.
        </Alert>
      )}
      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy mb-1.5">Email Address</label>
          <Input type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <div className="flex justify-between mb-1.5">
            <label className="text-xs font-semibold text-navy">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-teal-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input type="password" placeholder="••••••••" {...register('password')} />
          {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
        </div>
        <Button type="submit" variant="gradient" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-neutralgray">
        New to Saathi AI Hub?{' '}
        <Link to="/register" state={location.state} className="font-bold text-teal-600 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register: signup } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { preferredLanguage: 'en', consentAccepted: false },
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setError('');
    try {
      await signup(values);
      notify('Account created! Welcome to Saathi AI Hub.', 'success');
      if (fromPath && fromPath !== '/login' && fromPath !== '/register') {
        navigate(fromPath, { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Save assessments, diet plans, and healthcare resources">
      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">Full Name</label>
          <Input placeholder="Your full name" {...register('name')} />
          {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">Email Address</label>
          <Input type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Password</label>
            <Input type="password" placeholder="Min 8 chars" {...register('password')} />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Confirm</label>
            <Input type="password" placeholder="Repeat password" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword.message}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Language</label>
            <Select {...register('preferredLanguage')}>
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Age Group (opt)</label>
            <Select {...register('ageGroup')}>
              <option value="">Prefer not to say</option>
              <option value="18-25">18–25</option>
              <option value="26-35">26–35</option>
              <option value="36-50">36–50</option>
              <option value="51+">51+</option>
            </Select>
          </div>
        </div>
        <label className="flex items-start gap-2.5 text-xs text-neutralgray pt-1 cursor-pointer">
          <input type="checkbox" className="mt-0.5 rounded border-slate-300 text-teal-600" {...register('consentAccepted')} />
          <span>
            I agree to the <Link to="/privacy" className="text-teal-600 font-semibold underline">Privacy Policy</Link> and{' '}
            <Link to="/terms" className="text-teal-600 font-semibold underline">Terms of Service</Link>, and understand Saathi AI does not provide medical diagnosis.
          </span>
        </label>
        {errors.consentAccepted && <p className="text-xs text-rose-600">{errors.consentAccepted.message}</p>}

        <Button type="submit" variant="gradient" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-neutralgray">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-teal-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setDone(data.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email to receive password reset instructions">
      {done ? (
        <div className="text-center space-y-4">
          <MailCheck className="w-12 h-12 text-teal-600 mx-auto" />
          <p className="text-sm text-navy">{done}</p>
          <Link to="/login"><Button variant="outline" className="w-full">Back to Login</Button></Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <Button type="submit" variant="gradient" className="w-full" disabled={loading}>
            {loading ? 'Processing...' : 'Send Reset Link'}
          </Button>
          <Link to="/login" className="block text-center text-xs font-semibold text-teal-600 hover:underline">
            Back to Sign In
          </Link>
        </form>
      )}
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleVerify = async () => {
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token in URL.');
      return;
    }
    setStatus('loading');
    try {
      const { data } = await api.post('/auth/verify-email', { token });
      setStatus('success');
      setMessage(data.data.message);
    } catch (err) {
      setStatus('error');
      setMessage(getErrorMessage(err));
    }
  };

  return (
    <AuthShell title="Verify your email" subtitle="Confirm your email address to activate your account">
      {status === 'success' ? (
        <div className="text-center space-y-4">
          <MailCheck className="w-12 h-12 text-teal-600 mx-auto" />
          <p className="text-sm text-navy font-medium">{message}</p>
          <Link to="/login"><Button variant="gradient" className="w-full">Continue to Login</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {status === 'error' && <Alert variant="danger">{message}</Alert>}
          <Button variant="gradient" className="w-full" onClick={handleVerify} disabled={status === 'loading'}>
            {status === 'loading' ? 'Verifying...' : 'Confirm Email Address'}
          </Button>
          <Link to="/login" className="block text-center text-xs font-semibold text-teal-600 hover:underline">
            Back to Sign In
          </Link>
        </div>
      )}
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Reset token missing from URL.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setDone(data.data.message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Enter a strong new password for your Saathi account">
      {done ? (
        <div className="text-center space-y-4">
          <Alert variant="success">{done}</Alert>
          <Link to="/login"><Button variant="gradient" className="w-full">Sign In</Button></Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert variant="danger">{error}</Alert>}
          <Input type="password" placeholder="New password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Input type="password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          <Button type="submit" variant="gradient" className="w-full" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
