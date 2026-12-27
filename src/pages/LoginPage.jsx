import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common/Alert';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, loading } = useAuth();

  const redirectParam = searchParams.get('redirect') || '';
  const inferredRole = redirectParam.startsWith('/attendance/') || redirectParam.startsWith('/student') || redirectParam.startsWith('/join')
    ? 'STUDENT'
    : (location.state?.role || 'TEACHER');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rolePreference, setRolePreference] = useState(inferredRole);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setError(null);
    try {
      await login(email.trim(), password);
      const destination = redirectParam || location.state?.from || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="flex flex-col relative w-full px-space-md bg-background-primary flex-1 pb-16 pt-8 items-center justify-center">
      <div className="w-full max-w-md bg-surface rounded-xl p-space-lg border border-border-neutral shadow-sm animate-fade-in space-y-5">
        {/* Header Badge & Brand */}
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center mx-auto mb-3 shadow-xs">
            <span className="material-symbols-outlined text-[24px]">sensors</span>
          </div>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
            ClassPulse Authentication
          </span>
          <h1 className="font-headline-sm text-headline-sm font-bold text-text-primary tracking-tight">
            Sign In to ClassPulse
          </h1>
          <p className="font-body-sm text-body-sm text-text-secondary leading-relaxed">
            Access your interactive sessions, active polls, and classroom decks.
          </p>
        </div>

        {/* Role Toggle Switcher */}
        <div className="flex bg-background-secondary rounded-xl p-1 border border-border-neutral">
          <button
            type="button"
            onClick={() => setRolePreference('TEACHER')}
            className={`flex-1 py-2 px-3 rounded-lg font-label-md text-label-md font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              rolePreference === 'TEACHER'
                ? 'bg-surface text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">school</span>
            <span>Teacher Portal</span>
          </button>
          <button
            type="button"
            onClick={() => setRolePreference('STUDENT')}
            className={`flex-1 py-2 px-3 rounded-lg font-label-md text-label-md font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              rolePreference === 'STUDENT'
                ? 'bg-surface text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
            <span>Student Account</span>
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">mail</span>
              <span>Email Address</span>
            </label>
            <input
              type="email"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-neutral bg-surface-container font-body-md text-body-md text-text-primary placeholder:text-text-secondary/60 focus:bg-surface focus:outline-none focus:border-primary-container transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={rolePreference === 'TEACHER' ? 'professor@university.edu' : 'student@university.edu'}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span>Password</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-border-neutral bg-surface-container font-body-md text-body-md text-text-primary placeholder:text-text-secondary/60 focus:bg-surface focus:outline-none focus:border-primary-container transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-space-sm active:scale-[0.99] disabled:opacity-50 cursor-pointer mt-2"
          >
            <span>{loading ? 'Signing In...' : `Sign In as ${rolePreference === 'TEACHER' ? 'Teacher' : 'Student'}`}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <div className="text-center pt-4 border-t border-border-neutral/60 font-body-sm text-body-sm text-text-secondary">
          Don't have an account yet?{' '}
          <Link
            to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
            state={{ role: rolePreference, from: location.state?.from }}
            className="text-primary hover:text-secondary font-bold ml-1 transition-colors hover:underline"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};
