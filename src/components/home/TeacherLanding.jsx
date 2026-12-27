import React from 'react';
import { Link } from 'react-router-dom';

export const TeacherLanding = ({ user }) => {
  return (
    <div className="w-full bg-background-primary min-h-[calc(100vh-64px)]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Greeting Header */}
        <section className="rounded-2xl bg-surface border border-border-neutral p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-primary text-xs font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[15px]">school</span>
              Educator Workspace
            </span>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
              Welcome back, {user?.fullName || 'Professor'}
            </h1>
            <p className="text-sm text-text-secondary max-w-xl">
              Manage your semester courses, generate enrollment QR codes, open daily attendance windows, or run live classroom polls and quizzes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/teacher/attendance"
              className="h-11 px-5 rounded-xl bg-primary-container hover:bg-secondary text-on-primary text-sm font-bold flex items-center gap-2 shadow-xs transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
              <span>Manage Attendance</span>
            </Link>
            <Link
              to="/teacher/dashboard"
              className="h-11 px-5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-border-neutral text-text-primary text-sm font-bold flex items-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">forum</span>
              <span>Live Sessions</span>
            </Link>
          </div>
        </section>

        {/* Teacher Action Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to="/teacher/attendance"
            className="rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/50 hover:shadow-md transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]">qr_code_2</span>
            </div>
            <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
              Courses &amp; Attendance
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Create semester subjects, share enrollment QR codes/links, open 24h attendance windows, review duplicate serial flags, and export Excel reports.
            </p>
          </Link>

          <Link
            to="/teacher/dashboard"
            className="rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/50 hover:shadow-md transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]">sensors</span>
            </div>
            <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
              Live Classroom Decks
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Launch interactive polls, MCQ quizzes, word clouds, rankings, and brainstorming boards with instant 6-digit PIN &amp; QR projection.
            </p>
          </Link>

          <Link
            to="/teacher/picker"
            className="rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/50 hover:shadow-md transition-all space-y-3 group"
          >
            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]">shuffle</span>
            </div>
            <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
              Quick Student Picker
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Fairly select students during lectures for cold-calling and classroom participation without repeating recent picks.
            </p>
          </Link>
        </section>
      </div>
    </div>
  );
};
