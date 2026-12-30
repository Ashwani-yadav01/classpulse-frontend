import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { sessionService } from '../../services/sessionService';
import { Alert } from '../common/Alert';
import { FloatingShapesCanvas } from '../three/FloatingShapesCanvas';
import {
  FadeIn,
  InteractiveCard,
  PulseDot,
  StaggerGrid,
  StaggerItem,
} from '../motion/MotionPrimitives';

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
    <div className="w-full bg-warm-mesh min-h-[calc(100vh-68px)]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* 3D Animated Greeting Hero */}
        <FadeIn>
          <section className="relative rounded-3xl bg-stage-gradient text-white p-6 sm:p-9 shadow-xl overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <FloatingShapesCanvas theme="dark" shapeCount={6} className="absolute inset-0 z-0 opacity-85" />
            <div className="relative z-10 space-y-2.5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/15 text-[#AEEAE4] text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                <span className="material-symbols-outlined text-[15px]">school</span>
                Educator Workspace
              </span>
              <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
                Welcome back, <span className="text-gradient-coral">{user?.fullName || 'Professor'}</span>
              </h1>
              <p className="text-sm text-white/75 max-w-xl leading-relaxed">
                Manage your semester courses, generate enrollment QR codes, open daily attendance windows, or run live classroom polls and quizzes.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/teacher/attendance"
                  className="h-11 px-5 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-sm font-bold flex items-center gap-2 shadow-glow-coral transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
                  <span>Manage Attendance</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/teacher/dashboard"
                  className="h-11 px-5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-sm font-bold flex items-center gap-2 backdrop-blur-md transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">forum</span>
                  <span>Live Sessions</span>
                </Link>
              </motion.div>
            </div>
          </section>
        </FadeIn>

        {/* Teacher Action Cards */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StaggerItem>
            <Link to="/teacher/attendance" className="block h-full group">
              <InteractiveCard
                spotlightColor="rgba(15, 76, 92, 0.12)"
                className="h-full rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary/35 shadow-sm hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0F4C5C] to-[#1A7488] text-white flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[26px]">qr_code_2</span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
                    Courses &amp; Attendance
                  </h2>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Create semester subjects, share enrollment QR codes/links, open 24h attendance windows, review duplicate serial flags, and export Excel reports.
                  </p>
                </div>
              </InteractiveCard>
            </Link>
          </StaggerItem>

          <StaggerItem>
            <Link to="/teacher/dashboard" className="block h-full group">
              <InteractiveCard
                spotlightColor="rgba(232, 93, 67, 0.13)"
                className="h-full rounded-2xl bg-surface p-6 border border-border-neutral hover:border-primary-container/40 shadow-sm hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F06C52] to-[#E85D43] text-white flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[26px]">sensors</span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-primary-container transition-colors">
                    Live Classroom Decks
                  </h2>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Launch interactive polls, MCQ quizzes, word clouds, rankings, and brainstorming boards with instant 6-digit PIN &amp; QR projection.
                  </p>
                </div>
              </InteractiveCard>
            </Link>
          </StaggerItem>

          <StaggerItem>
            <Link to="/teacher/picker" className="block h-full group">
              <InteractiveCard
                spotlightColor="rgba(242, 165, 65, 0.14)"
                className="h-full rounded-2xl bg-surface p-6 border border-border-neutral hover:border-tertiary-container/60 shadow-sm hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F2A541] to-[#D98A1A] text-white flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[26px]">shuffle</span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-text-primary group-hover:text-tertiary transition-colors">
                    Quick Student Picker
                  </h2>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Fairly select students during lectures for cold-calling and classroom participation without repeating recent picks.
                  </p>
                </div>
              </InteractiveCard>
            </Link>
          </StaggerItem>
        </StaggerGrid>

        {/* Previous & Active Sessions */}
        <FadeIn className="space-y-4">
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
              className="text-xs font-bold text-primary hover:text-primary-container transition-colors flex items-center gap-1"
            >
              <span>Open Dashboard</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </Link>
          </div>

          {actionError && <Alert type="error" message={actionError} onClose={() => setActionError(null)} />}

          {recentSessions.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-surface border border-dashed border-border-neutral text-text-secondary text-sm">
              No classroom sessions yet. Head to{' '}
              <Link to="/teacher/dashboard" className="font-bold text-primary-container hover:underline">
                Live Sessions
              </Link>{' '}
              to launch your first room.
            </div>
          ) : (
            <div className="space-y-3">
              {recentSessions.map((sess) => {
                const isLive = sess.status === 'ACTIVE';
                return (
                  <motion.div
                    key={sess.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-2xl bg-surface p-5 shadow-sm border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isLive ? 'border-success/40 hover:border-success' : 'border-border-neutral hover:border-primary/35'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isLive
                              ? 'bg-[#ECFBF4] text-[#0A6345] border border-[#B3E8D3]'
                              : 'bg-surface-container text-text-secondary'
                          }`}
                        >
                          {isLive && <PulseDot color="#0E9A6A" size={6} />}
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
                          <span className="material-symbols-outlined text-[15px] text-primary">groups</span>
                          {sess.participantCount || 0} students
                        </span>
                        <span>•</span>
                        <span className="font-mono font-bold text-primary">PIN: {sess.joinCode}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/teacher/sessions/${sess.id}`)}
                        className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isLive ? 'co_present' : 'analytics'}
                        </span>
                        <span>{isLive ? 'Open Live' : 'View Deck'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClone(sess.id)}
                        className="h-10 px-3.5 rounded-xl bg-surface-container hover:bg-primary-fixed hover:text-primary text-text-primary text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">content_copy</span>
                        <span>Clone</span>
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === sess.id}
                        onClick={() => handleDelete(sess)}
                        className="h-10 px-3.5 rounded-xl bg-surface-container hover:bg-[#FEF1F1] text-error text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral disabled:opacity-50 cursor-pointer"
                        title="Delete session"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        <span>{deletingId === sess.id ? 'Deleting…' : 'Delete'}</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </FadeIn>
      </div>
    </div>
  );
};
