import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, LogIn, Mail, User, UserPlus } from 'lucide-react';
import type { Specialization } from '../types';

interface AuthPagesProps {
  mode: 'login' | 'register' | 'forgot-password';
  specializations: Specialization[];
  onSwitchMode: (mode: 'login' | 'register' | 'forgot-password' | 'landing') => void;
  onGoogleLogin: () => Promise<void>;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onEmailRegister: (payload: {
    name: string;
    email: string;
    password: string;
    registrationId: string;
    specializationId: string;
  }) => Promise<void>;
  onForgotPassword: (email: string) => Promise<void>;
  onEnterDemo: (role: 'student' | 'admin') => void;
  authError: string | null;
  authSuccess: string | null;
  busy: boolean;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.31a7.2 7.2 0 0 1 0-4.62V6.6H1.3a12 12 0 0 0 0 10.8l4-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.3 6.6l4 3.09c.94-2.83 3.58-4.93 6.7-4.93z"
      />
    </svg>
  );
}

export function AuthPages({
  mode,
  specializations,
  onSwitchMode,
  onGoogleLogin,
  onEmailLogin,
  onEmailRegister,
  onForgotPassword,
  onEnterDemo,
  authError,
  authSuccess,
  busy,
}: AuthPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [specializationId, setSpecializationId] = useState(specializations[0]?.id || 'cse');
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = localError || authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot-password') {
      await onForgotPassword(email.trim());
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'login') {
      await onEmailLogin(email.trim(), password);
      return;
    }

    if (!name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!registrationId.trim()) {
      setLocalError('Please enter your university registration ID.');
      return;
    }

    await onEmailRegister({
      name: name.trim(),
      email: email.trim(),
      password,
      registrationId: registrationId.trim().toUpperCase(),
      specializationId,
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="px-6 py-4">
        <button
          type="button"
          onClick={() => onSwitchMode('landing')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to overview
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-16">
        {/* Centered Navy Icon Square matching reference website */}
        <div className="w-12 h-12 rounded-xl bg-navy-900 text-white flex items-center justify-center mb-5 shadow-sm">
          {mode === 'login' && <LogIn className="w-5 h-5" aria-hidden="true" />}
          {mode === 'register' && <UserPlus className="w-5 h-5" aria-hidden="true" />}
          {mode === 'forgot-password' && <KeyRound className="w-5 h-5" aria-hidden="true" />}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950 text-center">
          {mode === 'login' && 'Welcome back'}
          {mode === 'register' && 'Create your account'}
          {mode === 'forgot-password' && 'Reset password'}
        </h1>
        <p className="text-sm text-slate-500 mt-1.5 mb-7 text-center">
          {mode === 'login' && 'Log in to your account'}
          {mode === 'register' && 'Register as a student to screen and rank your CV'}
          {mode === 'forgot-password' && 'Enter your email to receive a password reset link'}
        </p>

        {/* Clean Bordered Card matching https://cv-ranking.base44.app/login */}
        <div className="w-full max-w-[400px] bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
          {mode !== 'forgot-password' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  void onGoogleLogin();
                }}
                disabled={busy}
                className="w-full flex items-center justify-center gap-2.5 h-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 transition-colors disabled:opacity-60"
              >
                <GoogleMark />
                Continue with Google
              </button>

              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] font-medium text-slate-400 tracking-wider">OR</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>
            </>
          )}

          {displayError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 leading-relaxed"
            >
              {displayError}
            </div>
          )}

          {authSuccess && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 leading-relaxed"
            >
              {authSuccess}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ananya Rao"
                      required
                      className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-regid" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Registration ID
                    </label>
                    <input
                      id="auth-regid"
                      type="text"
                      value={registrationId}
                      onChange={(e) => setRegistrationId(e.target.value)}
                      placeholder="21CSE1042"
                      required
                      className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-spec" className="block text-sm font-medium text-slate-800 mb-1.5">
                      Specialization
                    </label>
                    <select
                      id="auth-spec"
                      value={specializationId}
                      onChange={(e) => setSpecializationId(e.target.value)}
                      className="w-full h-11 px-2.5 rounded-lg border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                    >
                      {specializations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.shortName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                />
              </div>
            </div>

            {mode !== 'forgot-password' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-sm font-medium text-slate-800">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setLocalError(null);
                        onSwitchMode('forgot-password');
                      }}
                      className="text-xs font-medium text-navy-900 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {busy
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Log in'
                  : mode === 'register'
                    ? 'Create account'
                    : 'Send reset link'}
            </button>
          </form>
        </div>

        <p className="text-sm text-slate-500 mt-6">
          {mode === 'login' && (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  onSwitchMode('register');
                }}
                className="font-semibold text-navy-900 hover:underline"
              >
                Create one
              </button>
            </>
          )}
          {mode === 'register' && (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  onSwitchMode('login');
                }}
                className="font-semibold text-navy-900 hover:underline"
              >
                Log in
              </button>
            </>
          )}
          {mode === 'forgot-password' && (
            <>
              Remembered your password?{' '}
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  onSwitchMode('login');
                }}
                className="font-semibold text-navy-900 hover:underline"
              >
                Back to log in
              </button>
            </>
          )}
        </p>

        {/* Quiet Demo Access */}
        <div className="mt-8 pt-6 border-t border-slate-200 w-full max-w-[400px] text-center">
          <p className="text-xs text-slate-500 mb-3">Quick preview without signing in</p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onEnterDemo('student')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-navy-900 hover:text-navy-900 rounded-lg transition-colors"
            >
              Demo Student
            </button>
            <button
              type="button"
              onClick={() => onEnterDemo('admin')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-navy-900 hover:text-navy-900 rounded-lg transition-colors"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
