import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common/Alert';
import { FloatingShapesCanvas } from '../components/three/FloatingShapesCanvas';
import {
  CursorGlow,
  EASE_SMOOTH,
  MagneticButton,
} from '../components/motion/MotionPrimitives';
import { DEPARTMENTS, SEMESTERS, BATCH_OPTIONS, DEFAULT_BATCH } from '../constants/academic';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { register, loading } = useAuth();

  const redirectParam = searchParams.get('redirect') || '';
  const courseSlugParam =
    searchParams.get('course') ||
    (redirectParam.startsWith('/attendance/') ? redirectParam.slice('/attendance/'.length).replace(/\/+$/, '') : '');
  const initialRole = courseSlugParam ? 'STUDENT' : location.state?.role || 'STUDENT';

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Student Academic Profile Fields
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [customDepartment, setCustomDepartment] = useState('');
  const [semester, setSemester] = useState(SEMESTERS[0]);
  const [academicYear, setAcademicYear] = useState(DEFAULT_BATCH);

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

    if (role === 'STUDENT' && !rollNumber.trim()) {
      setError('Please enter your Roll Number / Student ID.');
      return;
    }

    setError(null);
    try {
      const selectedDept = department === 'Other' ? customDepartment.trim() || 'Other' : department;

      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        rollNumber: role === 'STUDENT' ? rollNumber.trim().toUpperCase() : undefined,
        department: role === 'STUDENT' ? selectedDept : undefined,
        semester: role === 'STUDENT' ? semester : undefined,
        academicYear: role === 'STUDENT' ? academicYear : undefined,
        courseSlug: courseSlugParam || undefined,
      });

      if (courseSlugParam) {
        navigate(`/attendance/${courseSlugParam}`, { replace: true });
      } else {
        const destination = redirectParam || location.state?.from || '/';
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your inputs or try another email.');
    }
  };

  return (
    <div className="relative flex flex-col flex-1 w-full px-4 py-8 pb-12 items-center justify-center bg-warm-mesh overflow-hidden min-h-[calc(100vh-140px)]">
      <FloatingShapesCanvas theme="light" shapeCount={8} className="absolute inset-0 z-0 opacity-95" />
      <CursorGlow color="rgba(232, 93, 67, 0.12)" secondaryColor="rgba(15, 76, 92, 0.1)" size={480} className="z-[1]" />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.5, ease: EASE_SMOOTH }}
        className="relative z-10 w-full max-w-lg glass-card rounded-3xl p-6 sm:p-8 space-y-5 overflow-hidden"
      >
        <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-1" />
        {/* Header Badge & Brand */}
        <div className="text-center space-y-1.5">
          <motion.div
            whileHover={{ scale: 1.08, rotate: 4 }}
            className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#0F4C5C] to-[#1A7488] text-white flex items-center justify-center mx-auto mb-3 shadow-glow-teal"
          >
            <span className="material-symbols-outlined text-[26px]">school</span>
          </motion.div>
          <span className="text-[11px] uppercase tracking-wider text-primary-container font-bold">
            {courseSlugParam ? 'Course Registration' : 'Get Started Free'}
          </span>
          <h1 className="font-headline text-2xl font-extrabold text-text-primary tracking-tight">
            {courseSlugParam ? 'Register for Course Attendance' : 'Create Your Account'}
          </h1>
          <p className="text-sm text-text-secondary leading-relaxed">
            {courseSlugParam
              ? `You will be automatically registered and enrolled in this subject's semester roster.`
              : 'Join ClassPulse as an educator or student for live sessions and attendance.'}
          </p>
        </div>

        {/* Role Toggle Switcher */}
        {!courseSlugParam && (
          <div className="flex bg-surface-container rounded-2xl p-1 border border-border-neutral">
            {[
              { key: 'STUDENT', label: 'Student Account', icon: 'person' },
              { key: 'TEACHER', label: 'Teacher Portal', icon: 'school' },
            ].map((tab) => {
              const active = role === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRole(tab.key)}
                  className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    active ? 'text-white' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="register-role-pill"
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
        )}

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-neutral bg-surface-container-low text-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary transition-all"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ada Lovelace"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border-neutral bg-surface-container-low text-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                required
              />
            </div>
          </div>

          {/* Student Academic Profile Fields */}
          {role === 'STUDENT' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="p-4 rounded-2xl bg-primary-fixed/40 border border-primary-fixed-dim/70 space-y-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px]">school</span>
                Academic Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                    Roll Number / Student ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2024CS042"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-neutral bg-surface text-sm font-mono font-bold text-text-primary focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                    Department / Branch *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border-neutral bg-surface text-sm font-medium text-text-primary focus:outline-none focus:border-primary"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {department === 'Other' && (
                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                    Specify Department *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chemical Engineering"
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-neutral bg-surface text-sm text-text-primary focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                    Current Semester *
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border-neutral bg-surface text-sm font-medium text-text-primary focus:outline-none focus:border-primary"
                  >
                    {SEMESTERS.map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                    Batch *
                  </label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border-neutral bg-surface text-sm font-medium text-text-primary focus:outline-none focus:border-primary"
                  >
                    {BATCH_OPTIONS.map((batch) => (
                      <option key={batch} value={batch}>
                        {batch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
                Password (min 6 chars) *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-border-neutral bg-surface-container-low text-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-border-neutral bg-surface-container-low text-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary p-1"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <MagneticButton className="w-full mt-4" strength={0.14}>
            <button
              type="submit"
              disabled={loading}
              className="btn-shimmer w-full py-3.5 bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white rounded-xl text-sm font-bold shadow-glow-coral transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Creating Account...' : `Register as ${role === 'TEACHER' ? 'Teacher' : 'Student'}`}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </MagneticButton>
        </form>

        <div className="text-center pt-4 border-t border-border-neutral/70 text-sm text-text-secondary">
          Already have an account?{' '}
          <Link
            to={courseSlugParam ? `/login?redirect=${encodeURIComponent(`/attendance/${courseSlugParam}`)}` : '/login'}
            state={{ role }}
            className="text-primary hover:text-primary-container hover:underline font-bold ml-1 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
