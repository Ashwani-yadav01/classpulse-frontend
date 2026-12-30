import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { wsService } from '../../services/websocketService';
import { initialsFromName } from './PageShell';
import { PulseDot } from '../motion/MotionPrimitives';

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [isWsConnected, setIsWsConnected] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const unsub = wsService.onConnectionChange(setIsWsConnected);
    return () => unsub();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTeacher = isAuthenticated && user?.role === 'TEACHER';
  const isStudent = isAuthenticated && user?.role === 'STUDENT';
  const isPublicHero = location.pathname === '/' && !isAuthenticated;
  const darkHeader = isPublicHero && !scrolled;

  const isTeacherRoute =
    location.pathname.startsWith('/teacher') && !location.pathname.startsWith('/teacher/attendance');
  const isAttendanceRoute =
    location.pathname.startsWith('/teacher/attendance') ||
    location.pathname.startsWith('/attendance') ||
    location.pathname.startsWith('/student/attendance');
  const isPickerRoute = location.pathname === '/teacher/picker';
  const isStudentJoinRoute =
    location.pathname.startsWith('/student/sessions') || location.pathname === '/join';
  const isProfileRoute = location.pathname === '/profile';

  const getPageSubtitle = () => {
    if (location.pathname === '/') return 'Live Classroom Platform';
    if (isProfileRoute) return 'My Profile';
    if (isPickerRoute) return 'Quick Student Picker';
    if (location.pathname.startsWith('/student/attendance')) return 'My Attendance';
    if (location.pathname.startsWith('/teacher/attendance')) return 'Attendance Portal';
    if (location.pathname.startsWith('/attendance/')) return 'Course Attendance';
    if (location.pathname.startsWith('/teacher/sessions/')) return 'Live Session Deck';
    if (location.pathname.startsWith('/teacher')) return 'Teacher Portal';
    if (location.pathname.startsWith('/student')) return 'Live Participation';
    if (location.pathname === '/join') return 'Student Join';
    if (location.pathname === '/login') return 'Sign In';
    if (location.pathname === '/register') return 'Register';
    return 'Academic';
  };

  const roleLabel = isStudent ? 'Student' : 'Teacher';
  const avatar = initialsFromName(user?.fullName, 'CP');

  const navLinks = isAuthenticated
    ? [
        { to: '/', label: 'Home', active: location.pathname === '/' },
        ...(isTeacher
          ? [
              { to: '/teacher', label: 'Sessions', active: isTeacherRoute && !isPickerRoute },
              { to: '/teacher/attendance', label: 'Attendance', active: isAttendanceRoute },
              { to: '/teacher/picker', label: 'Quick Picker', active: isPickerRoute },
            ]
          : []),
        ...(isStudent
          ? [
              { to: '/student/attendance', label: 'My Attendance', active: isAttendanceRoute },
              { to: '/join', label: 'Join Session', active: isStudentJoinRoute },
            ]
          : []),
      ]
    : [];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 w-full z-40 transition-all duration-300 ${
          darkHeader
            ? 'bg-[#071D24]/85 backdrop-blur-xl border-b border-white/10'
            : scrolled
            ? 'bg-background-primary/92 backdrop-blur-xl border-b border-border-neutral shadow-[0_6px_24px_-12px_rgba(7,29,36,0.18)]'
            : 'bg-background-primary/88 backdrop-blur-lg border-b border-border-neutral/70'
        }`}
      >
        <div className="h-[68px] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center justify-between gap-3 w-full">
          {/* Left: Brand & Back */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {location.pathname !== '/' && (
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                aria-label="Go back"
                onClick={() => navigate(location.key !== 'default' ? -1 : '/')}
                className="w-9 h-9 flex items-center justify-center text-text-primary rounded-xl hover:bg-primary-fixed hover:text-primary transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back_ios_new</span>
              </motion.button>
            )}
            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0 group">
              <motion.div
                whileHover={{ scale: 1.08, rotate: -3 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F06C52] via-[#E85D43] to-[#F2A541] text-white flex items-center justify-center shadow-[0_4px_14px_-2px_rgba(232,93,67,0.45)] shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">sensors</span>
              </motion.div>
              <div className="flex flex-col min-w-0">
                <span
                  className={`font-headline text-lg sm:text-xl font-extrabold tracking-tight leading-none truncate transition-colors ${
                    darkHeader ? 'text-white' : 'text-text-primary group-hover:text-primary'
                  }`}
                >
                  ClassPulse
                </span>
                <span
                  className={`text-[11px] font-medium truncate mt-0.5 hidden sm:block transition-colors ${
                    darkHeader ? 'text-white/60' : 'text-text-secondary'
                  }`}
                >
                  {getPageSubtitle()}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation with animated layoutId pill */}
          {navLinks.length > 0 && (
            <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-surface-container/70 border border-border-neutral/70 text-sm font-semibold">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-3.5 py-1.5 rounded-lg transition-colors ${
                    item.active ? 'text-primary font-bold' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {item.active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-xs border border-border-neutral/60 -z-0"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              ))}
            </nav>
          )}

          {/* Public landing anchor shortcuts */}
          {isPublicHero && (
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
              <a
                href="#activities"
                className={
                  darkHeader
                    ? '!text-white/85 hover:!text-white transition-colors'
                    : '!text-text-secondary hover:!text-primary transition-colors'
                }
              >
                Activities
              </a>
              <a
                href="#how-it-works"
                className={
                  darkHeader
                    ? '!text-white/85 hover:!text-white transition-colors'
                    : '!text-text-secondary hover:!text-primary transition-colors'
                }
              >
                How It Works
              </a>
              <Link
                to="/join"
                className={
                  darkHeader
                    ? '!text-[#FFB39E] hover:!text-white transition-colors'
                    : '!text-primary-container hover:!text-secondary transition-colors'
                }
              >
                Join with PIN
              </Link>
            </nav>
          )}

          {/* Right: Actions, Sync, Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {isWsConnected && (
              <span className="hidden lg:inline-flex items-center gap-2 text-xs font-semibold text-success bg-success/10 px-3 py-1.5 rounded-full border border-success/25">
                <PulseDot color="#0E9A6A" size={7} />
                Sync Active
              </span>
            )}

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed text-primary text-xs font-bold border border-primary-fixed-dim">
                  <span className="material-symbols-outlined text-[14px]">
                    {isStudent ? 'person' : 'school'}
                  </span>
                  <span>{roleLabel}</span>
                </span>
                <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}>
                  <Link
                    to="/profile"
                    title="View profile"
                    aria-label="View profile"
                    className={`w-9 h-9 rounded-full bg-gradient-to-br from-[#0F4C5C] to-[#1A7488] text-white text-xs font-bold flex items-center justify-center shadow-sm transition-all ${
                      isProfileRoute
                        ? 'ring-2 ring-primary-container ring-offset-2'
                        : 'ring-2 ring-primary/15 hover:ring-primary-container/50'
                    }`}
                  >
                    {avatar}
                  </Link>
                </motion.div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className={`h-9 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1 ${
                    darkHeader
                      ? 'bg-white/10 text-white border border-white/15 hover:bg-white/20'
                      : 'bg-surface-container text-primary hover:bg-primary-fixed border border-border-neutral'
                  }`}
                >
                  <span>Sign In</span>
                </Link>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                  <Link
                    to="/register"
                    className="h-9 px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-xs sm:text-sm font-bold shadow-[0_4px_14px_-3px_rgba(232,93,67,0.45)] transition-all flex items-center gap-1"
                  >
                    <span>Sign Up</span>
                  </Link>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Dock (< 768px) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background-primary/95 backdrop-blur-xl border-t border-border-neutral h-16 flex items-center justify-around px-2 pb-safe md:hidden shadow-[0_-4px_20px_-8px_rgba(7,29,36,0.12)]">
        {isAuthenticated && (
          <Link
            to="/"
            className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
              location.pathname === '/' ? 'text-primary-container font-bold' : 'text-text-secondary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">dashboard</span>
            <span className="text-[11px] font-medium mt-0.5">Home</span>
          </Link>
        )}

        {isTeacher && (
          <>
            <Link
              to="/teacher"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                isTeacherRoute && !isPickerRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">forum</span>
              <span className="text-[11px] font-medium mt-0.5">Sessions</span>
            </Link>
            <Link
              to="/teacher/attendance"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                isAttendanceRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">how_to_reg</span>
              <span className="text-[11px] font-medium mt-0.5">Attendance</span>
            </Link>
            <Link
              to="/teacher/picker"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                isPickerRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">shuffle</span>
              <span className="text-[11px] font-medium mt-0.5">Picker</span>
            </Link>
          </>
        )}

        {isStudent && (
          <>
            <Link
              to="/student/attendance"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                isAttendanceRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">how_to_reg</span>
              <span className="text-[11px] font-medium mt-0.5">Attendance</span>
            </Link>
            <Link
              to="/join"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                isStudentJoinRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">qr_code_scanner</span>
              <span className="text-[11px] font-medium mt-0.5">Join</span>
            </Link>
          </>
        )}

        {!isAuthenticated && (
          <>
            <Link
              to="/join"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                location.pathname === '/join' ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">pin</span>
              <span className="text-[11px] font-medium mt-0.5">Join</span>
            </Link>
            <Link
              to="/login"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                location.pathname === '/login' ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">login</span>
              <span className="text-[11px] font-medium mt-0.5">Sign In</span>
            </Link>
            <Link
              to="/register"
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
                location.pathname === '/register' ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">person_add</span>
              <span className="text-[11px] font-medium mt-0.5">Sign Up</span>
            </Link>
          </>
        )}

        {isAuthenticated && (
          <Link
            to="/profile"
            className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-colors ${
              isProfileRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">person</span>
            <span className="text-[11px] font-medium mt-0.5">Profile</span>
          </Link>
        )}
      </nav>
    </>
  );
};
