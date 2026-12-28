import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Footer = () => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  // The public landing page already includes its own full footer.
  if (location.pathname === '/' && !isAuthenticated) return null;

  const isTeacher = user?.role === 'TEACHER';

  return (
    <footer className="mt-auto border-t border-border-neutral bg-background-primary px-4 pt-5 pb-20 sm:px-6 md:pb-5 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 text-sm text-text-secondary sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary">
            <span className="material-symbols-outlined text-[18px]">sensors</span>
          </span>
          <span>© {new Date().getFullYear()} ClassPulse</span>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
          <Link to="/" className="hover:text-primary">Home</Link>
          {isAuthenticated && isTeacher && <Link to="/teacher" className="hover:text-primary">Teacher Portal</Link>}
          {isAuthenticated && !isTeacher && <Link to="/student/attendance" className="hover:text-primary">My Attendance</Link>}
          {isAuthenticated ? (
            <Link to="/profile" className="hover:text-primary">Profile</Link>
          ) : (
            <>
              <Link to="/login" className="hover:text-primary">Sign In</Link>
              <Link to="/register" className="hover:text-primary">Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
};
