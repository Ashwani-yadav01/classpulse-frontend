import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTeacherAuth } from '../context/TeacherAuthContext';
import { useAuth } from '../context/AuthContext';
import { sessionService } from '../services/sessionService';
import { Alert } from '../components/common/Alert';
import { QrModal } from '../components/common/QrModal';
import {
  FadeIn,
  InteractiveCard,
  PulseDot,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

export const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    recentSessions,
    loadRecentSessions,
    createSession,
    closeSession,
    deleteSession,
    error: authError,
  } = useTeacherAuth();

  const [title, setTitle] = useState('');
  const [formatMode, setFormatMode] = useState('Lecture');
  const [durationHours] = useState(24);
  const [selectedQrSession, setSelectedQrSession] = useState(null);
  const [formError, setFormError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);

  useEffect(() => {
    loadRecentSessions();
  }, [loadRecentSessions]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a session title.');
      return;
    }

    setFormError(null);
    setCreating(true);
    try {
      const fullTitle = formatMode ? `${title.trim()} [${formatMode}]` : title.trim();
      const created = await createSession({
        title: fullTitle,
        durationHours: Number(durationHours) || 24,
      });
      navigate(`/teacher/sessions/${created.id}`);
    } catch (err) {
      setFormError(err.message || 'Failed to create session. Please check your network or teacher credentials.');
    } finally {
      setCreating(false);
    }
  };

  const handleReuse = async (sessionId) => {
    setFormError(null);
    try {
      const cloned = await sessionService.reuseSession(sessionId);
      navigate(`/teacher/sessions/${cloned.id}`);
    } catch (err) {
      setFormError(err.message || 'Failed to reuse session.');
    }
  };

  const handleCopyCode = (pin) => {
    navigator.clipboard.writeText(pin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleDeleteSession = async (sess) => {
    if (!window.confirm(`Delete session "${sess.title}" and all its activities/responses? This cannot be undone.`)) {
      return;
    }
    setFormError(null);
    try {
      await deleteSession(sess.id);
    } catch (err) {
      setFormError(err.message || 'Failed to delete session.');
    }
  };

  const activeSession = recentSessions.find((s) => s.status === 'ACTIVE') || null;
  const completedSessions = recentSessions.filter((s) => s.status !== 'ACTIVE');
  const totalSessionsCount = recentSessions.length;
  const activeSessionsCount = activeSession ? 1 : 0;
  const totalParticipantsCount = recentSessions.reduce((acc, s) => acc + (s.participantCount || 0), 0);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="w-full bg-warm-mesh min-h-[calc(100vh-68px)]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* 1. Header Greeting & Actions */}
        <FadeIn className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-neutral/80">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-primary text-xs font-bold">
                <span className="material-symbols-outlined text-[15px]">calendar_month</span>
                <span>{formattedDate} • Academic Session</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A6345] bg-[#ECFBF4] px-2.5 py-1 rounded-full border border-[#B3E8D3]">
                <PulseDot color="#0E9A6A" size={6} />
                Sync Active
              </span>
            </div>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
              Good day, <span className="text-gradient-teal">{user?.fullName || 'Professor'}</span>
            </h1>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="self-start sm:self-auto h-11 px-5 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white font-bold text-sm flex items-center gap-2 shadow-glow-coral transition-all cursor-pointer"
            onClick={() => document.getElementById('quick-create-section')?.scrollIntoView({ behavior: 'smooth' })}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Session</span>
          </motion.button>
        </FadeIn>

        {formError && <Alert type="error" message={formError} onClose={() => setFormError(null)} />}
        {authError && <Alert type="error" message={authError} />}

        {/* 2. Metrics Bento Stat Grid */}
        <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StaggerItem>
            <InteractiveCard
              spotlightColor="rgba(15, 76, 92, 0.1)"
              className="h-full rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2"
            >
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-bold uppercase tracking-wider">Total Sessions</span>
                <div className="w-9 h-9 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[19px]">class</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-3xl font-extrabold text-primary tabular-nums">
                  {totalSessionsCount}
                </span>
                <span className="text-xs font-semibold text-success">total</span>
              </div>
              <span className="text-xs text-text-secondary block">
                {completedSessions.length} archived
              </span>
            </InteractiveCard>
          </StaggerItem>

          <StaggerItem>
            <InteractiveCard
              spotlightColor="rgba(14, 154, 106, 0.12)"
              className="h-full rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2"
            >
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-bold uppercase tracking-wider">Active Now</span>
                <div className="w-9 h-9 rounded-xl bg-[#ECFBF4] flex items-center justify-center text-success">
                  <span className="material-symbols-outlined text-[19px]">sensors</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-3xl font-extrabold text-text-primary tabular-nums">
                  {activeSessionsCount}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#ECFBF4] text-[#0A6345] text-xs font-bold">
                  <PulseDot color="#0E9A6A" size={6} />
                  Live
                </span>
              </div>
              <span className="text-xs text-text-secondary block truncate">
                {activeSession ? activeSession.title : 'Ready to launch'}
              </span>
            </InteractiveCard>
          </StaggerItem>

          <StaggerItem>
            <InteractiveCard
              spotlightColor="rgba(232, 93, 67, 0.12)"
              className="h-full rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2"
            >
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-bold uppercase tracking-wider">Avg Engagement</span>
                <div className="w-9 h-9 rounded-xl bg-secondary-fixed flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[19px]">trending_up</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-3xl font-extrabold text-primary-container tabular-nums">92%</span>
                <span className="text-xs font-bold text-success">High</span>
              </div>
              <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '92%' }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-gradient-to-r from-[#0F4C5C] via-[#2EC4B6] to-[#E85D43] h-full rounded-full"
                />
              </div>
            </InteractiveCard>
          </StaggerItem>

          <StaggerItem>
            <InteractiveCard
              spotlightColor="rgba(242, 165, 65, 0.14)"
              className="h-full rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2"
            >
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-[11px] font-bold uppercase tracking-wider">Students Reached</span>
                <div className="w-9 h-9 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined text-[19px]">groups</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-3xl font-extrabold text-text-primary tabular-nums">
                  {totalParticipantsCount}
                </span>
                <span className="text-xs font-semibold text-text-secondary">enrolled</span>
              </div>
              <span className="text-xs font-bold text-success block">98.4% attendance</span>
            </InteractiveCard>
          </StaggerItem>
        </StaggerGrid>

        {/* 3. Main Dashboard Body */}
        <div className="space-y-6">
          {/* Active Live Session Card */}
          {activeSession && (
            <FadeIn>
              <section className="rounded-3xl bg-stage-gradient text-white p-6 sm:p-7 shadow-xl relative overflow-hidden space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[#9DF0CE] text-xs font-bold">
                      <PulseDot color="#2EC4B6" size={7} />
                      LIVE CLASSROOM
                    </span>
                    <h2 className="font-headline text-xl sm:text-2xl font-extrabold text-white truncate">
                      {activeSession.title}
                    </h2>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    className="shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 transition-colors text-white border border-white/20 cursor-pointer"
                    onClick={() => handleCopyCode(activeSession.joinCode)}
                    type="button"
                    title="Copy PIN"
                  >
                    <span className="font-mono text-sm font-extrabold tracking-widest text-[#FFD18E]">
                      {activeSession.joinCode}
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      {copiedPin ? 'check' : 'content_copy'}
                    </span>
                  </motion.button>
                </div>

                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-white/15">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-[#FF997A] shrink-0">
                      <span className="material-symbols-outlined text-[20px]">how_to_vote</span>
                    </div>
                    <div>
                      <span className="text-xs text-white/65 block">Session Status</span>
                      <span className="text-sm font-bold text-white">Ready for Live Activities</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 text-white text-xs font-bold border border-white/15">
                      <span className="material-symbols-outlined text-[15px] text-[#2EC4B6]">person</span>
                      <span>{activeSession.participantCount || 0} students joined</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedQrSession(activeSession)}
                      className="h-9 px-3.5 rounded-xl bg-white text-primary text-xs font-bold flex items-center gap-1.5 hover:bg-primary-fixed transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                      <span>Project QR</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 h-12 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-glow-coral transition-all cursor-pointer"
                    onClick={() => navigate(`/teacher/sessions/${activeSession.id}`)}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">co_present</span>
                    <span>Open Live Session Deck</span>
                  </motion.button>
                  <button
                    className="h-12 px-4 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white border border-white/15 transition-colors cursor-pointer"
                    onClick={() => closeSession(activeSession.id)}
                    title="End Live Session"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">stop_circle</span>
                  </button>
                  <button
                    className="h-12 px-4 rounded-xl bg-white/10 hover:bg-[#D64545]/30 text-[#FFB5B5] flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
                    onClick={() => handleDeleteSession(activeSession)}
                    title="Delete Session"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">delete</span>
                  </button>
                </div>
              </section>
            </FadeIn>
          )}

          {/* Quick Create Classroom Session Card */}
          <FadeIn>
            <section
              className="rounded-3xl bg-surface p-6 sm:p-8 shadow-sm border border-border-neutral space-y-5"
              id="quick-create-section"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0F4C5C] to-[#1A7488] flex items-center justify-center text-white shadow-xs">
                  <span className="material-symbols-outlined text-[22px]">add_circle</span>
                </div>
                <div>
                  <h2 className="font-headline text-lg sm:text-xl font-bold text-text-primary">
                    Create New Session
                  </h2>
                  <p className="text-xs text-text-secondary">Instant interactive room generation with PIN &amp; QR</p>
                </div>
              </div>

              <form className="space-y-5" onSubmit={handleCreate}>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-secondary uppercase tracking-wider" htmlFor="session-title">
                    Session Title *
                  </label>
                  <input
                    className="w-full h-12 px-4 rounded-xl bg-surface-container-low border border-border-neutral text-text-primary placeholder:text-text-secondary/55 focus:bg-surface focus:outline-none focus:border-primary transition-all text-sm"
                    id="session-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Physics 201 • Wave Mechanics & Midterm Review"
                    required
                    type="text"
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Format Mode</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-surface-container border border-border-neutral">
                    {['Lecture', 'Seminar', 'Lab', 'Workshop'].map((mode) => {
                      const isSelected = formatMode === mode;
                      return (
                        <button
                          key={mode}
                          className={`relative py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            isSelected ? 'text-white' : 'text-text-secondary hover:text-text-primary'
                          }`}
                          onClick={() => setFormatMode(mode)}
                          type="button"
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="format-mode-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F4C5C] to-[#1A7488] shadow-xs"
                            />
                          )}
                          <span className="relative z-10">{mode}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-glow-coral transition-all disabled:opacity-50 cursor-pointer"
                  disabled={creating}
                  type="submit"
                >
                  <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                  <span>{creating ? 'Launching Room...' : 'Launch Session Now'}</span>
                </motion.button>
              </form>
            </section>
          </FadeIn>

          {/* Previous Classroom Sessions Archive */}
          <FadeIn className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg sm:text-xl font-bold text-text-primary">
                Previous Classroom Sessions
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-surface-container text-text-secondary">
                {completedSessions.length} saved
              </span>
            </div>

            {completedSessions.length === 0 && !activeSession ? (
              <div className="p-10 text-center rounded-2xl bg-surface border border-dashed border-border-neutral text-text-secondary text-sm">
                No previous classroom sessions recorded. Create your first session above!
              </div>
            ) : (
              <div className="space-y-3">
                {completedSessions.map((sess) => (
                  <motion.div
                    key={sess.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral hover:border-primary/35 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="font-headline text-base font-bold text-text-primary truncate">
                        {sess.title}
                      </h3>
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
                        className="h-10 px-4 rounded-xl bg-surface-container hover:bg-primary-fixed text-text-primary hover:text-primary text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral cursor-pointer"
                        onClick={() => navigate(`/teacher/sessions/${sess.id}`)}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[16px] text-primary-container">analytics</span>
                        <span>View Deck</span>
                      </button>
                      <button
                        className="h-10 px-4 rounded-xl bg-surface-container hover:bg-primary-fixed text-text-primary hover:text-primary text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral cursor-pointer"
                        onClick={() => handleReuse(sess.id)}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[16px]">content_copy</span>
                        <span>Clone</span>
                      </button>
                      <button
                        className="h-10 px-3.5 rounded-xl bg-surface-container hover:bg-[#FEF1F1] text-error text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral cursor-pointer"
                        onClick={() => handleDeleteSession(sess)}
                        title="Delete Session"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        <span>Delete</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </FadeIn>
        </div>
      </div>

      {/* Projection QR Modal */}
      {selectedQrSession && (
        <QrModal
          isOpen={Boolean(selectedQrSession)}
          onClose={() => setSelectedQrSession(null)}
          session={selectedQrSession}
        />
      )}
    </div>
  );
};
