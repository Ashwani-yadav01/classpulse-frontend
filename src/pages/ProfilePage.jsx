import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTeacherAuth } from '../context/TeacherAuthContext';
import { useStudentAuth } from '../context/StudentAuthContext';
import { PageShell, initialsFromName } from '../components/common/PageShell';

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, logout: userLogout } = useAuth();
  const { logout: teacherLogout } = useTeacherAuth();
  const { leaveSession } = useStudentAuth();

  const handleSignOut = () => {
    teacherLogout();
    leaveSession();
    userLogout();
    navigate('/');
  };

  if (!user) return null;

  const isStudent = user.role === 'STUDENT';
  const avatar = initialsFromName(user.fullName, 'CP');
  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <PageShell wide={false}>
      <div className="space-y-6">
        {/* Profile Header Card */}
        <div className="bg-surface rounded-2xl p-6 sm:p-8 border border-border-neutral shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-16 h-16 rounded-2xl bg-primary-container text-on-primary text-xl font-bold flex items-center justify-center shadow-sm shrink-0">
                {avatar}
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-primary text-xs font-bold uppercase tracking-wider mb-1">
                  <span className="material-symbols-outlined text-[14px]">
                    {isStudent ? 'person' : 'school'}
                  </span>
                  <span>{isStudent ? 'Student Account' : 'Teacher Account'}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold font-serif text-text-primary truncate">
                  {user.fullName}
                </h1>
                <p className="text-sm text-text-secondary truncate">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>

          {joinedDate && (
            <div className="pt-4 border-t border-border-neutral/70 flex items-center justify-between text-xs text-text-secondary">
              <span>Account Status</span>
              <span className="font-medium text-text-primary">Active &bull; Member since {joinedDate}</span>
            </div>
          )}
        </div>

        {/* Student Academic Details */}
        {isStudent && (
          <div className="bg-surface rounded-2xl p-6 border border-border-neutral shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px]">badge</span>
              <span>Academic Details</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-border-light">
                <div className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                  Roll Number
                </div>
                <div className="text-sm font-mono font-bold text-text-primary mt-1">
                  {user.rollNumber || 'Not set'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-border-light">
                <div className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                  Batch
                </div>
                <div className="text-sm font-semibold text-text-primary mt-1">
                  {user.academicYear || 'Not set'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-border-light">
                <div className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                  Department / Branch
                </div>
                <div className="text-sm font-semibold text-text-primary mt-1">
                  {user.department || 'Not set'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-border-light">
                <div className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                  Current Semester
                </div>
                <div className="text-sm font-semibold text-text-primary mt-1">
                  {user.semester || 'Not set'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Role-Specific Quick Links */}
        <div className="bg-surface rounded-2xl p-6 border border-border-neutral shadow-xs space-y-3">
          <div className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            {isStudent ? 'Student Workspace' : 'Teacher Workspace'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isStudent ? (
              <>
                <Link
                  to="/student/attendance"
                  className="p-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-border-light flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-[22px]">how_to_reg</span>
                  <div>
                    <div className="text-sm font-bold text-text-primary">My Attendance</div>
                    <div className="text-xs text-text-secondary">Enrolled courses &amp; history</div>
                  </div>
                </Link>
                <Link
                  to="/join"
                  className="p-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-border-light flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-[22px]">qr_code_scanner</span>
                  <div>
                    <div className="text-sm font-bold text-text-primary">Join Live Session</div>
                    <div className="text-xs text-text-secondary">Enter 6-digit classroom PIN</div>
                  </div>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/teacher/dashboard"
                  className="p-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-border-light flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-[22px]">forum</span>
                  <div>
                    <div className="text-sm font-bold text-text-primary">Teacher Portal</div>
                    <div className="text-xs text-text-secondary">Live polls, quizzes &amp; decks</div>
                  </div>
                </Link>
                <Link
                  to="/teacher/attendance"
                  className="p-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-border-light flex items-center gap-3 transition-colors"
                >
                  <span className="material-symbols-outlined text-primary text-[22px]">how_to_reg</span>
                  <div>
                    <div className="text-sm font-bold text-text-primary">Attendance Courses</div>
                    <div className="text-xs text-text-secondary">Rosters, QR links &amp; sessions</div>
                  </div>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
};
