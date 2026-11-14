import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common/Alert';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, loading } = useAuth();

  const [role, setRole] = useState(location.state?.role || 'TEACHER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    try {
      const newUser = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });

      const destination = location.state?.from || (newUser.role === 'TEACHER' ? '/teacher/dashboard' : '/join');
      navigate(destination);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your inputs or try another email.');
    }
  };

  return (
    <div className="flex flex-col relative w-full px-space-md bg-background-primary flex-1 pb-16 pt-8 items-center justify-center">
      <div className="w-full max-w-md bg-surface rounded-xl p-space-lg border border-border-neutral shadow-sm animate-fade-in space-y-5">
        {/* Header Badge & Brand */}
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center mx-auto mb-3 shadow-xs">
            <span className="material-symbols-outlined text-[24px]">school</span>
          </div>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
            Get Started Free
          </span>
          <h1 className="font-headline-sm text-headline-sm font-bold text-text-primary tracking-tight">
            Create Your Account
          </h1>
          <p className="font-body-sm text-body-sm text-text-secondary leading-relaxed">
            Join ClassPulse as an educator or student for seamless classroom participation.
          </p>
        </div>

        {/* Role Toggle Switcher */}
        <div className="flex bg-background-secondary rounded-xl p-1 border border-border-neutral">
          <button
            type="button"
            onClick={() => setRole('TEACHER')}
            className={`flex-1 py-2 px-3 rounded-lg font-label-md text-label-md font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              role === 'TEACHER'
                ? 'bg-surface text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">school</span>
            <span>Teacher Portal</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            className={`flex-1 py-2 px-3 rounded-lg font-label-md text-label-md font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              role === 'STUDENT'
                ? 'bg-surface text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
            <span>Student Account</span>
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">badge</span>
              <span>Full Name</span>
            </label>
            <input
              type="text"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-neutral bg-surface-container font-body-md text-body-md text-text-primary placeholder:text-text-secondary/60 focus:bg-surface focus:outline-none focus:border-primary-container transition-colors"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={role === 'TEACHER' ? 'Prof. Alan Turing' : 'Ada Lovelace'}
              required
              autoFocus
            />
          </div>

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
              placeholder={role === 'TEACHER' ? 'professor@university.edu' : 'student@university.edu'}
              required
            />
          </div>

          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span>Password (min 6 chars)</span>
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

          <div className="flex flex-col gap-space-xs">
            <label className="font-label-sm text-label-sm font-semibold text-text-secondary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">lock_reset</span>
              <span>Confirm Password</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-border-neutral bg-surface-container font-body-md text-body-md text-text-primary placeholder:text-text-secondary/60 focus:bg-surface focus:outline-none focus:border-primary-container transition-colors"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showConfirmPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-space-sm active:scale-[0.99] disabled:opacity-50 cursor-pointer mt-3"
          >
            <span>{loading ? 'Creating Account...' : `Register as ${role === 'TEACHER' ? 'Teacher' : 'Student'}`}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <div className="text-center pt-4 border-t border-border-neutral/60 font-body-sm text-body-sm text-text-secondary">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ role }}
            className="text-primary hover:text-secondary font-bold ml-1 transition-colors hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
