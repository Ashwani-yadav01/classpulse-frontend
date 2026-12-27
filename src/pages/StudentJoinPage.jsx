import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStudentAuth } from '../context/StudentAuthContext';
import { Alert } from '../components/common/Alert';
import { sessionService } from '../services/sessionService';

export const StudentJoinPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { joinSession, loading, error: authError } = useStudentAuth();
  const [joinCode, setJoinCode] = useState((searchParams.get('code') || '').toUpperCase().slice(0, 6));
  const [displayName, setDisplayName] = useState(user?.fullName || '');
  const [session, setSession] = useState(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [formError, setFormError] = useState(null);
  const pinInputRef = useRef(null);

  useEffect(() => {
    if (user?.fullName) setDisplayName(user.fullName);
  }, [user]);

  useEffect(() => {
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setSession(null);
      return;
    }

    let active = true;
    setCheckingCode(true);
    setFormError(null);
    sessionService.getPublicSessionInfo(code)
      .then((info) => {
        if (!active) return;
        setSession(info);
        if (!info.active || info.status === 'CLOSED') {
          setFormError('This session is closed and no longer accepting participants.');
        }
      })
      .catch(() => {
        if (active && code.length === 6) {
          setSession(null);
          setFormError('Session code not found. Please verify the 6-digit access PIN.');
        }
      })
      .finally(() => {
        if (active) setCheckingCode(false);
      });

    return () => { active = false; };
  }, [joinCode]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    const name = displayName.trim();

    if (!user) return setFormError('Sign in or register with a student account to join this session.');
    if (user.role !== 'STUDENT') return setFormError('Sign in with a student account to participate.');
    if (code.length !== 6) return setFormError('Please enter the 6-character session PIN.');
    if (!name) return setFormError('Please enter your name.');

    setFormError(null);
    try {
      const result = await joinSession(code, name);
      navigate(`/student/sessions/${result.sessionId}`);
    } catch (error) {
      setFormError(error.message || 'Could not join the session. Check the PIN and try again.');
    }
  };

  return (
    <div className="flex min-h-full w-full flex-1 flex-col bg-background-primary px-4 py-8 pb-24">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
        <section className="rounded-2xl border border-border-neutral bg-surface p-6 shadow-sm sm:p-8">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-container">Student session</span>
          <h1 className="mt-2 font-headline text-2xl font-bold text-text-primary">Join a classroom</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">Enter the session PIN shared by your teacher.</p>

          {user?.role === 'TEACHER' && (
            <div className="mt-5 rounded-xl border border-border-neutral bg-surface-container p-4 space-y-2">
              <p className="text-sm text-text-primary font-semibold">You are signed in as a Teacher.</p>
              <p className="text-xs text-text-secondary">
                Student Join is only for student accounts. Manage live classroom sessions from your Teacher Portal.
              </p>
              <Link to="/teacher/dashboard" className="inline-flex text-xs font-bold text-primary hover:underline">
                Go to Teacher Dashboard
              </Link>
            </div>
          )}

          {!user && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-surface-container p-4">
              <p className="flex-1 text-sm text-text-secondary">Sign in or register with a student account to join.</p>
              <Link to="/login" state={{ role: 'STUDENT', from: `/join${joinCode ? `?code=${joinCode}` : ''}` }} className="font-semibold text-primary hover:text-secondary">Sign in</Link>
              <Link to="/register" state={{ role: 'STUDENT', from: `/join${joinCode ? `?code=${joinCode}` : ''}` }} className="font-semibold text-primary hover:text-secondary">Register</Link>
            </div>
          )}

          {formError && <div className="mt-4"><Alert type="error" message={formError} onClose={() => setFormError(null)} /></div>}
          {authError && <div className="mt-4"><Alert type="error" message={authError} /></div>}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-semibold text-text-primary">
              Session PIN
              <input
                ref={pinInputRef}
                value={joinCode}
                onChange={(event) => setJoinCode(event.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6))}
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="Enter 6-character PIN"
                className="w-full rounded-lg border border-border-neutral bg-surface px-4 py-3 font-mono text-lg tracking-widest text-text-primary placeholder:font-sans placeholder:text-sm placeholder:tracking-normal"
                aria-label="Session PIN"
              />
              {checkingCode && <span className="text-xs font-medium text-text-secondary">Checking session…</span>}
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-text-primary">
              Your name
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                autoComplete="name"
                placeholder="Name shown on the class roster"
                className="w-full rounded-lg border border-border-neutral bg-surface px-4 py-3 text-text-primary"
                required
              />
            </label>

            {session && (
              <div className="rounded-xl border border-border-neutral bg-surface-container p-4" aria-live="polite">
                <h2 className="font-semibold text-text-primary">{session.title}</h2>
                {session.participantCount != null && <p className="mt-1 text-sm text-text-secondary">{session.participantCount} participants</p>}
              </div>
            )}

            <button type="submit" disabled={loading || checkingCode} className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 font-bold text-on-primary transition-colors hover:bg-secondary disabled:opacity-60">
              {loading ? 'Joining…' : 'Join session'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
