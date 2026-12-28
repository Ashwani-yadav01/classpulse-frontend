import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { sessionService } from '../../services/sessionService';
import { Alert } from '../common/Alert';

export const TeacherLanding = ({ user }) => {
  const navigate = useNavigate();
  const { recentSessions, loadRecentSessions, deleteSession } = useTeacherAuth();
  const [actionError, setActionError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadRecentSessions();
  }, [loadRecentSessions]);

  const handleClone = async (sessionId) => {
    setActionError(null);
    try {
      const cloned = await sessionService.reuseSession(sessionId);
      navigate(`/teacher/sessions/${cloned.id}`);
    } catch (err) {
      setActionError(err.message || 'Failed to clone session.');
    }
  };

  const handleDelete = async (session) => {
    if (!window.confirm(`Delete session "${session.title}" and all its activities/responses? This cannot be undone.`)) {
      return;
    }
    setActionError(null);
    setDeletingId(session.id);
    try {
      await deleteSession(session.id);
    } catch (err) {
      setActionError(err.message || 'Failed to delete session.');
    } finally {
      setDeletingId(null);
    }
  };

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

        {/* Previous & Active Sessions */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-lg sm:text-xl font-bold text-text-primary">
                Your Classroom Sessions ({recentSessions.length})
              </h2>
              <p className="text-xs text-text-secondary">
                Resume live sessions, review previous decks, clone activities, or delete old sessions.
              </p>
            </div>
            <Link
              to="/teacher/dashboard"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              <span>Open Dashboard</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </Link>
          </div>

          {actionError && <Alert type="error" message={actionError} onClose={() => setActionError(null)} />}

          {recentSessions.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-surface border border-dashed border-border-neutral text-text-secondary text-sm">
              No classroom sessions yet. Head to{' '}
              <Link to="/teacher/dashboard" className="font-bold text-primary hover:underline">
                Live Sessions
              </Link>{' '}
              to launch your first room.
            </div>
          ) : (
            <div className="space-y-3">
              {recentSessions.map((sess) => {
                const isLive = sess.status === 'ACTIVE';
                return (
                  <div
                    key={sess.id}
                    className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            isLive
                              ? 'bg-success/10 text-success'
                              : 'bg-surface-container text-text-secondary'
                          }`}
                        >
                          {isLive && <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />}
                          {sess.status}
                        </span>
                        <h3 className="font-headline text-base font-bold text-text-primary truncate">
                          {sess.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-text-secondary flex-wrap">
                        <span>{new Date(sess.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">groups</span>
                          {sess.participantCount || 0} students
                        </span>
                        <span>•</span>
                        <span className="font-mono font-bold text-text-primary">PIN: {sess.joinCode}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/teacher/sessions/${sess.id}`)}
                        className="h-10 px-4 rounded-xl bg-primary-container hover:bg-secondary text-on-primary text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isLive ? 'co_present' : 'analytics'}
                        </span>
                        <span>{isLive ? 'Open Live' : 'View Deck'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClone(sess.id)}
                        className="h-10 px-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">content_copy</span>
                        <span>Clone</span>
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === sess.id}
                        onClick={() => handleDelete(sess)}
                        className="h-10 px-3.5 rounded-xl bg-surface-container hover:bg-error/10 text-error text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral disabled:opacity-50 cursor-pointer"
                        title="Delete session"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        <span>{deletingId === sess.id ? 'Deleting…' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
