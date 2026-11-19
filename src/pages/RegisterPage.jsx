import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/common/Alert';

const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Mechanical',
  'Electrical',
  'Civil',
  'Other',
];

const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '2024-2028',
  '2025-2029',
  '2026-2030',
];

export const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { register, loading } = useAuth();

  const courseSlugParam = searchParams.get('course') || searchParams.get('redirect')?.replace('/attendance/', '') || '';
  const initialRole = courseSlugParam ? 'STUDENT' : (location.state?.role || 'STUDENT');

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Student Academic Profile Fields
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [customDepartment, setCustomDepartment] = useState('');
  const [semester, setSemester] = useState('Semester 1');
  const [academicYear, setAcademicYear] = useState('1st Year');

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
      const selectedDept = department === 'Other' ? (customDepartment.trim() || 'Other') : department;

      const newUser = await register({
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
        navigate(`/attendance/${courseSlugParam}`);
      } else {
        const destination = location.state?.from || (newUser.role === 'TEACHER' ? '/teacher/dashboard' : '/student/attendance');
        navigate(destination);
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your inputs or try another email.');
    }
  };

  return (
    <div className="flex flex-col relative w-full px-4 bg-background-primary flex-1 pb-16 pt-8 items-center justify-center">
      <div className="w-full max-w-lg bg-surface rounded-xl p-6 sm:p-8 border border-border-neutral shadow-sm animate-fade-in space-y-5">
        {/* Header Badge & Brand */}
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center mx-auto mb-3 shadow-xs">
            <span className="material-symbols-outlined text-[24px]">school</span>
          </div>
          <span className="text-xs uppercase tracking-wider text-primary font-bold">
            {courseSlugParam ? 'Course Registration' : 'Get Started'}
          </span>
          <h1 className="text-2xl font-bold font-serif text-text-primary tracking-tight">
            {courseSlugParam ? 'Register for Course Attendance' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-text-secondary leading-relaxed">
            {courseSlugParam
              ? `You will be automatically registered and enrolled in this subject's semester roster.`
              : 'Join ClassPulse as an educator or student for seamless classroom attendance.'}
          </p>
        </div>

        {/* Role Toggle Switcher */}
        {!courseSlugParam && (
          <div className="flex bg-background-secondary rounded-xl p-1 border border-border-neutral">
            <button
              type="button"
              onClick={() => setRole('STUDENT')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                role === 'STUDENT'
                  ? 'bg-surface text-primary shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">person</span>
              <span>Student Account</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('TEACHER')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                role === 'TEACHER'
                  ? 'bg-surface text-primary shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">school</span>
              <span>Teacher Portal</span>
            </button>
          </div>
        )}

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-neutral bg-surface text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ada Lovelace"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                Email Address *
              </label>
              <input
                type="email"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-neutral bg-surface text-sm text-text-primary focus:outline-none focus:border-primary transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                required
              />
            </div>
          </div>

          {/* Student Academic Profile Fields */}
          {role === 'STUDENT' && (
            <div className="p-4 rounded-xl bg-surface-container-low border border-border-light space-y-3.5">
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
                    className="w-full px-3.5 py-2 rounded-lg border border-border-neutral bg-surface text-sm font-mono font-bold text-text-primary focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                    Department / Branch *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border-neutral bg-surface text-sm font-medium text-text-primary focus:outline-none focus:border-primary"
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
                    className="w-full px-3.5 py-2 rounded-lg border border-border-neutral bg-surface text-sm text-text-primary focus:outline-none focus:border-primary"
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
                    className="w-full px-3 py-2 rounded-lg border border-border-neutral bg-surface text-sm font-medium text-text-primary focus:outline-none focus:border-primary"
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
                    Academic Year / Batch *
                  </label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border-neutral bg-surface text-sm font-medium text-text-primary focus:outline-none focus:border-primary"
                  >
                    {ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                Password (min 6 chars) *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full pl-3.5 pr-10 py-2 rounded-lg border border-border-neutral bg-surface text-sm text-text-primary focus:outline-none focus:border-primary"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="w-full pl-3.5 pr-10 py-2 rounded-lg border border-border-neutral bg-surface text-sm text-text-primary focus:outline-none focus:border-primary"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary hover:bg-primary-hover text-on-primary rounded-lg text-xs font-bold uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mt-4"
          >
            <span>{loading ? 'Creating Account...' : `Register as ${role === 'TEACHER' ? 'Teacher' : 'Student'}`}</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <div className="text-center pt-3 border-t border-border-neutral text-xs text-text-secondary">
          Already have an account?{' '}
          <Link
            to={courseSlugParam ? `/login?redirect=/attendance/${courseSlugParam}` : '/login'}
            state={{ role }}
            className="text-primary hover:underline font-bold ml-1 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
