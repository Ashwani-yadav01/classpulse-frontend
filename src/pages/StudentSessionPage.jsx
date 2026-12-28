import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudentAuth } from '../context/StudentAuthContext';
import { activityService } from '../services/activityService';
import { wsService } from '../services/websocketService';
import { getParticipantSessionData } from '../services/authStorage';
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
  const [lecturePace, setLecturePace] = useState('normal'); // 'slow', 'normal', 'fast'
  const [paceFeedbackSent, setPaceFeedbackSent] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const activeActivityIdRef = useRef(null);

  useEffect(() => {
    activeActivityIdRef.current = activeActivity?.id || null;
  }, [activeActivity?.id]);

  // Initialize participant and load active activity
  const refreshActiveActivity = useCallback(async (token) => {
    const pToken = token || participantToken || getParticipantSessionData(sessionId)?.participantToken;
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

      const storedToken = getParticipantSessionData(sessionId)?.participantToken;
      await refreshActiveActivity(storedToken);
      if (active) setLoading(false);
    };

    setup();

    return () => {
      active = false;
    };
  }, [sessionId, initForSession, navigate]);

  // STOMP WebSocket Session Subscription (kept stable across activity changes)
  useEffect(() => {
    if (!sessionId || !participantToken) return;

    wsService.connect({ participantToken, authToken: '' });

    const unsubConn = wsService.onConnectionChange((connected) => {
      setWsConnected(connected);
      if (connected) {
        refreshActiveActivity(participantToken);
      }
    });

    const unsubSession = wsService.subscribe(`/topic/sessions/${sessionId}`, (event) => {
      if (event?.eventType === 'ACTIVITY_ACTIVATED') {
        if (event.payload?.activity) {
          setActiveActivity(event.payload.activity);
        } else {
          refreshActiveActivity(participantToken);
        }
      } else if (event?.eventType === 'ACTIVITY_CLOSED') {
        setActiveActivity(null);
      } else if (event?.eventType === 'ACTIVITY_DELETED') {
        if (!event.payload?.activityId || event.payload.activityId === activeActivityIdRef.current) {
          setActiveActivity(null);
        }
      } else if (event?.eventType === 'RESULT_VISIBILITY_CHANGED') {
        if (event.payload?.activity) {
          setActiveActivity(event.payload.activity);
        } else {
          refreshActiveActivity(participantToken);
        }
      } else if (event?.eventType === 'SESSION_CLOSED') {
        setSessionClosed(true);
      }
    });

    return () => {
      unsubConn();
      unsubSession();
    };
  }, [sessionId, participantToken, refreshActiveActivity]);

  // STOMP WebSocket Active Activity Subscription (visibility updates)
  useEffect(() => {
    if (!sessionId || !participantToken || !activeActivity?.id) return;

    const unsubActivity = wsService.subscribe(
      `/topic/sessions/${sessionId}/activities/${activeActivity.id}`,
      (event) => {
        if (event?.eventType === 'RESULT_VISIBILITY_CHANGED') {
          if (event.payload?.activity) {
            setActiveActivity(event.payload.activity);
          } else {
            refreshActiveActivity(participantToken);
          }
        }
      }
    );

    return () => {
      unsubActivity();
    };
  }, [sessionId, participantToken, activeActivity?.id, refreshActiveActivity]);

  // Fallback polling only when WebSocket is disconnected
  useEffect(() => {
    if (loading || sessionClosed || wsConnected || !sessionId || !participantToken) return;

    const timer = setInterval(() => {
      refreshActiveActivity(participantToken);
    }, 4000);

    return () => clearInterval(timer);
  }, [loading, sessionClosed, wsConnected, sessionId, participantToken, refreshActiveActivity]);

  const handleLeave = async () => {
    setLeaving(true);
    setError(null);
    try {
      await leaveSession();
      navigate('/join');
    } catch (err) {
      setError(err.message || 'Could not leave the session. Please try again.');
    } finally {
      setLeaving(false);
    }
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
          {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
          <button
            onClick={handleLeave}
            disabled={leaving}
            className="w-full h-11 rounded-lg bg-primary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold shadow-xs transition-colors"
          >
            {leaving ? 'Leaving…' : 'Leave session'}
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
              disabled={leaving}
              className="p-1.5 rounded-lg bg-surface text-text-secondary hover:text-error hover:bg-surface-container transition-colors border border-border-neutral shadow-xs cursor-pointer"
              title={leaving ? 'Leaving session' : 'Leave session'}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <>
            {activeActivity ? (
              <StudentActivityView
                key={activeActivity.id}
                activity={activeActivity}
                sessionId={sessionId}
                participantToken={participantToken}
                displayName={displayName}
              />
            ) : (
              <div className="rounded-xl border border-border-neutral bg-surface p-5 text-center text-text-secondary">
                Waiting for an activity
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
      </div>
    </div>
  );
};
