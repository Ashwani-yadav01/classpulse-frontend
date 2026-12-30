import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common/Alert';
import { FloatingShapesCanvas } from '../components/three/FloatingShapesCanvas';
import {
  CursorGlow,
  EASE_SMOOTH,
  MagneticButton,
} from '../components/motion/MotionPrimitives';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, loading } = useAuth();

  const redirectParam = searchParams.get('redirect') || '';
  const inferredRole =
    redirectParam.startsWith('/attendance/') || redirectParam.startsWith('/student') || redirectParam.startsWith('/join')
      ? 'STUDENT'
      : location.state?.role || 'TEACHER';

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

  const isTeacher = rolePreference === 'TEACHER';

  return (
    <div className="relative flex flex-col flex-1 w-full px-4 py-6 pb-8 items-center justify-center bg-warm-mesh overflow-hidden min-h-[calc(100vh-140px)]">
      <FloatingShapesCanvas theme="light" shapeCount={8} className="absolute inset-0 z-0 opacity-95" />
      <CursorGlow color="rgba(232, 93, 67, 0.12)" secondaryColor="rgba(15, 76, 92, 0.1)" size={480} className="z-[1]" />

      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.52, ease: EASE_SMOOTH }}
        className="relative z-10 w-full max-w-md glass-card rounded-3xl p-6 sm:p-8 space-y-5 overflow-hidden"
      >
        <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-1" />

        {/* Header Badge & Brand */}
        <div className="text-center space-y-1.5 pt-1">
          <motion.div
            whileHover={{ scale: 1.1, rotate: -6 }}
            animate={{ y: [0, -4, 0] }}
            transition={{ y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' } }}
            className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#F06C52] via-[#E85D43] to-[#F2A541] text-white flex items-center justify-center mx-auto mb-3 shadow-glow-coral"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={rolePreference}
                initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: 30 }}
                transition={{ duration: 0.22 }}
                className="material-symbols-outlined text-[26px]"
              >
                {isTeacher ? 'school' : 'person'}
              </motion.span>
            </AnimatePresence>
          </motion.div>
          <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
            ClassPulse Authentication
          </span>
          <h1 className="font-headline text-2xl font-extrabold text-text-primary tracking-tight">
            Welcome Back
          </h1>
          <AnimatePresence mode="wait">
            <motion.p
              key={rolePreference}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="text-sm text-text-secondary leading-relaxed"
            >
              {isTeacher
                ? 'Launch live polls, manage attendance, and energize your classroom.'
                : 'Join live lectures, answer quizzes, and track your attendance.'}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Animated Role Toggle Switcher */}
        <div className="flex bg-surface-container rounded-2xl p-1 border border-border-neutral relative">
          {[
            { key: 'TEACHER', label: 'Teacher Portal', icon: 'school' },
            { key: 'STUDENT', label: 'Student Account', icon: 'person' },
          ].map((tab) => {
            const active = rolePreference === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRolePreference(tab.key)}
                className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  active ? 'text-white' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="login-role-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#1A7488] shadow-xs"
                  />
                )}
                <span className="material-symbols-outlined text-[18px] relative z-10">{tab.icon}</span>
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: EASE_SMOOTH }}
            className="flex flex-col gap-1.5"
          >
            <label className="text-xs font-bold text-text-secondary flex items-center gap-1.5 uppercase tracking-wider">
              <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
              <span>Email Address</span>
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-xl border border-border-neutral bg-surface-container-low text-sm text-text-primary placeholder:text-text-secondary/55 focus:bg-surface focus:outline-none focus:border-primary transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isTeacher ? 'professor@university.edu' : 'student@university.edu'}
              required
              autoFocus
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.22, ease: EASE_SMOOTH }}
            className="flex flex-col gap-1.5"
          >
            <label className="text-xs font-bold text-text-secondary flex items-center gap-1.5 uppercase tracking-wider">
              <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
              <span>Password</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full pl-4 pr-11 py-3 rounded-xl border border-border-neutral bg-surface-container-low text-sm text-text-primary placeholder:text-text-secondary/55 focus:bg-surface focus:outline-none focus:border-primary transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary p-1 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined text-[19px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </motion.div>

          <MagneticButton className="w-full mt-2" strength={0.14}>
            <button
              type="submit"
              disabled={loading}
              className="btn-shimmer w-full py-3.5 bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white rounded-xl text-sm font-bold shadow-glow-coral transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Signing In...' : `Sign In as ${isTeacher ? 'Teacher' : 'Student'}`}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </MagneticButton>
        </form>

        <div className="text-center pt-4 border-t border-border-neutral/70 text-sm text-text-secondary">
          Don&apos;t have an account yet?{' '}
          <Link
            to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
            state={{ role: rolePreference, from: location.state?.from }}
            className="text-primary hover:text-primary-container font-bold ml-1 transition-colors hover:underline"
          >
            Create account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
