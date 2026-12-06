import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { loginWithGmail, registerWithGmail, type UserProfile } from '../services/authService';
import { validateLogin, validateRegistration } from '../utils/validation';

interface AuthPageProps {
  onAuthSuccess: (user: UserProfile) => void;
  hasPendingCheckout: boolean;
}

type AuthMode = 'login' | 'register';

export function AuthPage({ onAuthSuccess, hasPendingCheckout }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [confirmationNotice, setConfirmationNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
    setConfirmationNotice('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    setConfirmationNotice('');

    if (mode === 'login') {
      const check = validateLogin({ email, password });
      setFieldErrors(check.errors);
      if (!check.valid) return;

      setSubmitting(true);
      const res = await loginWithGmail({ email, password });
      setSubmitting(false);

      if (res.error || !res.user) {
        setFormError(res.error ?? 'Unable to sign in.');
        return;
      }
      onAuthSuccess(res.user);
      return;
    }

    const check = validateRegistration({
      fullName,
      email,
      password,
      confirmPassword,
      telegramHandle,
    });
    setFieldErrors(check.errors);
    if (!check.valid) return;

    setSubmitting(true);
    const res = await registerWithGmail({
      fullName,
      email,
      password,
      organization,
      telegramLink: telegramHandle,
    });
    setSubmitting(false);

    if (res.error) {
      setFormError(res.error);
      return;
    }

    if (res.requiresEmailConfirmation) {
      setConfirmationNotice(
        'Account created. Check your Gmail inbox to confirm your email address, then sign in.'
      );
      setMode('login');
      return;
    }

    if (res.user) {
      onAuthSuccess(res.user);
    }
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-14 lg:py-20">
      <div className="mx-auto max-w-md">
        <div className="mb-6 space-y-2 text-center">
          <p className="text-xs font-medium text-blue-400">
            {hasPendingCheckout ? 'Sign in to continue to USDT checkout' : 'Customer Licensing Portal'}
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {mode === 'login' ? 'Sign in with Gmail' : 'Create your account'}
          </h1>
          <p className="text-sm text-slate-400">
            Accounts require a valid Gmail address (<span className="font-mono text-slate-300">@gmail.com</span>)
            to bind software subscriptions and payment verification records.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#11151D] p-6 sm:p-8">
          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#0A0D13] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                mode === 'register' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-lg border border-white/10 bg-[#151A25] px-3.5 py-2.5 text-xs text-slate-300">
              Local preview storage is active until Supabase project credentials are configured.
            </p>
          )}

          {confirmationNotice && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-3 text-xs text-emerald-200"
            >
              {confirmationNotice}
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-3 text-xs text-rose-200"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.fullName}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
                Gmail Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@gmail.com"
                  className="w-full rounded-lg border border-white/15 bg-[#0A0D13] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
              )}
            </div>

            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-org" className="block text-xs font-medium text-slate-300">
                    Team / Org (Optional)
                  </label>
                  <input
                    id="auth-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Red Team Lab"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="auth-telegram" className="block text-xs font-medium text-slate-300">
                    Telegram (Optional)
                  </label>
                  <input
                    id="auth-telegram"
                    type="text"
                    value={telegramHandle}
                    onChange={(e) => setTelegramHandle(e.target.value)}
                    placeholder="@handle"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  {fieldErrors.telegramHandle && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.telegramHandle}</p>
                  )}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Min 8 chars, letters + numbers' : 'Enter password'}
                  className="w-full rounded-lg border border-white/15 bg-[#0A0D13] py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-slate-300"
                >
                  Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0A0D13] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
            >
              {submitting
                ? 'Processing...'
                : mode === 'login'
                  ? 'Sign In to Account'
                  : 'Create Gmail Account'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
