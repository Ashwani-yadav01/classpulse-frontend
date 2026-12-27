import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageShell } from '../../components/common/PageShell';
import { Alert } from '../../components/common/Alert';
import { attendanceService } from '../../services/attendanceService';

export const AttendanceSubmissionPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Course & Session State
  const [course, setCourse] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [myAttendance, setMyAttendance] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);

  // One-time self-enrollment state
  const [rollNumber, setRollNumber] = useState(user?.rollNumber || '');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (user?.rollNumber) {
      setRollNumber((prev) => prev || user.rollNumber);
    }
  }, [user]);

  // Daily serial number submission state
  const [serialNo, setSerialNo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);

  // Load course, active session, and student enrollment
  const loadCourseData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch public course information
      const courseData = await attendanceService.getPublicCourse(slug);
      setCourse(courseData);

      // 2. Fetch active session if any
      try {
        const sess = await attendanceService.getActiveSession(slug);
        setActiveSession(sess);
      } catch {
        setActiveSession(null);
      }

      // 3. If authenticated as student, check enrollment & personal stats
      if (isAuthenticated && user?.role === 'STUDENT') {
        try {
          const myStats = await attendanceService.getMyAttendance(slug);
          setMyAttendance(myStats);
          setIsEnrolled(true);
        } catch {
          // Not enrolled yet
          setIsEnrolled(false);
          setMyAttendance(null);
        }
      }
    } catch (err) {
      setError(err.message || 'Course not found or inactive.');
    } finally {
      setLoading(false);
    }
  }, [slug, isAuthenticated, user]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  // Handle One-Time Self Enrollment
  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!rollNumber.trim()) {
      setError('Please enter your Roll Number.');
      return;
    }

    setEnrolling(true);
    setError(null);
    try {
      const enrolled = await attendanceService.selfEnroll(slug, {
        rollNumber: rollNumber.trim().toUpperCase(),
      });
      setIsEnrolled(true);
      setMyAttendance(enrolled);
      setSuccessMsg(`Successfully registered in ${course.courseName} as Roll No ${enrolled.rollNumber}!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to enroll in course roster.');
    } finally {
      setEnrolling(false);
    }
  };

  // Handle Serial Number Daily Attendance Submission
  const handleSubmitAttendance = async (e) => {
    e.preventDefault();
    const num = Number(serialNo);
    if (!num || num < 1) {
      setError('Please enter a valid serial number.');
      return;
    }

    if (activeSession && num > activeSession.expectedStudentCount) {
      setError(`Serial number cannot exceed today's student headcount (${activeSession.expectedStudentCount}).`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await attendanceService.submitAttendance(slug, {
        serialNo: num,
      });

      // SILENT FLAGGING: System returns success even if duplicate
      setSubmissionSuccess({
        serialNo: res.serialNo,
        submittedAt: res.submittedAt,
        message: res.message || 'Attendance recorded successfully!',
      });

      // Refresh student attendance counters
      try {
        const updatedStats = await attendanceService.getMyAttendance(slug);
        setMyAttendance(updatedStats);
      } catch {
        // ignore
      }
    } catch (err) {
      setError(err.message || 'Failed to submit attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageShell wide={false}>
        <div className="p-12 text-center bg-surface rounded-xl border border-border-neutral">
          <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
          <p className="text-sm text-text-secondary mt-2">Loading classroom attendance...</p>
        </div>
      </PageShell>
    );
  }

  if (!course) {
    return (
      <PageShell wide={false}>
        <div className="p-8 text-center bg-surface rounded-xl border border-border-neutral space-y-3">
          <h2 className="text-xl font-bold text-text-primary">Course Not Found</h2>
          <p className="text-sm text-text-secondary">This attendance URL does not match any active semester classroom.</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm font-medium"
          >
            Go to Home
          </button>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell wide={false}>
      <div className="space-y-6">
        {/* Course Header Banner */}
        <div className="bg-surface rounded-xl p-6 border border-border-neutral shadow-xs text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-primary font-bold text-xs uppercase tracking-wider">
            <span className="material-symbols-outlined text-[16px]">school</span>
            {course.courseCode} &bull; {course.semester}
          </div>
          <h1 className="text-2xl font-bold font-serif text-text-primary">
            {course.courseName}
          </h1>
          <p className="text-xs text-text-secondary">
            Daily Attendance Portal &bull; Permanent Semester Link
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {successMsg && <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}

        {/* 1. NOT AUTHENTICATED OR NOT A STUDENT */}
        {!isAuthenticated ? (
          <div className="bg-surface rounded-xl p-6 border border-border-neutral text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-2xl">account_circle</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Student Sign-In Required</h2>
              <p className="text-xs text-text-secondary mt-1">
                Only signed-in student accounts can enroll in this class or submit daily serial-number attendance. Your login stays active for 30 days.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to={`/login?redirect=${encodeURIComponent(`/attendance/${slug}`)}`}
                state={{ role: 'STUDENT', from: `/attendance/${slug}` }}
                className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold transition-colors"
              >
                Sign In as Student
              </Link>
              <Link
                to={`/register?course=${encodeURIComponent(slug)}&redirect=${encodeURIComponent(`/attendance/${slug}`)}`}
                state={{ role: 'STUDENT', from: `/attendance/${slug}` }}
                className="px-5 py-2.5 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-xs font-bold transition-colors"
              >
                Register as Student
              </Link>
            </div>
          </div>
        ) : user?.role !== 'STUDENT' ? (
          <div className="bg-surface rounded-xl p-6 border border-border-neutral text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-2xl">school</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Student Account Required</h2>
              <p className="text-xs text-text-secondary mt-1">
                You are currently signed in as a <strong>Teacher</strong>. Only signed-in student accounts can register into a class or submit serial-number attendance from this link.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/teacher/attendance"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold transition-colors"
              >
                Go to Teacher Attendance
              </Link>
            </div>
          </div>
        ) : !isEnrolled ? (
          /* 2. ONE-TIME COURSE ENROLLMENT (STUDENT ENTER ROLL NUMBER) */
          <div className="bg-surface rounded-xl p-6 border border-border-neutral space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
              First-Time Course Registration
            </div>
            <h2 className="text-lg font-bold font-serif text-text-primary">
              Enroll in {course.courseName}
            </h2>
            <p className="text-xs text-text-secondary">
              {user?.rollNumber
                ? 'Your saved Student Roll Number is pre-filled below. Confirm once to enroll in this subject.'
                : 'Enter your official Roll Number / Student ID once. You will use this same link for the rest of the semester.'}
            </p>

            <form onSubmit={handleEnroll} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.fullName || ''}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-border-light text-text-secondary text-sm font-medium cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                  Your Email
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-border-light text-text-secondary text-sm font-medium cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                  Roll Number / Student ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026CS042"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-sm font-bold font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={enrolling}
                className="w-full py-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                {enrolling ? 'Enrolling...' : 'Complete Semester Enrollment'}
              </button>
            </form>
          </div>
        ) : submissionSuccess ? (
          /* 3. ATTENDANCE SUBMITTED CONFIRMATION */
          <div className="bg-surface rounded-xl p-6 border border-border-neutral text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <div>
              <h2 className="text-xl font-bold font-serif text-text-primary">
                Attendance Marked Successfully!
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Your presence has been recorded for today's session.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-surface-container-low border border-border-light text-center space-y-1">
              <div className="text-xs text-text-secondary font-medium uppercase tracking-wider">Assigned Serial Number</div>
              <div className="text-3xl font-mono font-bold text-primary">
                #{submissionSuccess.serialNo}
              </div>
              <div className="text-[11px] text-text-secondary font-mono pt-1">
                Submitted at: {new Date(submissionSuccess.submittedAt).toLocaleTimeString()}
              </div>
            </div>

            <p className="text-xs text-text-secondary">
              You can bookmark this URL. You will use this exact same link for tomorrow's attendance!
            </p>
          </div>
        ) : !activeSession ? (
          /* 4. ATTENDANCE CLOSED / NO ACTIVE SESSION */
          <div className="bg-surface rounded-xl p-6 border border-border-neutral text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 mx-auto rounded-full bg-surface-container flex items-center justify-center text-text-secondary">
              <span className="material-symbols-outlined text-2xl">event_busy</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Attendance is Currently Closed</h2>
              <p className="text-xs text-text-secondary mt-1">
                Your instructor opens the 24-hour attendance window during class after counting students. Please check back when class starts.
              </p>
            </div>
          </div>
        ) : (
          /* 5. ACTIVE SESSION: STUDENT ENTERS SERIAL NUMBER */
          <div className="bg-surface rounded-xl p-6 border border-border-neutral space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-xs font-bold text-green-800 uppercase tracking-wider">
                  Session Active Today
                </span>
              </div>
              <span className="text-xs text-text-secondary font-medium">
                Max Serial No: {activeSession.expectedStudentCount}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold font-serif text-text-primary">
                {activeSession.title || 'Today\'s Attendance Session'}
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Enter the daily Serial Number assigned to you by your teacher in class (between <strong>1</strong> and <strong>{activeSession.expectedStudentCount}</strong>).
              </p>
            </div>

            <form onSubmit={handleSubmitAttendance} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                  Your Daily Serial Number *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max={activeSession.expectedStudentCount}
                    required
                    value={serialNo}
                    onChange={(e) => setSerialNo(e.target.value)}
                    placeholder={`1 - ${activeSession.expectedStudentCount}`}
                    className="w-full px-4 py-3 rounded-lg bg-surface border-2 border-border-neutral text-center text-2xl font-bold font-mono text-primary focus:outline-none focus:border-primary placeholder:text-text-secondary/40"
                  />
                </div>
                <p className="text-[11px] text-text-secondary mt-1">
                  Notice: Submitting someone else's serial number is flagged as proxy attendance and will be penalized.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold text-sm uppercase tracking-wider transition-colors cursor-pointer shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Mark My Attendance'}
              </button>
            </form>
          </div>
        )}

        {/* Lifetime Student Stats Card */}
        {myAttendance && (
          <div className="bg-surface rounded-xl p-5 border border-border-neutral space-y-3 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-text-primary">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-primary">analytics</span>
                Your Lifetime Attendance Stats
              </span>
              <span className="font-mono text-text-secondary">Roll: {myAttendance.rollNumber}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-light">
                <div className="text-[10px] text-text-secondary uppercase">Sessions</div>
                <div className="text-base font-bold font-mono text-text-primary">{myAttendance.totalSessions}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-light">
                <div className="text-[10px] text-text-secondary uppercase">Present</div>
                <div className="text-base font-bold font-mono text-green-700">{myAttendance.presentCount}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-light">
                <div className="text-[10px] text-text-secondary uppercase">Absent</div>
                <div className="text-base font-bold font-mono text-red-600">{myAttendance.absentCount}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-light">
                <div className="text-[10px] text-text-secondary uppercase">Attendance</div>
                <div className="text-base font-bold font-mono text-primary">{myAttendance.attendancePercentage}%</div>
              </div>
            </div>

            {myAttendance.defaultedCount > 0 && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">warning</span>
                <span>You have <strong>{myAttendance.defaultedCount}</strong> proxy / default penalty flag(s) on your record.</span>
              </div>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
};
