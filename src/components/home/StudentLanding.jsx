import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QrScannerModal } from '../common/QrScannerModal';

export const StudentLanding = ({ user }) => {
  const navigate = useNavigate();
  const [courseInput, setCourseInput] = useState('');
  const [showQrScanner, setShowQrScanner] = useState(false);

  const handleQrScanned = (parsed) => {
    setShowQrScanner(false);
    if (parsed.type === 'session' && parsed.joinCode) {
      navigate(`/join?code=${parsed.joinCode}`);
    } else if (parsed.type === 'attendance' && parsed.slug) {
      navigate(`/attendance/${parsed.slug}`);
    }
  };

  const handleOpenCourse = (e) => {
    e.preventDefault();
    const raw = courseInput.trim();
    if (!raw) return;
    const match = raw.match(/\/attendance\/([^/?#]+)/i);
    const slug = (match ? match[1] : raw).replace(/^\/+|\/+$/g, '');
    if (slug) {
      navigate(`/attendance/${slug}`);
    }
  };

  return (
    <div className="w-full bg-background-primary min-h-[calc(100vh-64px)]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Student Greeting Header */}
        <section className="rounded-2xl bg-surface border border-border-neutral p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-primary text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[15px]">person</span>
                Student Portal
              </span>
              {user?.rollNumber && (
                <span className="px-2.5 py-1 rounded-full bg-surface-container border border-border-light font-mono text-xs font-bold text-text-primary">
                  Roll: {user.rollNumber}
                </span>
              )}
              {user?.academicYear && (
                <span className="px-2.5 py-1 rounded-full bg-surface-container border border-border-light text-xs font-semibold text-text-secondary">
                  Batch {user.academicYear}
                </span>
              )}
            </div>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
              Welcome, {user?.fullName || 'Student'}
            </h1>
            <p className="text-sm text-text-secondary max-w-xl">
              Check your subject-wise attendance percentage, view which days you were present or absent, enroll in classes, or join live classroom activities.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/student/attendance"
              className="h-11 px-5 rounded-xl bg-primary-container hover:bg-secondary text-on-primary text-sm font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">analytics</span>
              <span>My Attendance</span>
            </Link>
            <Link
              to="/join"
              className="h-11 px-5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-border-neutral text-text-primary text-sm font-bold flex items-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">pin</span>
              <span>Join Live Session</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowQrScanner(true)}
              className="h-11 px-5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-border-neutral text-primary text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
              <span>Scan QR</span>
            </button>
          </div>
        </section>

        {/* Quick Course Enrollment Bar */}
        <section className="rounded-2xl bg-surface p-6 border border-border-neutral shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
            <span>Enroll in a Class or Submit Today&apos;s Serial Number</span>
          </div>
          <form onSubmit={handleOpenCourse} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={courseInput}
              onChange={(e) => setCourseInput(e.target.value)}
              placeholder="Paste the course link shared by your teacher (or scan their QR code)"
              className="flex-1 px-4 py-2.5 rounded-xl bg-surface-container-low border border-border-neutral text-sm text-text-primary focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!courseInput.trim()}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              Open Course
            </button>
          </form>
        </section>

        {/* Student Workspace Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to="/student/attendance"
            className="rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/50 hover:shadow-md transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]">calendar_month</span>
            </div>
            <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
              Subject-Wise Attendance
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              See all your enrolled subjects, total classes held, days present/absent, overall percentage, and date-by-date lecture history.
            </p>
          </Link>

          <Link
            to="/join"
            className="rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/50 hover:shadow-md transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]">how_to_vote</span>
            </div>
            <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
              Live Polls &amp; Quizzes
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Enter your teacher&apos;s 6-character classroom PIN to answer polls, word clouds, and live quizzes in real time.
            </p>
          </Link>

          <Link
            to="/profile"
            className="rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/50 hover:shadow-md transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]">badge</span>
            </div>
            <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
              My Student Profile
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              View your registered Roll Number, Department, Semester, and Batch ({user?.academicYear || '2025-26'}), or sign out safely.
            </p>
          </Link>
        </section>
      </div>

      <QrScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
        onScan={handleQrScanned}
        title="Scan Classroom or Attendance QR"
        description="Point your camera at a live session QR or course attendance QR code."
      />
    </div>
  );
};
