import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudentAuth } from '../context/StudentAuthContext';
import { activityService } from '../services/activityService';
import { wsService } from '../services/websocketService';
import { getAuthToken } from '../services/authStorage';
import { Alert } from '../components/common/Alert';
import { StudentActivityView } from '../components/activities/student/StudentActivityView';

export const StudentSessionPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const {
    participantToken,
    displayName,
    initForSession,
    leaveSession,
  } = useStudentAuth();

  const [activeActivity, setActiveActivity] = useState(null);
  const [sessionClosed, setSessionClosed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('live'); // 'join' or 'live'
  const [lecturePace, setLecturePace] = useState('normal'); // 'slow', 'normal', 'fast'
  const [paceFeedbackSent, setPaceFeedbackSent] = useState(false);

  // Initialize participant and load active activity
  const refreshActiveActivity = useCallback(async (token) => {
    const pToken = token || participantToken;
    if (!sessionId || !pToken) return;

    try {
      const act = await activityService.getActiveActivity(sessionId, pToken);
      setActiveActivity(act);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setError('Your participant session has expired or was revoked. Please rejoin.');
      } else {
        console.warn('Error fetching active activity:', err);
      }
    }
  }, [sessionId, participantToken]);

  useEffect(() => {
    let active = true;

    const setup = async () => {
      setLoading(true);
      setError(null);

      const hasValidToken = await initForSession(sessionId);
      if (!hasValidToken) {
        if (active) {
          navigate('/join');
        }
        return;
      }

      await refreshActiveActivity();
      if (active) setLoading(false);
    };

    setup();

    return () => {
      active = false;
    };
  }, [sessionId, initForSession, navigate, refreshActiveActivity]);

  // STOMP WebSocket Live Subscriptions
  useEffect(() => {
    if (!sessionId || !participantToken) return;

    wsService.connect({ participantToken, authToken: getAuthToken() });

    // 1. Session Topic Subscription
    const unsubSession = wsService.subscribe(`/topic/sessions/${sessionId}`, (event) => {
      if (event?.eventType === 'ACTIVITY_ACTIVATED') {
        refreshActiveActivity();
      } else if (event?.eventType === 'ACTIVITY_CLOSED') {
        setActiveActivity(null);
      } else if (event?.eventType === 'SESSION_CLOSED') {
        setSessionClosed(true);
      }
    });

    // 2. Active Activity Topic Subscription
    let unsubActivity = null;
    if (activeActivity?.id) {
      unsubActivity = wsService.subscribe(
        `/topic/sessions/${sessionId}/activities/${activeActivity.id}`,
        (event) => {
          if (event?.eventType === 'RESULT_VISIBILITY_CHANGED') {
            refreshActiveActivity();
          }
        }
      );
    }

    return () => {
      unsubSession();
      if (unsubActivity) unsubActivity();
    };
  }, [sessionId, participantToken, activeActivity?.id, refreshActiveActivity]);

  const handleLeave = () => {
    leaveSession();
    navigate('/join');
  };

  const handlePaceSelect = (pace) => {
    setLecturePace(pace);
    setPaceFeedbackSent(true);
    setTimeout(() => setPaceFeedbackSent(false), 2200);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-6 bg-background-primary">
        <div className="w-10 h-10 border-4 border-primary-container border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-label-md text-label-md font-semibold text-text-secondary">
          Entering Live Classroom Deck...
        </p>
      </div>
    );
  }

  if (sessionClosed) {
    return (
      <div className="min-h-[calc(100vh-64px)] py-16 px-space-md flex items-center justify-center bg-background-primary">
        <div className="max-w-md w-full bg-surface rounded-xl p-space-lg border border-border-neutral shadow-sm text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-surface-container text-success flex items-center justify-center mx-auto shadow-xs">
            <span className="material-symbols-outlined text-[32px]">check_circle</span>
          </div>
          <h2 className="font-headline-sm text-headline-sm font-bold text-text-primary">
            Classroom Session Concluded
          </h2>
          <p className="font-body-sm text-body-sm text-text-secondary leading-relaxed">
            The instructor has concluded this lecture. Thank you for your active participation!
          </p>
          <button
            onClick={handleLeave}
            className="w-full h-11 rounded-lg bg-primary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold shadow-xs transition-colors"
          >
            Return to Join Screen
          </button>
        </div>
      </div>
    );
  }

  const initials = displayName
    ? displayName
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'MS';

  return (
    <div className="flex flex-col relative w-full px-space-md bg-background-primary flex-1 pb-24 pt-4">
      <div className="flex flex-col w-full gap-space-lg max-w-xl mx-auto">
        {/* Status & Session Banner (Tactile Warm Header Module - Stitch code.html lines 11-35) */}
        <div className="flex items-center justify-between bg-surface-container rounded-xl p-space-md shadow-sm border border-border-neutral">
          <div className="flex items-center gap-space-sm min-w-0">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-surface shadow-sm shrink-0 border border-border-neutral">
              <span className="material-symbols-outlined text-primary-container text-[18px]">
                sensors
              </span>
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success"></span>
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-space-xs">
                <span className="font-label-sm text-label-sm text-success font-bold">Live Stream</span>
                <span className="text-text-secondary">•</span>
                <span className="font-label-sm text-label-sm text-text-secondary truncate">
                  Room Hall B
                </span>
              </div>
              <span className="font-headline-sm text-headline-sm font-bold text-text-primary truncate">
                PHYS 201 • Prof. Aris
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-space-xs bg-surface px-space-sm py-1.5 rounded-full shadow-sm shrink-0 border border-border-neutral">
              <div className="w-6 h-6 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-label-sm text-label-sm font-bold">
                {initials}
              </div>
              <span className="font-label-md text-label-md font-semibold text-text-primary hidden sm:inline max-w-[100px] truncate">
                {displayName}
              </span>
            </div>
            <button
              onClick={handleLeave}
              className="p-1.5 rounded-lg bg-surface text-text-secondary hover:text-error hover:bg-surface-container transition-colors border border-border-neutral shadow-xs cursor-pointer"
              title="Leave Room"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>

        {/* Interactive State Selector (Stitch code.html lines 37-45) */}
        <div className="flex items-center justify-between bg-background-secondary p-1 rounded-xl shadow-inner border border-border-neutral/60">
          <button
            type="button"
            onClick={() => setActiveTab('join')}
            className={`flex-1 py-2 px-space-sm rounded-lg font-label-md text-label-md font-semibold transition-all cursor-pointer ${
              activeTab === 'join'
                ? 'bg-surface text-primary-container shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Session Entry
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className={`flex-1 py-2 px-space-sm rounded-lg font-label-md text-label-md font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'live'
                ? 'bg-surface text-primary-container shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-success"></span>
            Active Poll (Live)
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {activeTab === 'join' ? (
          /* SECTION 1: SESSION ROSTER ENTRY INFO */
          <div className="bg-surface rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-space-md border border-border-neutral">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary-container font-bold">
                  Classroom Connected
                </span>
                <h2 className="font-headline-sm text-headline-sm font-bold text-text-primary mt-0.5">
                  Roster &amp; PIN Information
                </h2>
              </div>
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[22px]">badge</span>
              </div>
            </div>

            <div className="flex items-center gap-space-md p-space-sm bg-surface-container rounded-lg border border-border-neutral">
              <img
                className="w-12 h-12 rounded-lg object-cover shrink-0"
                alt="Auditorium lecture hall"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCMqRT0p_PwP4OaM6kqrKRu9pcd2eZkLHEYmKEdaLrHNsT3lBWU9-aX6BowOxd_az5TvY_lCS9Bx9RgbYAXsYBI3UNjoYYJnAxxGZ1KHurrH8yOD61At-05eClg54tcrHbsjJFahg9CQ68FdmmlpUkzW0SQgmTOiBwh4cmgfT43Y3DxPe4eLRFrRaoWoY00meiKQ9ZEqmSOXd_Dlwz314M8eyh9VtijydQT1ESuZPM"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-label-md text-label-md font-bold text-text-primary truncate">
                  PHYS 201 • Wave Mechanics
                </span>
                <span className="font-body-sm text-body-sm text-text-secondary truncate">
                  Registered as: {displayName}
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('live')}
              className="w-full h-12 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Back to Live Activity</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        ) : (
          /* SECTION 2: LIVE ACTIVITY PARTICIPATION OR UPCOMING STATE (Stitch code.html lines 103-243) */
          <>
            {activeActivity ? (
              <StudentActivityView
                activity={activeActivity}
                sessionId={sessionId}
                participantToken={participantToken}
                displayName={displayName}
              />
            ) : (
              /* SECTION 3: UPCOMING WAITING STATE CARD */
              <div className="bg-surface rounded-xl p-4 sm:p-6 shadow-sm flex flex-col gap-space-md border border-border-neutral animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-2.5 h-2.5 rounded-full bg-warning animate-ping"></div>
                    <span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-warning">
                      Upcoming Next
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded-full text-text-secondary">
                    Listening for Live Updates
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h4 className="font-headline-sm text-headline-sm font-bold text-text-primary">
                    Waiting for the Next Activity
                  </h4>
                  <p className="font-body-sm text-body-sm text-text-secondary">
                    You're successfully connected! Keep an eye on the front screen. When the instructor launches an interactive question, poll, or word cloud, it will pop up here in real time.
                  </p>
                </div>

                {/* Pulse indicator of instructor moderating */}
                <div className="flex items-center gap-space-md p-space-md bg-surface-container rounded-lg border border-border-neutral">
                  <div className="relative w-10 h-10 rounded-full bg-surface flex items-center justify-center shrink-0 shadow-sm border border-border-neutral">
                    <span className="material-symbols-outlined text-primary-container text-[20px]">
                      psychology
                    </span>
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-success rounded-full flex items-center justify-center text-surface text-[9px] font-bold">
                      ✓
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-label-md text-label-md font-bold text-text-primary truncate">
                        Prof. Aris is moderating
                      </span>
                      <span className="flex h-1.5 w-1.5 rounded-full bg-primary-container"></span>
                    </div>
                    <span className="font-body-sm text-body-sm text-text-secondary truncate text-[12px]">
                      Activity launches automatically upon teacher activation
                    </span>
                  </div>
                </div>

                {/* Academic Dignity & Anonymity Assurance Banner */}
                <div className="flex items-center gap-space-sm p-space-sm bg-background-secondary rounded-lg border border-border-neutral">
                  <span className="material-symbols-outlined text-text-secondary text-[18px] shrink-0">
                    visibility_off
                  </span>
                  <span className="font-label-sm text-label-sm text-text-secondary leading-snug">
                    Responses are anonymized to classmates; only aggregate analytics appear on the lecture screen.
                  </span>
                </div>
              </div>
            )}

            {/* Quick Feedback / Classroom Pulse Reaction Dock (Stitch code.html lines 245-258) */}
            <div className="bg-surface rounded-xl p-4 sm:p-space-md shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-border-neutral">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm font-semibold text-text-secondary">
                  Lecture Pace:
                </span>
                {paceFeedbackSent && (
                  <span className="font-label-sm text-label-sm text-success font-bold animate-fade-in">
                    Pulse Sent!
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-space-xs">
                <button
                  onClick={() => handlePaceSelect('slow')}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm transition-colors border cursor-pointer ${
                    lecturePace === 'slow'
                      ? 'bg-secondary-fixed text-on-secondary-fixed font-bold border-secondary-container shadow-xs'
                      : 'bg-surface-container text-text-primary border-border-neutral hover:bg-background-secondary'
                  }`}
                  type="button"
                >
                  🐢 Too Slow
                </button>
                <button
                  onClick={() => handlePaceSelect('normal')}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm transition-colors border cursor-pointer ${
                    lecturePace === 'normal'
                      ? 'bg-secondary-fixed text-on-secondary-fixed font-bold border-secondary-container shadow-xs'
                      : 'bg-surface-container text-text-primary border-border-neutral hover:bg-background-secondary'
                  }`}
                  type="button"
                >
                  👍 Just Right
                </button>
                <button
                  onClick={() => handlePaceSelect('fast')}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm transition-colors border cursor-pointer ${
                    lecturePace === 'fast'
                      ? 'bg-secondary-fixed text-on-secondary-fixed font-bold border-secondary-container shadow-xs'
                      : 'bg-surface-container text-text-primary border-border-neutral hover:bg-background-secondary'
                  }`}
                  type="button"
                >
                  ⚡ Too Fast
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
