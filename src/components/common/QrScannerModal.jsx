import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Modal } from './Modal';

/**
 * Extracts either a 6-character session join PIN or an attendance course slug
 * from a scanned QR string or pasted URL.
 */
export const parseScannedQrValue = (rawValue) => {
  const text = (rawValue || '').trim();
  if (!text) return null;

  // Match URLs containing ?code=XXXXXX
  try {
    const url = new URL(text);
    const codeParam = url.searchParams.get('code');
    if (codeParam && /^[A-Za-z0-9]{4,16}$/.test(codeParam.trim())) {
      return { type: 'session', joinCode: codeParam.trim().toUpperCase(), raw: text };
    }
    const attendanceMatch = url.pathname.match(/\/attendance\/([^/?#]+)/i);
    if (attendanceMatch?.[1]) {
      return { type: 'attendance', slug: attendanceMatch[1], raw: text };
    }
  } catch {
    // Not a full URL; inspect raw string patterns below
  }

  const queryMatch = text.match(/[?&]code=([A-Za-z0-9]{4,16})/i);
  if (queryMatch?.[1]) {
    return { type: 'session', joinCode: queryMatch[1].toUpperCase(), raw: text };
  }

  const attendancePathMatch = text.match(/\/attendance\/([^/?#]+)/i);
  if (attendancePathMatch?.[1]) {
    return { type: 'attendance', slug: attendancePathMatch[1], raw: text };
  }

  if (/^[A-Za-z0-9]{6}$/.test(text)) {
    return { type: 'session', joinCode: text.toUpperCase(), raw: text };
  }

  return { type: 'unknown', raw: text };
};

export const QrScannerModal = ({
  isOpen,
  onClose,
  onScan,
  title = 'Scan Classroom QR Code',
  description = 'Point your camera at the QR code projected by your teacher.',
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const handledRef = useRef(false);

  const [cameraError, setCameraError] = useState(null);
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    handledRef.current = false;
    setCameraError(null);
    setStarting(true);

    const stopCamera = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera access is not available in this browser or requires HTTPS / localhost.'
        );
        setStarting(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        if (active) setStarting(false);

        const detector =
          typeof window !== 'undefined' && 'BarcodeDetector' in window
            ? new window.BarcodeDetector({ formats: ['qr_code'] })
            : null;

        const scanFrame = async () => {
          if (!active || handledRef.current) return;
          const v = videoRef.current;
          const canvas = canvasRef.current;

          if (v && canvas && v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
            let detectedValue = null;

            if (detector) {
              try {
                const barcodes = await detector.detect(v);
                if (barcodes?.length > 0 && barcodes[0].rawValue) {
                  detectedValue = barcodes[0].rawValue;
                }
              } catch {
                // Fall back to jsQR below
              }
            }

            if (!detectedValue) {
              canvas.width = v.videoWidth;
              canvas.height = v.videoHeight;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height, {
                  inversionAttempts: 'dontInvert',
                });
                if (code?.data) {
                  detectedValue = code.data;
                }
              }
            }

            if (detectedValue && !handledRef.current) {
              const parsed = parseScannedQrValue(detectedValue);
              if (parsed && parsed.type !== 'unknown') {
                handledRef.current = true;
                stopCamera();
                onScan(parsed);
                return;
              }
            }
          }

          rafRef.current = requestAnimationFrame(scanFrame);
        };

        rafRef.current = requestAnimationFrame(scanFrame);
      } catch (err) {
        if (!active) return;
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setCameraError('Camera permission was denied. Please allow camera access and try again.');
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
          setCameraError('No camera was found on this device.');
        } else {
          setCameraError(err?.message || 'Unable to start camera for QR scanning.');
        }
        setStarting(false);
      }
    };

    startCamera();

    return () => {
      active = false;
      stopCamera();
    };
  }, [isOpen, onScan]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="440px">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-xs sm:text-sm text-text-secondary">{description}</p>

        <div className="relative w-full aspect-square max-w-[320px] rounded-xl overflow-hidden bg-black border border-border-neutral flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />

          {!cameraError && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 rounded-2xl border-2 border-primary-container shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
            </div>
          )}

          {starting && !cameraError && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2 text-white">
              <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-semibold">Starting camera…</span>
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 bg-surface-container p-5 flex flex-col items-center justify-center gap-2 text-center">
              <span className="material-symbols-outlined text-[32px] text-error">videocam_off</span>
              <p className="text-xs font-semibold text-error leading-relaxed">{cameraError}</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-xs font-bold border border-border-neutral transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </Modal>
  );
};
