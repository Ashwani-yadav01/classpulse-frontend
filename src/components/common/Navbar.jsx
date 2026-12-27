import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { wsService } from '../../services/websocketService';
import { initialsFromName } from './PageShell';

export const Navbar = () => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [isWsConnected, setIsWsConnected] = useState(false);

  useEffect(() => {
    const unsub = wsService.onConnectionChange(setIsWsConnected);
    return () => unsub();
  }, []);

  const isTeacher = isAuthenticated && user?.role === 'TEACHER';
  const isStudent = isAuthenticated && user?.role === 'STUDENT';

  const isTeacherRoute = location.pathname.startsWith('/teacher') && !location.pathname.startsWith('/teacher/attendance');
  const isAttendanceRoute = location.pathname.startsWith('/teacher/attendance') || location.pathname.startsWith('/attendance') || location.pathname.startsWith('/student/attendance');
  const isPickerRoute = location.pathname === '/teacher/picker';
  const isStudentJoinRoute = location.pathname.startsWith('/student/sessions') || location.pathname === '/join';
  const isProfileRoute = location.pathname === '/profile';
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';

  const getPageSubtitle = () => {
    if (location.pathname === '/') return 'Academic Platform';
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

  return (
    <>
      <header className="fixed top-0 left-0 right-0 w-full z-40 bg-background-primary/95 backdrop-blur-md border-b border-border-neutral">
        <div className="h-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex items-center justify-between gap-3 w-full">
          {/* Left: Brand & Back */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {location.pathname !== '/' && (
              <button
                type="button"
                aria-label="Go back"
                onClick={() => window.history.back()}
                className="w-9 h-9 flex items-center justify-center text-text-primary rounded-lg hover:bg-surface-container transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back_ios_new</span>
              </button>
            )}
            <Link to="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
              <img
                alt="ClassPulse Logo"
                className="h-8 w-auto object-contain shrink-0"
                src="https://lh3.googleusercontent.com/aida/ALJJyrC2YjCP-W2Z-yOEJuQRn4ys_NSVbiD03C5EWa4knYaQSM61vH9G7y3unQXVrDLNRomm9li6NbWin9HREA_wVZJPMitZbdGqU4SDyLq4pYPXNXcDC_Q_cptELPGEWn1dSsKqJrQeFXiEa1A594b0eWzKq61PFTOElntbZ0Ny74bHMsO3PBoB8lObyyHRm4tmTbS7kHU5kVlbDk1l3RP9YH6lL4ipgQkadiSrYhdhodzC"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fallback = document.getElementById('navbar-brand-icon');
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div
                id="navbar-brand-icon"
                className="w-8 h-8 rounded-xl bg-primary-container text-on-primary hidden items-center justify-center shadow-xs shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">sensors</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-lg sm:text-xl font-bold tracking-tight text-text-primary leading-none truncate">
                  ClassPulse
                </span>
                <span className="text-[11px] font-medium text-text-secondary truncate mt-0.5 hidden xs:block">
                  {getPageSubtitle()}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links (Strictly Role-Based) */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            <Link
              to="/"
              className={`px-3.5 py-2 rounded-lg transition-colors ${
                location.pathname === '/'
                  ? 'text-primary-container font-bold bg-surface-container-low'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
              }`}
            >
              Home
            </Link>

            {isTeacher && (
              <>
                <Link
                  to="/teacher"
                  className={`px-3.5 py-2 rounded-lg transition-colors ${
                    isTeacherRoute && !isPickerRoute
                      ? 'text-primary-container font-bold bg-surface-container-low'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
                  }`}
                >
                  Teacher Portal
                </Link>
                <Link
                  to="/teacher/attendance"
                  className={`px-3.5 py-2 rounded-lg transition-colors ${
                    isAttendanceRoute
                      ? 'text-primary-container font-bold bg-surface-container-low'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
                  }`}
                >
                  Attendance
                </Link>
                <Link
                  to="/teacher/picker"
                  className={`px-3.5 py-2 rounded-lg transition-colors ${
                    isPickerRoute
                      ? 'text-primary-container font-bold bg-surface-container-low'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
                  }`}
                >
                  Quick Picker
                </Link>
              </>
            )}

            {isStudent && (
              <>
                <Link
                  to="/student/attendance"
                  className={`px-3.5 py-2 rounded-lg transition-colors ${
                    isAttendanceRoute
                      ? 'text-primary-container font-bold bg-surface-container-low'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
                  }`}
                >
                  My Attendance
                </Link>
                <Link
                  to="/join"
                  className={`px-3.5 py-2 rounded-lg transition-colors ${
                    isStudentJoinRoute
                      ? 'text-primary-container font-bold bg-surface-container-low'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
                  }`}
                >
                  Student Join
                </Link>
              </>
            )}

            {!isAuthenticated && (
              <Link
                to="/join"
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  isStudentJoinRoute
                    ? 'text-primary-container font-bold bg-surface-container-low'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-container-low'
                }`}
              >
                Student Join
              </Link>
            )}
          </nav>

          {/* Right: Actions, Sync, Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isWsConnected && (
              <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/20">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                Sync Active
              </span>
            )}

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container text-primary-container text-xs font-semibold">
                  <span className="material-symbols-outlined text-[15px]">
                    {isStudent ? 'person' : 'school'}
                  </span>
                  <span>{roleLabel}</span>
                </span>
                <Link
                  to="/profile"
                  title="View profile"
                  aria-label="View profile"
                  className={`w-9 h-9 rounded-full bg-primary-container text-on-primary text-xs font-bold flex items-center justify-center hover:opacity-90 transition-opacity ${
                    isProfileRoute ? 'ring-2 ring-primary ring-offset-2' : 'ring-2 ring-primary-container/20'
                  }`}
                >
                  {avatar}
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  state={{ role: 'TEACHER' }}
                  className="h-9 px-3 sm:px-4 rounded-lg bg-surface-container text-primary-container text-xs sm:text-sm font-semibold hover:bg-surface-container-high transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">school</span>
                  <span>Teacher</span>
                </Link>
                {!isAuthRoute && (
                  <Link
                    to="/login"
                    className="h-9 px-3 rounded-lg bg-primary-container hover:bg-secondary text-on-primary text-xs sm:text-sm font-bold shadow-xs transition-colors flex items-center gap-1"
                  >
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Dock (< 768px) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background-primary/95 backdrop-blur-md border-t border-border-neutral h-16 flex items-center justify-around px-2 pb-safe md:hidden">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            location.pathname === '/' ? 'text-primary-container font-bold' : 'text-text-secondary'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">dashboard</span>
          <span className="text-[11px] font-medium mt-0.5">Home</span>
        </Link>

        {isTeacher && (
          <>
            <Link
              to="/teacher"
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isTeacherRoute && !isPickerRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">forum</span>
              <span className="text-[11px] font-medium mt-0.5">Sessions</span>
            </Link>
            <Link
              to="/teacher/attendance"
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isAttendanceRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">how_to_reg</span>
              <span className="text-[11px] font-medium mt-0.5">Attendance</span>
            </Link>
            <Link
              to="/teacher/picker"
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isPickerRoute ? 'text-primary-container font-bold' : 'text-text-secondary hover:text-text-primary'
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
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isAttendanceRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">how_to_reg</span>
              <span className="text-[11px] font-medium mt-0.5">Attendance</span>
            </Link>
            <Link
              to="/join"
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                isStudentJoinRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">qr_code_scanner</span>
              <span className="text-[11px] font-medium mt-0.5">Join</span>
            </Link>
          </>
        )}

        {!isAuthenticated && (
          <Link
            to="/join"
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
              isStudentJoinRoute ? 'text-primary-container font-bold' : 'text-text-secondary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">qr_code_scanner</span>
            <span className="text-[11px] font-medium mt-0.5">Join</span>
          </Link>
        )}

        <Link
          to={isAuthenticated ? '/profile' : '/login'}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            (isAuthenticated ? isProfileRoute : isAuthRoute) ? 'text-primary-container font-bold' : 'text-text-secondary'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">person</span>
          <span className="text-[11px] font-medium mt-0.5">{isAuthenticated ? 'Profile' : 'Sign In'}</span>
        </Link>
      </nav>
    </>
  );
};
