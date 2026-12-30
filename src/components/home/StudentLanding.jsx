import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QrScannerModal } from '../common/QrScannerModal';
import { FloatingShapesCanvas } from '../three/FloatingShapesCanvas';
import {
  FadeIn,
  InteractiveCard,
  StaggerGrid,
  StaggerItem,
} from '../motion/MotionPrimitives';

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
    <div className="w-full bg-warm-mesh min-h-[calc(100vh-68px)]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* 3D Animated Student Greeting Hero */}
        <FadeIn>
          <section className="relative rounded-3xl bg-stage-gradient text-white p-6 sm:p-9 shadow-xl overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <FloatingShapesCanvas theme="dark" shapeCount={6} className="absolute inset-0 z-0 opacity-85" />
            <div className="relative z-10 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/15 text-[#AEEAE4] text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                  <span className="material-symbols-outlined text-[15px]">person</span>
                  Student Portal
                </span>
                {user?.rollNumber && (
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-xs font-bold text-[#FFD18E]">
                    Roll: {user.rollNumber}
                  </span>
                )}
                {user?.academicYear && (
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white/80">
                    Batch {user.academicYear}
                  </span>
                )}
              </div>
              <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
                Welcome, <span className="text-gradient-coral">{user?.fullName || 'Student'}</span>
              </h1>
              <p className="text-sm text-white/75 max-w-xl leading-relaxed">
                Check your subject-wise attendance percentage, view which days you were present or absent, enroll in classes, or join live classroom activities.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/student/attendance"
                  className="h-11 px-5 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-sm font-bold flex items-center gap-2 shadow-glow-coral transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">analytics</span>
                  <span>My Attendance</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/join"
                  className="h-11 px-5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-sm font-bold flex items-center gap-2 backdrop-blur-md transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">pin</span>
                  <span>Join Live Session</span>
                </Link>
              </motion.div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setShowQrScanner(true)}
                className="h-11 px-5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-[#AEEAE4] text-sm font-bold flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
                <span>Scan QR</span>
              </motion.button>
            </div>
          </section>
        </FadeIn>

        {/* Quick Course Enrollment Bar */}
        <FadeIn delay={0.05}>
          <section className="glass-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px] text-primary-container">qr_code_scanner</span>
              <span>Enroll in a Class or Submit Today&apos;s Serial Number</span>
            </div>
            <form onSubmit={handleOpenCourse} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={courseInput}
                onChange={(e) => setCourseInput(e.target.value)}
                placeholder="Paste the course link shared by your teacher (or scan their QR code)"
                className="flex-1 px-4 py-3 rounded-xl bg-surface-container-low border border-border-neutral text-sm text-text-primary focus:bg-surface focus:outline-none focus:border-primary transition-all"
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={!courseInput.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#1A7488] hover:from-[#0B3A47] hover:to-[#0F4C5C] text-white text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shrink-0 shadow-xs"
              >
                Open Course
              </motion.button>
            </form>
          </section>
        </FadeIn>

        {/* Student Workspace Cards */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StaggerItem>
            <Link to="/student/attendance" className="block h-full group">
              <InteractiveCard
                spotlightColor="rgba(15, 76, 92, 0.12)"
                className="h-full rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/35 shadow-sm hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0F4C5C] to-[#1A7488] text-white flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[26px]">calendar_month</span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
                    Subject-Wise Attendance
                  </h2>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    See all your enrolled subjects, total classes held, days present/absent, overall percentage, and date-by-date lecture history.
                  </p>
                </div>
              </InteractiveCard>
            </Link>
          </StaggerItem>

          <StaggerItem>
            <Link to="/join" className="block h-full group">
              <InteractiveCard
                spotlightColor="rgba(232, 93, 67, 0.13)"
                className="h-full rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary-container/40 shadow-sm hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F06C52] to-[#E85D43] text-white flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[26px]">how_to_vote</span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary-container transition-colors">
                    Live Polls &amp; Quizzes
                  </h2>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Enter your teacher&apos;s 6-character classroom PIN to answer polls, word clouds, and live quizzes in real time.
                  </p>
                </div>
              </InteractiveCard>
            </Link>
          </StaggerItem>

          <StaggerItem>
            <Link to="/profile" className="block h-full group">
              <InteractiveCard
                spotlightColor="rgba(242, 165, 65, 0.14)"
                className="h-full rounded-2xl bg-surface p-6 border border-border-neutral hover:border-tertiary-container/60 shadow-sm hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F2A541] to-[#D98A1A] text-white flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[26px]">badge</span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-tertiary transition-colors">
                    My Student Profile
                  </h2>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    View your registered Roll Number, Department, Semester, and Batch ({user?.academicYear || '2025-26'}), or sign out safely.
                  </p>
                </div>
              </InteractiveCard>
            </Link>
          </StaggerItem>
        </StaggerGrid>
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
