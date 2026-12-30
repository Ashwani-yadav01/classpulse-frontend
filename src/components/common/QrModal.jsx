import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';
import { sessionService } from '../../services/sessionService';

export const QrModal = ({ isOpen, onClose, sessionId, joinCode, session }) => {
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const resolvedSessionId = sessionId || session?.id;
  const resolvedJoinCode = joinCode || session?.joinCode;
  const joinUrl = `${window.location.origin}/join?code=${resolvedJoinCode || ''}`;

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    if (isOpen && resolvedSessionId) {
      setLoading(true);
      setError(null);
      sessionService
        .getSessionQrBlobUrl(resolvedSessionId, 320, 320)
        .then((url) => {
          if (active) {
            objectUrl = url;
            setQrUrl(url);
          }
        })
        .catch((err) => {
          if (active) setError(err.message || 'Failed to load QR code');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, resolvedSessionId]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const copyCode = () => {
    if (resolvedJoinCode) {
      navigator.clipboard.writeText(resolvedJoinCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Projected Classroom QR" maxWidth="480px">
      <div
        ref={containerRef}
        className={`flex flex-col items-center text-center space-y-4 ${
          isFullscreen
            ? 'fixed inset-0 z-50 bg-surface justify-center p-6 sm:p-10 overflow-y-auto'
            : ''
        }`}
      >
        {isFullscreen && (
          <button
            onClick={handleToggleFullscreen}
            className="absolute top-5 right-5 flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary font-label-md text-label-md font-semibold border border-border-neutral transition-colors cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">fullscreen_exit</span>
            <span>Exit Full Screen</span>
          </button>
        )}

        <p className="font-body-sm text-body-sm text-text-secondary max-w-md">
          Project this QR code or announce the 6-character access PIN for students to join instantly on phone or laptop.
        </p>

        {/* QR Code Container */}
        <div
          className={`bg-surface border-2 border-border-neutral rounded-xl flex items-center justify-center p-4 shadow-sm relative ${
            isFullscreen ? 'w-72 h-72 sm:w-96 sm:h-96' : 'w-64 h-64'
          }`}
        >
          {loading && (
            <div className="w-8 h-8 border-3 border-primary-container border-t-transparent rounded-full animate-spin"></div>
          )}
          {error && <span className="font-label-sm text-label-sm text-error font-semibold">{error}</span>}
          {!loading && !error && qrUrl && (
            <img
              src={qrUrl}
              alt={`QR Code for join code ${resolvedJoinCode}`}
              className="w-full h-full object-contain rounded-lg"
            />
          )}
          {!loading && !error && !qrUrl && (
            <svg
              className={isFullscreen ? 'w-60 h-60 sm:w-80 sm:h-80 text-text-primary' : 'w-48 h-48 text-text-primary'}
              fill="currentColor"
              viewBox="0 0 120 120"
            >
              <rect fill="none" height="30" rx="3" stroke="currentColor" strokeWidth="6" width="30" x="10" y="10"></rect>
              <rect height="12" rx="1.5" width="12" x="19" y="19"></rect>
              <rect fill="none" height="30" rx="3" stroke="currentColor" strokeWidth="6" width="30" x="80" y="10"></rect>
              <rect height="12" rx="1.5" width="12" x="89" y="19"></rect>
              <rect fill="none" height="30" rx="3" stroke="currentColor" strokeWidth="6" width="30" x="10" y="80"></rect>
              <rect height="12" rx="1.5" width="12" x="19" y="89"></rect>
              <rect height="6" width="6" x="46" y="12"></rect>
              <rect height="6" width="6" x="58" y="12"></rect>
              <rect height="6" width="6" x="52" y="24"></rect>
              <rect height="6" width="6" x="64" y="24"></rect>
              <rect height="6" width="6" x="12" y="46"></rect>
              <rect height="6" width="6" x="24" y="52"></rect>
              <rect height="6" width="6" x="36" y="46"></rect>
              <rect height="12" width="12" x="46" y="46"></rect>
              <rect height="6" width="6" x="64" y="46"></rect>
              <rect height="6" width="12" x="76" y="46"></rect>
              <rect height="6" width="14" x="94" y="46"></rect>
              <rect height="12" width="6" x="102" y="58"></rect>
              <rect height="6" width="6" x="46" y="64"></rect>
              <rect height="6" width="12" x="58" y="64"></rect>
              <rect height="12" width="6" x="76" y="64"></rect>
              <rect height="6" width="6" x="88" y="64"></rect>
              <rect height="12" width="12" x="46" y="76"></rect>
              <rect height="6" width="6" x="64" y="76"></rect>
              <rect height="6" width="6" x="12" y="64"></rect>
              <rect height="6" width="6" x="24" y="64"></rect>
              <rect height="14" width="6" x="46" y="94"></rect>
              <rect height="6" width="12" x="58" y="102"></rect>
              <rect height="12" width="6" x="76" y="88"></rect>
              <rect height="14" width="12" x="88" y="94"></rect>
              <rect height="6" width="6" x="106" y="88"></rect>
            </svg>
          )}
        </div>

        {/* Big PIN Code display */}
        <div className={`w-full bg-surface-container rounded-xl p-4 border border-border-neutral ${isFullscreen ? 'max-w-md' : ''}`}>
          <div className="font-label-sm text-label-sm uppercase tracking-wider font-bold text-text-secondary mb-1">
            Session Access PIN
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="font-headline-sm text-2xl font-bold tracking-widest text-primary font-mono">
              {resolvedJoinCode}
            </span>
            <button
              onClick={copyCode}
              className="p-1.5 rounded-lg bg-surface border border-border-neutral text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors shadow-xs"
              title="Copy session PIN"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">
                {copiedCode ? 'check' : 'content_copy'}
              </span>
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className={`flex flex-wrap gap-2.5 w-full pt-1 ${isFullscreen ? 'max-w-md' : ''}`}>
          <button
            onClick={handleToggleFullscreen}
            className="py-2.5 px-4 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
            </span>
            <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
          </button>
          <button
            onClick={copyLink}
            className="flex-1 py-2.5 px-4 rounded-lg bg-primary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copiedLink ? 'check' : 'link'}
            </span>
            <span>{copiedLink ? 'Link Copied!' : 'Copy Direct Link'}</span>
          </button>
          {qrUrl && (
            <a
              href={qrUrl}
              download={`classpulse-qr-${resolvedJoinCode}.png`}
              className="py-2.5 px-4 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Download PNG</span>
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
};
