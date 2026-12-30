import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useStudentAuth } from '../context/StudentAuthContext';
import { Alert } from '../components/common/Alert';
import { QrScannerModal } from '../components/common/QrScannerModal';
import { FloatingShapesCanvas } from '../components/three/FloatingShapesCanvas';
import {
  CursorGlow,
  EASE_SMOOTH,
  MagneticButton,
} from '../components/motion/MotionPrimitives';
import { sessionService } from '../services/sessionService';
import { getParticipantSessionData } from '../services/authStorage';

export const StudentJoinPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { joinSession, loading, error: authError } = useStudentAuth();
  const [joinCode, setJoinCode] = useState((searchParams.get('code') || '').toUpperCase().slice(0, 6));
  const [session, setSession] = useState(null);
  const [checkingCode, setCheckingCode] = useState(false);
  const [formError, setFormError] = useState(null);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const pinInputRef = useRef(null);

  useEffect(() => {
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setSession(null);
      setCheckingCode(false);
      return;
    }

    let active = true;
    setCheckingCode(true);
    setFormError(null);
    sessionService
      .getPublicSessionInfo(code)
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

    return () => {
      active = false;
    };
  }, [joinCode]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    const name = user?.fullName?.trim() || '';

    if (!user) return setFormError('Sign in or register with a student account to join this session.');
    if (user.role !== 'STUDENT') return setFormError('Sign in with a student account to participate.');
    if (code.length !== 6) return setFormError('Please enter the 6-character session PIN.');
    if (!name) return setFormError('Add your name to your student profile before joining.');

    setFormError(null);
    try {
      const result = await joinSession(code, name);
      navigate(`/student/sessions/${result.sessionId}`);
    } catch (error) {
      setFormError(error.message || 'Could not join the session. Check the PIN and try again.');
    }
  };

  const existingJoinedData = session?.id ? getParticipantSessionData(session.id) : null;

  const handleQrScanned = async (parsed) => {
    setShowQrScanner(false);
    setFormError(null);

    if (parsed.type === 'attendance' && parsed.slug) {
      navigate(`/attendance/${parsed.slug}`);
      return;
    }

    if (parsed.type === 'session' && parsed.joinCode) {
      const code = parsed.joinCode.toUpperCase().slice(0, 6);
      setJoinCode(code);

      if (user?.role === 'STUDENT' && user.fullName?.trim()) {
        try {
          const info = await sessionService.getPublicSessionInfo(code);
          const stored = info?.id ? getParticipantSessionData(info.id) : null;
          if (stored?.participantToken) {
            navigate(`/student/sessions/${info.id}`);
            return;
          }
          const result = await joinSession(code, user.fullName.trim());
          navigate(`/student/sessions/${result.sessionId}`);
        } catch (error) {
          setFormError(error.message || 'Scanned session code, please verify and join.');
        }
      }
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-140px)] w-full flex-1 flex-col items-center justify-center bg-warm-mesh px-4 py-6 pb-8 overflow-hidden">
      <FloatingShapesCanvas theme="light" shapeCount={7} className="absolute inset-0 z-0 opacity-95" />
      <CursorGlow color="rgba(46, 196, 182, 0.13)" secondaryColor="rgba(232, 93, 67, 0.1)" size={480} className="z-[1]" />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.5, ease: EASE_SMOOTH }}
        className="relative z-10 mx-auto flex w-full max-w-lg flex-col gap-5"
      >
        <section className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
          <div className="shimmer-top-bar absolute top-0 left-0 right-0 h-1" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-[#9E311D] text-[11px] font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[14px]">pin</span>
              Student Session
            </span>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setShowQrScanner(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary-fixed-dim bg-primary-fixed px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
              <span>Scan QR</span>
            </motion.button>
          </div>

          <h1 className="mt-4 font-headline text-2xl sm:text-3xl font-extrabold text-text-primary">
            Join a Live Classroom
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
            Enter the 6-character PIN shared by your teacher or scan their projected QR code.
          </p>

          {user?.role === 'TEACHER' && (
            <div className="mt-5 rounded-2xl border border-primary-fixed-dim bg-primary-fixed/40 p-4 space-y-2">
              <p className="text-sm text-text-primary font-semibold">You are signed in as a Teacher.</p>
              <p className="text-xs text-text-secondary">
                Student Join is only for student accounts. Manage live classroom sessions from your Teacher Portal.
              </p>
              <Link to="/teacher/dashboard" className="inline-flex text-xs font-bold text-primary hover:underline">
                Go to Teacher Dashboard →
              </Link>
            </div>
          )}

          {!user && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-surface-container-low border border-border-neutral p-4">
              <p className="flex-1 text-sm text-text-secondary">Sign in or register as a student to join.</p>
              <Link
                to="/login"
                state={{ role: 'STUDENT', from: `/join${joinCode ? `?code=${joinCode}` : ''}` }}
                className="text-sm font-bold text-primary hover:text-primary-container transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                state={{ role: 'STUDENT', from: `/join${joinCode ? `?code=${joinCode}` : ''}` }}
                className="text-sm font-bold text-primary-container hover:text-secondary transition-colors"
              >
                Register
              </Link>
            </div>
          )}

          {formError && (
            <div className="mt-4">
              <Alert type="error" message={formError} onClose={() => setFormError(null)} />
            </div>
          )}
          {authError && (
            <div className="mt-4">
              <Alert type="error" message={authError} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                Session PIN
              </label>

              {/* Visual 6-Slot PIN Display with accessible real input overlay */}
              <div
                className="relative cursor-text"
                onClick={() => pinInputRef.current?.focus()}
              >
                <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                  {Array.from({ length: 6 }).map((_, idx) => {
                    const char = joinCode[idx] || '';
                    const isActive = joinCode.length === idx;
                    return (
                      <motion.div
                        key={idx}
                        animate={char ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                        transition={{ duration: 0.18 }}
                        className={`h-14 sm:h-16 rounded-2xl border-2 flex items-center justify-center font-mono text-2xl font-extrabold transition-all ${
                          char
                            ? 'border-primary bg-primary-fixed/50 text-primary shadow-xs'
                            : isActive
                            ? 'border-primary-container bg-surface shadow-[0_0_0_4px_rgba(232,93,67,0.12)]'
                            : 'border-border-neutral bg-surface-container-low text-text-secondary/30'
                        }`}
                      >
                        {char || '•'}
                      </motion.div>
                    );
                  })}
                </div>
                <input
                  ref={pinInputRef}
                  value={joinCode}
                  onChange={(event) =>
                    setJoinCode(
                      event.target.value
                        .replace(/[^A-Za-z0-9]/g, '')
                        .toUpperCase()
                        .slice(0, 6)
                    )
                  }
                  maxLength={6}
                  autoComplete="one-time-code"
                  aria-label="Session PIN"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                />
              </div>
              {checkingCode && (
                <span className="text-xs font-medium text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] spin">progress_activity</span>
                  Checking session…
                </span>
              )}
            </div>

            {session && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-success/30 bg-[#ECFBF4] p-4 space-y-2"
                aria-live="polite"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-bold text-[#0A6345]">{session.title}</h2>
                  <span className="px-2 py-0.5 rounded-full bg-success/15 text-[#0A6345] text-[11px] font-bold">
                    Found
                  </span>
                </div>
                {session.participantCount != null && (
                  <p className="text-xs text-[#0A6345]/80 font-medium">
                    {session.participantCount} participants currently joined
                  </p>
                )}
                {existingJoinedData?.participantToken && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-success/20">
                    <span className="text-xs font-semibold text-[#0A6345]">
                      Already joined as {existingJoinedData.displayName}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`/student/sessions/${session.id}`)}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer"
                    >
                      Resume session →
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            <MagneticButton className="w-full" strength={0.14}>
              <button
                type="submit"
                disabled={loading || checkingCode}
                className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#F06C52] to-[#E85D43] hover:from-[#E85D43] hover:to-[#D4472F] px-4 py-3.5 text-sm font-bold text-white shadow-glow-coral transition-all disabled:opacity-60 cursor-pointer"
              >
                <span>{loading ? 'Joining…' : 'Join Session'}</span>
                <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
              </button>
            </MagneticButton>
          </form>
        </section>
      </motion.div>

      <QrScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
        onScan={handleQrScanned}
        title="Scan Session QR Code"
        description="Point your device camera at the classroom QR code to fill the PIN and join automatically."
      />
    </div>
  );
};
