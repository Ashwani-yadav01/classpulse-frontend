import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTeacherAuth } from '../context/TeacherAuthContext';
import { useAuth } from '../context/AuthContext';
import { sessionService } from '../services/sessionService';
import { Alert } from '../components/common/Alert';
import { QrModal } from '../components/common/QrModal';
import { QuickStudentPickerModal } from '../components/tools/QuickStudentPickerModal';

export const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    recentSessions,
    loadRecentSessions,
    createSession,
    closeSession,
    loading,
    error: authError,
  } = useTeacherAuth();

  const [title, setTitle] = useState('');
  const [formatMode, setFormatMode] = useState('Lecture');
  const [durationHours, setDurationHours] = useState(24);
  const [selectedQrSession, setSelectedQrSession] = useState(null);
  const [showQuickPicker, setShowQuickPicker] = useState(false);
  const [formError, setFormError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);

  // Student picker micro-interaction
  const roster = [
    'Maya S.', 'Liam K.', 'Sophia R.', 'Ethan D.',
    'Chloe T.', 'Marcus W.', 'Nia P.', 'Lucas B.', 'Amara J.'
  ];
  const [selectedStudent, setSelectedStudent] = useState('Liam K.');
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    loadRecentSessions();
  }, [loadRecentSessions]);

  const rollStudent = () => {
    if (rolling) return;
    setRolling(true);
    let cycles = 0;
    const interval = setInterval(() => {
      const tempPick = roster[Math.floor(Math.random() * roster.length)];
      setSelectedStudent(tempPick);
      cycles++;
      if (cycles > 10) {
        clearInterval(interval);
        const finalPick = roster[Math.floor(Math.random() * roster.length)];
        setSelectedStudent(finalPick);
        setRolling(false);
      }
    }, 60);
  };

  const resetStudent = () => {
    setSelectedStudent('— Ready —');
  };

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
    <div className="w-full bg-background-primary min-h-[calc(100vh-64px)]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">

        {/* 1. Header Greeting & Actions */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border-neutral/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-surface-container text-text-secondary text-xs font-semibold">
                <span className="material-symbols-outlined text-[15px] text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
                  calendar_month
                </span>
                <span>{formattedDate} • Academic Session</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2.5 py-0.5 rounded-full border border-success/20">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                Sync Active
              </span>
            </div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-text-primary">
              Good day, {user?.fullName || 'Professor'}
            </h1>
          </div>

          <button
            className="self-start sm:self-auto h-11 px-5 rounded-xl bg-primary-container hover:bg-secondary text-on-primary font-bold text-sm flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"
            onClick={() => document.getElementById('quick-create-section')?.scrollIntoView({ behavior: 'smooth' })}
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Session</span>
          </button>
        </section>

        {formError && <Alert type="error" message={formError} onClose={() => setFormError(null)} />}
        {authError && <Alert type="error" message={authError} />}

        {/* 2. Metrics Bento Stat Grid (2x2 on mobile, 4-col on desktop) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stat 1 */}
          <div className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2">
            <div className="flex items-center justify-between text-text-secondary">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Sessions</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[18px]">class</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
                {totalSessionsCount}
              </span>
              <span className="text-xs font-semibold text-success">active</span>
            </div>
            <span className="text-xs text-text-secondary block">
              {completedSessions.length} archived
            </span>
          </div>

          {/* Stat 2 */}
          <div className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2">
            <div className="flex items-center justify-between text-text-secondary">
              <span className="text-xs font-semibold uppercase tracking-wider">Active Now</span>
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center text-success">
                <span className="material-symbols-outlined text-[18px]">sensors</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
                {activeSessionsCount}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/10 text-success text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-ping" />
                Live
              </span>
            </div>
            <span className="text-xs text-text-secondary block truncate">
              {activeSession ? activeSession.title : 'Ready to launch'}
            </span>
          </div>

          {/* Stat 3 */}
          <div className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2">
            <div className="flex items-center justify-between text-text-secondary">
              <span className="text-xs font-semibold uppercase tracking-wider">Avg Engagement</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[18px]">trending_up</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">92%</span>
              <span className="text-xs font-semibold text-success">High</span>
            </div>
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary-container h-full rounded-full" style={{ width: '92%' }} />
            </div>
          </div>

          {/* Stat 4 */}
          <div className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral space-y-2">
            <div className="flex items-center justify-between text-text-secondary">
              <span className="text-xs font-semibold uppercase tracking-wider">Students Reached</span>
              <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[18px]">groups</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
                {totalParticipantsCount}
              </span>
              <span className="text-xs font-semibold text-text-secondary">enrolled</span>
            </div>
            <span className="text-xs font-semibold text-success block">98.4% attendance</span>
          </div>
        </section>

        {/* 3. Main Dashboard Body: 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Left Column (8 cols on desktop): Active Session, Create Form, Recent Sessions */}
          <div className="lg:col-span-8 min-w-0 space-y-6">

            {/* Active Live Session Card (Hero status) */}
            {activeSession && (
              <section className="rounded-2xl bg-surface p-6 shadow-sm border-2 border-primary/30 relative overflow-hidden space-y-4">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary-container" />
                <div className="flex items-start justify-between gap-3 pt-1">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success/10 text-success text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                        LIVE CLASSROOM
                      </span>
                      <span className="text-xs text-text-secondary">PIN:</span>
                    </div>
                    <h2 className="font-headline text-xl sm:text-2xl font-bold text-text-primary truncate">
                      {activeSession.title}
                    </h2>
                  </div>
                  <button
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-text-primary border border-border-neutral"
                    onClick={() => handleCopyCode(activeSession.joinCode)}
                    type="button"
                    title="Copy PIN"
                  >
                    <span className="text-sm font-bold tracking-widest text-primary-container">
                      {activeSession.joinCode}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-text-secondary">
                      {copiedPin ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-border-neutral">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-primary-container shadow-xs shrink-0">
                      <span className="material-symbols-outlined text-[20px]">how_to_vote</span>
                    </div>
                    <div>
                      <span className="text-xs text-text-secondary block">Session Status</span>
                      <span className="text-sm font-semibold text-text-primary">Ready for Live Activities</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface text-text-primary text-xs font-bold border border-border-neutral shadow-xs">
                      <span className="material-symbols-outlined text-[15px] text-success">person</span>
                      <span>{activeSession.participantCount || 0} students joined</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedQrSession(activeSession)}
                      className="h-8 px-3 rounded-lg bg-surface text-primary text-xs font-bold flex items-center gap-1 border border-border-neutral hover:bg-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                      <span>Project QR</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary hover:bg-secondary font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]"
                    onClick={() => navigate(`/teacher/sessions/${activeSession.id}`)}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">co_present</span>
                    <span>Open Live Session Deck</span>
                  </button>
                  <button
                    className="h-12 px-4 rounded-xl bg-surface-container hover:bg-error/10 hover:text-error flex items-center justify-center text-text-secondary border border-border-neutral transition-colors"
                    onClick={() => closeSession(activeSession.id)}
                    title="End Live Session"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[20px]">stop_circle</span>
                  </button>
                </div>
              </section>
            )}

            {/* Quick Create Classroom Session Card */}
            <section className="rounded-2xl bg-surface p-6 sm:p-7 shadow-sm border border-border-neutral space-y-5" id="quick-create-section">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shadow-xs">
                  <span className="material-symbols-outlined text-[22px]">add_circle</span>
                </div>
                <div>
                  <h2 className="font-headline text-lg sm:text-xl font-bold text-text-primary">
                    Create New Session
                  </h2>
                  <p className="text-xs text-text-secondary">Instant interactive room generation</p>
                </div>
              </div>

              <form className="space-y-4" onSubmit={handleCreate}>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-primary uppercase tracking-wider" htmlFor="session-title">
                    Session Title *
                  </label>
                  <input
                    className="w-full h-12 px-4 rounded-xl bg-surface border border-border-neutral text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                    id="session-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Physics 201 • Wave Mechanics & Midterm Review"
                    required
                    type="text"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-text-primary uppercase tracking-wider">Format Mode</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['Lecture', 'Seminar', 'Lab', 'Workshop'].map((mode) => {
                      const isSelected = formatMode === mode;
                      return (
                        <button
                          key={mode}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                            isSelected
                              ? 'bg-primary-container text-on-primary shadow-xs'
                              : 'bg-surface-container text-text-secondary hover:text-text-primary hover:bg-surface-container-high'
                          }`}
                          onClick={() => setFormatMode(mode)}
                          type="button"
                        >
                          {mode}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  className="w-full h-12 rounded-xl bg-primary-container hover:bg-secondary text-on-primary font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] disabled:opacity-50"
                  disabled={creating}
                  type="submit"
                >
                  <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                  <span>{creating ? 'Launching Room...' : 'Launch Session Now'}</span>
                </button>
              </form>
            </section>

            {/* Recent Classroom Sessions Archive */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-lg sm:text-xl font-bold text-text-primary">
                  Recent Classroom Sessions
                </h2>
                <span className="text-xs text-text-secondary">24-hour retention</span>
              </div>

              {completedSessions.length === 0 && !activeSession ? (
                <div className="p-8 text-center rounded-2xl bg-surface border border-dashed border-border-neutral text-text-secondary text-sm">
                  No recent classroom sessions recorded. Create your first session above!
                </div>
              ) : (
                <div className="space-y-3">
                  {completedSessions.slice(0, 5).map((sess) => (
                    <div key={sess.id} className="rounded-2xl bg-surface p-5 shadow-sm border border-border-neutral hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="font-headline text-base font-bold text-text-primary truncate">
                          {sess.title}
                        </h3>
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

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          className="h-10 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral"
                          onClick={() => navigate(`/teacher/sessions/${sess.id}`)}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[16px] text-primary-container">analytics</span>
                          <span>View Deck</span>
                        </button>
                        <button
                          className="h-10 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary text-xs font-bold flex items-center gap-1.5 transition-colors border border-border-neutral"
                          onClick={() => handleReuse(sess.id)}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[16px]">content_copy</span>
                          <span>Clone</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column (4 cols on desktop): Random Picker Widget & Pedagogical Guide */}
          <div className="lg:col-span-4 min-w-0 space-y-6">

            {/* Standalone Interactive Random Student Picker Card */}
            <section className="rounded-2xl bg-surface p-6 shadow-sm border border-border-neutral space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary shadow-xs">
                    <span className="material-symbols-outlined text-[20px]">shuffle</span>
                  </div>
                  <div>
                    <h2 className="font-headline text-base font-bold text-text-primary">Quick Student Picker</h2>
                    <p className="text-xs text-text-secondary">Cold-calling without bias</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickPicker(true)}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-surface-container text-primary-container hover:bg-surface-container-high transition-colors"
                >
                  Full Tool
                </button>
              </div>

              {/* Roster preview chips */}
              <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-surface-container max-h-24 overflow-hidden border border-border-neutral/60">
                {roster.slice(0, 7).map((name) => {
                  const isPicked = name === selectedStudent;
                  return (
                    <span
                      key={name}
                      className={`px-2.5 py-1 rounded-full text-xs transition-all ${
                        isPicked
                          ? 'bg-primary-container text-on-primary font-bold shadow-xs'
                          : 'bg-surface text-text-primary'
                      }`}
                    >
                      {name}
                    </span>
                  );
                })}
                <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-text-secondary text-[11px] font-medium">
                  + Excel paste
                </span>
              </div>

              {/* Spotlight box */}
              <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between gap-3 border border-border-neutral">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-primary-container shadow-xs shrink-0">
                    <span className="material-symbols-outlined text-[22px]">celebration</span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                      Spotlight
                    </span>
                    <span className="font-headline text-base font-bold text-text-primary truncate block">
                      {selectedStudent}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    className="h-9 px-3 rounded-lg bg-primary-container hover:bg-secondary text-on-primary text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                    onClick={rollStudent}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">shuffle</span>
                    <span>Roll</span>
                  </button>
                  <button
                    className="h-9 w-9 rounded-lg bg-surface text-text-secondary hover:text-text-primary flex items-center justify-center border border-border-neutral transition-colors"
                    onClick={resetStudent}
                    title="Reset"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Quick Lecturer Pedagogical Tips */}
            <section className="rounded-2xl bg-surface p-6 shadow-sm border border-border-neutral space-y-3">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[20px]">lightbulb</span>
                <h3 className="font-headline text-sm font-bold text-text-primary uppercase tracking-wider">
                  Pedagogy Best Practice
                </h3>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Trigger a 30-second opinion poll right after introducing difficult proofs or concepts. Real-time data exposes misconceptions before they solidify.
              </p>
              <div className="pt-2 border-t border-border-neutral/60 text-xs font-bold text-primary flex items-center gap-1">
                <span>Explore all 7 active tools</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Standalone Quick Student Picker Modal */}
      <QuickStudentPickerModal
        isOpen={showQuickPicker}
        onClose={() => setShowQuickPicker(false)}
      />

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
