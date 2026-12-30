import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTeacherAuth } from '../context/TeacherAuthContext';
import { getTeacherToken, getAuthToken } from '../services/authStorage';
import { sessionService } from '../services/sessionService';
import { activityService } from '../services/activityService';
import { wsService } from '../services/websocketService';
import { Alert } from '../components/common/Alert';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { QrModal } from '../components/common/QrModal';
import { CreateActivitySidebar } from '../components/activities/CreateActivitySidebar';
import { TeacherActivityView } from '../components/activities/teacher/TeacherActivityView';
import { ParticipantList } from '../components/participants/ParticipantList';

export const TeacherSessionPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { teacherToken, teacherMasterKey, currentSession, deleteSession } = useTeacherAuth();

  const [sessionData, setSessionData] = useState(currentSession || null);
  const [activities, setActivities] = useState([]);
  const [selectedActivityId, setSelectedActivityId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showQrDrawer, setShowQrDrawer] = useState(false);
  const [showCreateSidebar, setShowCreateSidebar] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [launchingNext, setLaunchingNext] = useState(false);
  const [nudgeSent, setNudgeSent] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const effectiveTeacherToken = teacherToken || getTeacherToken(sessionId);
  const auth = useMemo(
    () => ({ teacherToken: effectiveTeacherToken, teacherKey: teacherMasterKey }),
    [effectiveTeacherToken, teacherMasterKey],
  );

  // Fetch session and activities
  const fetchSessionAndActivities = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    setError(null);
    try {
      const [sess, acts] = await Promise.all([
        sessionService.getSession(sessionId, auth),
        activityService.getActivities(sessionId, auth),
      ]);
      setSessionData(sess);
      setActivities(acts || []);

      // If there is an active activity, select it automatically; otherwise select first
      const activeAct = acts?.find((a) => a.status === 'ACTIVE');
      if (activeAct) {
        setSelectedActivityId(activeAct.id);
      } else if (acts && acts.length > 0 && !selectedActivityId) {
        setSelectedActivityId(acts[0].id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load classroom session. Please check your teacher credentials.');
    } finally {
      setLoading(false);
    }
  }, [sessionId, auth, selectedActivityId]);

  useEffect(() => {
    fetchSessionAndActivities();
  }, [fetchSessionAndActivities]);

  // STOMP WebSocket Subscriptions
  useEffect(() => {
    if (!sessionId) return;

    wsService.connect({ ...auth, authToken: getAuthToken() });

    const unsubSession = wsService.subscribe(`/topic/sessions/${sessionId}`, (event) => {
      if (
        event?.eventType === 'ACTIVITY_ACTIVATED' ||
        event?.eventType === 'ACTIVITY_CLOSED' ||
        event?.eventType === 'ACTIVITY_DELETED'
      ) {
        fetchSessionAndActivities();
      } else if (event?.eventType === 'SESSION_CLOSED') {
        setSessionData((prev) => (prev ? { ...prev, status: 'CLOSED' } : prev));
      } else if (event?.eventType === 'SESSION_DELETED') {
        navigate('/teacher');
      }
    });

    return () => {
      unsubSession();
    };
  }, [sessionId, auth, fetchSessionAndActivities, navigate]);

  const handleCopyCode = () => {
    if (sessionData?.joinCode) {
      navigator.clipboard.writeText(sessionData.joinCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCloseSession = () => {
    setConfirmState({
      title: 'End Live Session',
      message: 'Are you sure you want to end this live session? Connected students will be notified.',
      confirmLabel: 'End Session',
      confirmVariant: 'danger',
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          const closed = await sessionService.closeSession(sessionId, auth);
          setSessionData(closed);
          setConfirmState(null);
        } catch (err) {
          setError(err.message || 'Failed to close session.');
        } finally {
          setConfirmLoading(false);
        }
      },
    });
  };

  const handleDeleteSession = () => {
    setConfirmState({
      title: 'Delete Session',
      message: 'Permanently delete this session and all its activities and responses?',
      confirmLabel: 'Delete Session',
      confirmVariant: 'danger',
      onConfirm: async () => {
        setConfirmLoading(true);
        setError(null);
        try {
          await deleteSession(sessionId);
          setConfirmState(null);
          navigate('/teacher/dashboard');
        } catch (err) {
          setError(err.message || 'Failed to delete session.');
        } finally {
          setConfirmLoading(false);
        }
      },
    });
  };

  const handleDeleteActivityCard = (e, act) => {
    e.stopPropagation();
    setConfirmState({
      title: 'Delete Activity',
      message: `Permanently delete "${act.title}"? All submitted responses will be removed.`,
      confirmLabel: 'Delete',
      confirmVariant: 'danger',
      onConfirm: async () => {
        setConfirmLoading(true);
        setError(null);
        try {
          await activityService.deleteActivity(sessionId, act.id, auth);
          handleActivityDeleted(act.id);
          setConfirmState(null);
        } catch (err) {
          setError(err.message || 'Failed to delete activity.');
        } finally {
          setConfirmLoading(false);
        }
      },
    });
  };

  const handleLaunchNext = async () => {
    setLaunchingNext(true);
    setError(null);
    try {
      const nextAct = await activityService.launchNextActivity(sessionId, auth);
      handleActivityUpdated(nextAct);
      setSelectedActivityId(nextAct.id);
    } catch (err) {
      setError(err.message || 'Failed to launch next activity.');
    } finally {
      setLaunchingNext(false);
    }
  };

  const handleActivityCreated = (newAct) => {
    setActivities((prev) => {
      const exists = prev.some((a) => a.id === newAct.id);
      if (exists) return prev.map((a) => (a.id === newAct.id ? newAct : a));
      return [...prev, newAct];
    });
    setSelectedActivityId(newAct.id);
  };

  const handleActivityUpdated = (updated) => {
    setActivities((prev) =>
      prev.map((a) => {
        if (a.id === updated.id) return updated;
        if (updated.status === 'ACTIVE' && a.status === 'ACTIVE') {
          return { ...a, status: 'CLOSED' };
        }
        return a;
      })
    );
  };

  const handleActivityClosed = (closed) => {
    setActivities((prev) => prev.map((a) => (a.id === closed.id ? closed : a)));
  };

  const handleActivityDeleted = (deletedId) => {
    setActivities((prev) => {
      const remaining = prev.filter((a) => a.id !== deletedId);
      if (selectedActivityId === deletedId) {
        setSelectedActivityId(remaining.length > 0 ? remaining[0].id : null);
      }
      return remaining;
    });
  };

  const handleSendNudge = () => {
    setNudgeSent(true);
    setTimeout(() => setNudgeSent(false), 2200);
  };

  if (loading && !sessionData) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-8 bg-background-primary">
        <div className="w-10 h-10 border-4 border-primary-container border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-text-secondary">
          Connecting to Classroom Session Deck...
        </p>
      </div>
    );
  }

  if (error && !sessionData) {
    return (
      <div className="max-w-md mx-auto pt-16 px-4">
        <Alert type="error" message={error} />
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/teacher')}
            className="h-11 px-6 rounded-xl bg-primary-container hover:bg-secondary text-on-primary text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  const selectedActivity = activities.find((a) => a.id === selectedActivityId) || null;
  const isSessionActive = sessionData?.status === 'ACTIVE';
  const participantCount = sessionData?.participantCount ?? 0;

  return (
    <div className="w-full bg-background-primary min-h-[calc(100vh-64px)]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {/* 1. Live Room Header Bar */}
        <div className="w-full bg-surface rounded-2xl p-5 sm:p-6 shadow-sm border border-border-neutral space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                      isSessionActive ? 'bg-success' : 'bg-text-secondary'
                    } opacity-75`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                      isSessionActive ? 'bg-success' : 'bg-text-secondary'
                    }`}
                  />
                </span>
                <span
                  className={`text-xs uppercase tracking-wider font-bold ${
                    isSessionActive ? 'text-success' : 'text-text-secondary'
                  }`}
                >
                  {isSessionActive ? 'Session Live' : 'Concluded'}
                </span>
                <span className="text-text-secondary">•</span>
                <span className="text-xs text-text-secondary">Room PIN:</span>
                <span className="font-mono text-xs font-bold text-text-primary tracking-widest bg-surface-container px-2 py-0.5 rounded border border-border-neutral">
                  {sessionData?.joinCode}
                </span>
              </div>
              <h1 className="font-headline text-xl sm:text-2xl lg:text-3xl font-bold text-text-primary truncate">
                {sessionData?.title}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowQrDrawer((prev) => !prev)}
                className="h-10 px-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-bold text-xs sm:text-sm flex items-center gap-1.5 border border-border-neutral transition-colors"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                <span>{showQrDrawer ? 'Hide QR' : 'Project QR'}</span>
              </button>
              <button
                onClick={handleCopyCode}
                className="h-10 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary text-xs font-bold flex items-center gap-1.5 border border-border-neutral transition-colors"
                title="Copy Room PIN"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {copiedCode ? 'check' : 'content_copy'}
                </span>
                <span className="hidden sm:inline">{copiedCode ? 'Copied' : 'Copy PIN'}</span>
              </button>
              {isSessionActive && (
                <button
                  onClick={handleCloseSession}
                  className="h-10 px-3.5 rounded-xl bg-surface-container text-error hover:bg-error/10 text-xs sm:text-sm font-bold flex items-center gap-1.5 border border-border-neutral transition-colors"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">stop_circle</span>
                  <span>End Session</span>
                </button>
              )}
              <button
                onClick={handleDeleteSession}
                className="h-10 px-3 rounded-xl bg-surface-container text-error hover:bg-error/10 text-xs sm:text-sm font-bold flex items-center gap-1.5 border border-border-neutral transition-colors cursor-pointer"
                title="Delete Session"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
                <span className="hidden sm:inline">Delete</span>
              </button>
            </div>
          </div>

          {/* Student Attendance & Quick Link Row */}
          <div className="pt-3 border-t border-border-neutral/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-text-secondary">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-text-primary font-bold shrink-0">
                <span className="material-symbols-outlined text-[15px] text-success">groups</span>
                <span>{participantCount} Students Connected</span>
              </span>
              <span className="shrink-0">• Direct join:</span>
              <span className="font-mono text-primary font-semibold select-all truncate max-w-full">
                {window.location.origin}/join?code={sessionData?.joinCode}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1 text-success font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                Live STOMP Channel Active
              </span>
            </div>
          </div>
        </div>

        {/* 2. Main 2-Column Responsive Deck Layout on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* Left Column (8 cols): Horizontal Carousel + Active Activity View */}
          <div className="lg:col-span-8 min-w-0 space-y-6">

            {/* Activity Queue Switcher Carousel */}
            <div className="w-full bg-surface rounded-2xl p-5 shadow-sm border border-border-neutral space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-base font-bold text-text-primary">
                  Activity Deck Schedule ({activities.length})
                </h2>
                <button
                  onClick={() => setShowCreateSidebar(true)}
                  className="inline-flex items-center gap-1 text-primary hover:text-secondary text-xs font-bold transition-colors"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">add_circle</span>
                  <span>New Activity</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                {activities.length === 0 ? (
                  <div className="w-full p-4 rounded-xl bg-surface-container text-center text-text-secondary text-xs border border-dashed border-border-neutral">
                    No activities yet. Click "New Activity" above to create a poll, MCQ, or word cloud.
                  </div>
                ) : (
                  activities.map((act, index) => {
                    const isActive = act.status === 'ACTIVE';
                    const isDone = act.status === 'CLOSED';
                    const isSelected = act.id === selectedActivityId;

                    if (isActive) {
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => setSelectedActivityId(act.id)}
                          className="flex-1 min-w-[220px] bg-primary text-on-primary rounded-xl p-3.5 shadow-sm flex flex-col justify-between text-left ring-2 ring-primary-container/40 transition-all hover:scale-[1.01]"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center justify-between mb-1 text-xs">
                              <span className="flex items-center gap-1 font-bold text-white">
                                <span className="material-symbols-outlined text-[13px] animate-pulse">
                                  radio_button_checked
                                </span>{' '}
                                Active
                              </span>
                              <span className="text-white/80 font-semibold">
                                #{index + 1} {act.type.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-white line-clamp-2 mt-1 break-words [overflow-wrap:anywhere]">
                              {act.title}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between text-[11px] text-white/90 pt-2 border-t border-white/20">
                            <span>Live Tally</span>
                            <div className="flex items-center gap-2">
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => handleDeleteActivityCard(e, act)}
                                onKeyDown={(e) => e.key === 'Enter' && handleDeleteActivityCard(e, act)}
                                className="inline-flex items-center text-white/80 hover:text-white cursor-pointer"
                                title="Delete activity"
                              >
                                <span className="material-symbols-outlined text-[15px]">delete</span>
                              </span>
                              <span className="font-bold underline">Selected</span>
                            </div>
                          </div>
                        </button>
                      );
                    }

                    if (isDone) {
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => setSelectedActivityId(act.id)}
                          className={`flex-1 min-w-[220px] bg-surface rounded-xl p-3.5 shadow-xs flex flex-col justify-between text-left border border-border-neutral transition-all hover:bg-surface-container-low ${
                            isSelected ? 'ring-2 ring-primary' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center justify-between mb-1 text-xs">
                              <span className="flex items-center gap-1 text-success font-bold">
                                <span className="material-symbols-outlined text-[13px]">task_alt</span> Done
                              </span>
                              <span className="text-text-secondary font-semibold">
                                #{index + 1} {act.type.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-text-primary line-clamp-2 mt-1 break-words [overflow-wrap:anywhere]">
                              {act.title}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between text-[11px] text-text-secondary pt-2 border-t border-border-neutral/60">
                            <span>Concluded</span>
                            <div className="flex items-center gap-2">
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => handleDeleteActivityCard(e, act)}
                                onKeyDown={(e) => e.key === 'Enter' && handleDeleteActivityCard(e, act)}
                                className="inline-flex items-center text-text-secondary hover:text-error cursor-pointer"
                                title="Delete activity"
                              >
                                <span className="material-symbols-outlined text-[15px]">delete</span>
                              </span>
                              <span className="text-primary font-bold">Review</span>
                            </div>
                          </div>
                        </button>
                      );
                    }

                    // Queued
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => setSelectedActivityId(act.id)}
                        className={`flex-1 min-w-[220px] bg-surface-container-low rounded-xl p-3.5 shadow-xs flex flex-col justify-between text-left border border-border-neutral transition-all hover:bg-surface ${
                          isSelected ? 'ring-2 ring-primary' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center justify-between mb-1 text-xs">
                            <span className="text-text-secondary font-bold">
                              Queued #{index + 1}
                            </span>
                            <span className="text-text-secondary font-semibold">
                              {act.type.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-text-primary line-clamp-2 mt-1 break-words [overflow-wrap:anywhere]">
                            {act.title}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-text-secondary pt-2 border-t border-border-neutral/60">
                          <span>Unstarted</span>
                          <div className="flex items-center gap-2">
                            <span
                              role="button"
                              tabIndex={0}
                              onClick={(e) => handleDeleteActivityCard(e, act)}
                              onKeyDown={(e) => e.key === 'Enter' && handleDeleteActivityCard(e, act)}
                              className="inline-flex items-center text-text-secondary hover:text-error cursor-pointer"
                              title="Delete activity"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete</span>
                            </span>
                            <span className="text-primary font-bold">Select</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Active Activity Control Card */}
            {selectedActivity ? (
              <TeacherActivityView
                activity={selectedActivity}
                sessionId={sessionId}
                auth={auth}
                onActivityUpdated={handleActivityUpdated}
                onActivityClosed={handleActivityClosed}
                onActivityDeleted={handleActivityDeleted}
                totalActivities={activities.length}
                activityIndex={activities.findIndex((a) => a.id === selectedActivity.id)}
                onNextActivity={handleLaunchNext}
                hasDraftActivities={activities.some((a) => a.status === 'DRAFT')}
                launchingNext={launchingNext}
              />
            ) : (
              <div className="w-full bg-surface rounded-2xl p-8 shadow-sm border border-border-neutral text-center py-12 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center mx-auto text-primary shadow-xs">
                  <span className="material-symbols-outlined text-[28px]">quiz</span>
                </div>
                <h3 className="font-headline text-lg sm:text-xl font-bold text-text-primary">
                  No Activity Selected
                </h3>
                <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
                  Select an activity from the schedule above or create a new interactive question for this lecture session.
                </p>
                <button
                  onClick={() => setShowCreateSidebar(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-xs transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">add_circle</span>
                  <span>Create Activity</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Column (4 cols): QR Projection Card & Participant Stream */}
          <div className="lg:col-span-4 min-w-0 space-y-6">

            {/* Projected QR Drawer */}
            {showQrDrawer && (
              <div className="w-full bg-surface rounded-2xl p-6 shadow-md border border-border-neutral animate-fade-in space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[22px]">cast_connected</span>
                    <span className="font-headline text-sm font-bold text-text-primary">
                      Student Instant Join
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setShowQrModal(true)}
                      className="h-8 px-2.5 flex items-center gap-1 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
                      title="Open QR full screen"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                      <span>Full Screen</span>
                    </button>
                    <button
                      onClick={() => setShowQrDrawer(false)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-text-secondary hover:bg-surface-container"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center bg-surface-container-low rounded-xl p-5 text-center border border-border-neutral">
                  <div
                    onClick={() => setShowQrModal(true)}
                    className="p-3 bg-surface rounded-xl shadow-xs mb-3 cursor-pointer group hover:scale-[1.02] transition-transform"
                    title="Click for full-screen projector mode"
                  >
                    <svg className="w-40 h-40 text-text-primary" fill="currentColor" viewBox="0 0 120 120">
                      <rect fill="none" height="30" rx="3" stroke="currentColor" strokeWidth="6" width="30" x="10" y="10" />
                      <rect height="12" rx="1.5" width="12" x="19" y="19" />
                      <rect fill="none" height="30" rx="3" stroke="currentColor" strokeWidth="6" width="30" x="80" y="10" />
                      <rect height="12" rx="1.5" width="12" x="89" y="19" />
                      <rect fill="none" height="30" rx="3" stroke="currentColor" strokeWidth="6" width="30" x="10" y="80" />
                      <rect height="12" rx="1.5" width="12" x="19" y="89" />
                      <rect height="6" width="6" x="46" y="12" />
                      <rect height="6" width="6" x="58" y="12" />
                      <rect height="6" width="6" x="52" y="24" />
                      <rect height="6" width="6" x="64" y="24" />
                      <rect height="6" width="6" x="12" y="46" />
                      <rect height="6" width="6" x="24" y="52" />
                      <rect height="6" width="6" x="36" y="46" />
                      <rect height="12" width="12" x="46" y="46" />
                      <rect height="6" width="6" x="64" y="46" />
                      <rect height="6" width="12" x="76" y="46" />
                      <rect height="6" width="14" x="94" y="46" />
                      <rect height="12" width="6" x="102" y="58" />
                      <rect height="6" width="6" x="46" y="64" />
                      <rect height="6" width="12" x="58" y="64" />
                      <rect height="12" width="6" x="76" y="64" />
                      <rect height="6" width="6" x="88" y="64" />
                      <rect height="12" width="12" x="46" y="76" />
                      <rect height="6" width="6" x="64" y="76" />
                      <rect height="6" width="6" x="12" y="64" />
                      <rect height="6" width="6" x="24" y="64" />
                      <rect height="14" width="6" x="46" y="94" />
                      <rect height="6" width="12" x="58" y="102" />
                      <rect height="12" width="6" x="76" y="88" />
                      <rect height="14" width="12" x="88" y="94" />
                      <rect height="6" width="6" x="106" y="88" />
                    </svg>
                    <span className="text-[11px] text-text-secondary mt-1 block font-semibold group-hover:text-primary transition-colors">
                      Click for full-screen projector
                    </span>
                  </div>

                  <span className="text-xs font-bold text-text-primary uppercase tracking-wider">
                    Room PIN: {sessionData?.joinCode}
                  </span>
                  <div className="mt-2 text-xs font-mono font-bold text-primary bg-surface px-3 py-1 rounded-full border border-border-neutral">
                    {window.location.origin}/join?code={sessionData?.joinCode}
                  </div>
                </div>
              </div>
            )}

            {/* Real-Time Student Stream & Participant Monitor */}
            <ParticipantList
              sessionId={sessionId}
              auth={auth}
              onSendNudge={handleSendNudge}
              nudgeSent={nudgeSent}
            />
          </div>
        </div>
      </div>

      {/* Slide-out Sidebar for Activity Creation */}
      <CreateActivitySidebar
        isOpen={showCreateSidebar}
        onClose={() => setShowCreateSidebar(false)}
        sessionId={sessionId}
        onCreated={handleActivityCreated}
        auth={auth}
      />

      {/* QR Modal fullscreen */}
      {showQrModal && (
        <QrModal
          isOpen={showQrModal}
          onClose={() => setShowQrModal(false)}
          sessionId={sessionId}
          joinCode={sessionData?.joinCode}
          sessionTitle={sessionData?.title}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={confirmState?.onConfirm}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        confirmVariant={confirmState?.confirmVariant}
        loading={confirmLoading}
      />
    </div>
  );
};
