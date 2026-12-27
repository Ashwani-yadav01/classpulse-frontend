import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { attendanceService } from '../../services/attendanceService';

export const CourseQrModal = ({ isOpen, onClose, course }) => {
  const [qrUrl, setQrUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const courseUrl = course ? `${window.location.origin}/attendance/${course.slug}` : '';

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    if (isOpen && course?.id) {
      setLoading(true);
      setError(null);
      attendanceService
        .getCourseQrBlobUrl(course.id, 320, 320)
        .then((url) => {
          if (active) {
            objectUrl = url;
            setQrUrl(url);
          }
        })
        .catch((err) => {
          if (active) setError(err.message || 'Failed to load course QR code');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setQrUrl(null);
    }

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, course?.id]);

  const handleCopyLink = () => {
    if (!courseUrl) return;
    navigator.clipboard.writeText(courseUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (!course) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Course Enrollment & Attendance QR`}
      maxWidth="460px"
    >
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-primary text-xs font-bold uppercase tracking-wider">
            {course.courseCode} &bull; {course.semester}
            {course.academicYear ? ` • ${course.academicYear}` : ''}
          </div>
          <h3 className="text-lg font-bold font-serif text-text-primary">{course.courseName}</h3>
          <p className="text-xs text-text-secondary">
            Students scan this QR code or open the link while signed in with their Student account to enroll once and mark daily serial-number attendance.
          </p>
        </div>

        <div className="w-64 h-64 bg-surface border-2 border-border-neutral rounded-xl flex items-center justify-center p-4 shadow-sm">
          {loading && (
            <div className="w-8 h-8 border-3 border-primary-container border-t-transparent rounded-full animate-spin" />
          )}
          {error && <span className="text-xs text-error font-semibold">{error}</span>}
          {!loading && !error && qrUrl && (
            <img
              src={qrUrl}
              alt={`QR Code for ${course.courseCode}`}
              className="w-full h-full object-contain rounded-lg"
            />
          )}
        </div>

        <div className="w-full p-2.5 rounded-lg bg-surface-container-low border border-border-light font-mono text-[11px] text-text-primary break-all">
          {courseUrl}
        </div>

        <div className="flex flex-wrap gap-2.5 w-full pt-1">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex-1 py-2.5 px-4 rounded-lg bg-primary-container hover:bg-secondary text-on-primary text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copiedLink ? 'check' : 'link'}
            </span>
            <span>{copiedLink ? 'Link Copied!' : 'Copy Enrollment Link'}</span>
          </button>

          {qrUrl && (
            <a
              href={qrUrl}
              download={`classpulse-${course.slug}-qr.png`}
              className="py-2.5 px-4 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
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
