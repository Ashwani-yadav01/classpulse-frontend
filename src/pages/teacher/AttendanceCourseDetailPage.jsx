import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/common/PageShell';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { CourseQrModal } from '../../components/common/CourseQrModal';
import { attendanceService } from '../../services/attendanceService';

export const AttendanceCourseDetailPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('daily'); // 'daily' | 'roster' | 'export'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Course & Roster Data
  const [course, setCourse] = useState(null);
  const [roster, setRoster] = useState([]);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Today's Live Attendance Session
  const [dailySessionSummary, setDailySessionSummary] = useState(null);
  const [openingSession, setOpeningSession] = useState(false);
  const [expectedCount, setExpectedCount] = useState('');
  const [lectureTitle, setLectureTitle] = useState('');

  // Past Classes History
  const [pastSessions, setPastSessions] = useState([]);
  const [showAllPast, setShowAllPast] = useState(false);
  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [inspectSummary, setInspectSummary] = useState(null);
  const [loadingInspect, setLoadingInspect] = useState(false);

  // Modals
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkImporting, setBulkImporting] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);
  const [isDeductModalOpen, setIsDeductModalOpen] = useState(false);
  const [selectedRecordForDeduct, setSelectedRecordForDeduct] = useState(null);
  const [deductReason, setDeductReason] = useState('Duplicate serial number proxy violation');

  // New Student Form
  const [newRollNo, setNewRollNo] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [addingStudent, setAddingStudent] = useState(false);

  // Load course details and roster
  const loadCourseData = useCallback(async () => {
    try {
      const courses = await attendanceService.getTeacherCourses();
      const current = courses.find((c) => c.id === courseId);
      if (!current) {
        throw new Error('Course not found');
      }
      setCourse(current);

      const rosterData = await attendanceService.getCourseRoster(courseId);
      setRoster(rosterData || []);

      // Fetch previous classes history
      try {
        const past = await attendanceService.getTeacherPastSessions(courseId);
        setPastSessions(past || []);
      } catch {
        setPastSessions([]);
      }

      // Check if there is an active session for today
      try {
        const activeSess = await attendanceService.getActiveSession(current.slug);
        if (activeSess && activeSess.id) {
          const summary = await attendanceService.getSessionSummary(activeSess.id);
          setDailySessionSummary(summary);
        } else {
          setDailySessionSummary(null);
        }
      } catch {
        // No active session is normal
        setDailySessionSummary(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load course information.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  // Open Today's Attendance Window
  const handleOpenSession = async (e) => {
    e.preventDefault();
    if (!expectedCount || expectedCount < 1) {
      setError('Please enter a valid student count (at least 1).');
      return;
    }

    setOpeningSession(true);
    setError(null);
    try {
      const created = await attendanceService.openDailySession(courseId, {
        expectedStudentCount: Number(expectedCount),
        title: lectureTitle.trim() || undefined,
      });
      const summary = await attendanceService.getSessionSummary(created.id);
      setDailySessionSummary(summary);
      setSuccessMsg(`Today's attendance window is now OPEN for ${expectedCount} students (24 hours valid)!`);
      setTimeout(() => setSuccessMsg(null), 4000);
      loadCourseData();
    } catch (err) {
      setError(err.message || 'Failed to open attendance session.');
    } finally {
      setOpeningSession(false);
    }
  };

  const handleInspectPastSession = async (sessionId) => {
    setLoadingInspect(true);
    setInspectModalOpen(true);
    try {
      const summary = await attendanceService.getSessionSummary(sessionId);
      setInspectSummary(summary);
    } catch (err) {
      setError(err.message || 'Failed to inspect session records.');
      setInspectModalOpen(false);
    } finally {
      setLoadingInspect(false);
    }
  };

  // Close Session & Trigger Brevo Alert
  const handleCloseSession = async () => {
    if (!dailySessionSummary?.session?.id) return;
    if (!window.confirm('Close today\'s attendance session now? Any duplicate serial numbers will trigger a Brevo alert email.')) {
      return;
    }

    try {
      const closed = await attendanceService.closeSession(dailySessionSummary.session.id);
      setDailySessionSummary(closed);
      setSuccessMsg('Session closed successfully! Any duplicate collisions have been dispatched to your email.');
      setTimeout(() => setSuccessMsg(null), 5000);
      loadCourseData();
    } catch (err) {
      setError(err.message || 'Failed to close attendance session.');
    }
  };

  // Deduct Attendance for Proxy Cheater
  const handleConfirmDeduct = async () => {
    if (!dailySessionSummary?.session?.id || !selectedRecordForDeduct) return;
    try {
      await attendanceService.deductAttendance(
        dailySessionSummary.session.id,
        selectedRecordForDeduct.id,
        { reason: deductReason }
      );
      setSuccessMsg(`Attendance deducted for student ${selectedRecordForDeduct.studentName} (${selectedRecordForDeduct.rollNumber}).`);
      setIsDeductModalOpen(false);
      setSelectedRecordForDeduct(null);
      // Refresh summary and roster
      const updated = await attendanceService.getSessionSummary(dailySessionSummary.session.id);
      setDailySessionSummary(updated);
      const rosterData = await attendanceService.getCourseRoster(courseId);
      setRoster(rosterData || []);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to deduct attendance.');
    }
  };

  // Clear Flag for Genuine Student
  const handleClearFlag = async (record) => {
    if (!dailySessionSummary?.session?.id) return;
    try {
      await attendanceService.clearFlag(dailySessionSummary.session.id, record.id);
      setSuccessMsg(`Flag cleared for student ${record.studentName} (marked Present).`);
      const updated = await attendanceService.getSessionSummary(dailySessionSummary.session.id);
      setDailySessionSummary(updated);
      const rosterData = await attendanceService.getCourseRoster(courseId);
      setRoster(rosterData || []);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to clear flag.');
    }
  };

  // Teacher manually enrolls student
  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!newRollNo.trim() || !newFullName.trim() || !newEmail.trim()) {
      setError('Please fill in Roll Number, Full Name, and Email.');
      return;
    }

    setAddingStudent(true);
    setError(null);
    try {
      await attendanceService.teacherAddStudent(courseId, {
        rollNumber: newRollNo.trim(),
        fullName: newFullName.trim(),
        email: newEmail.trim(),
      });
      setSuccessMsg(`Student ${newFullName} (${newRollNo}) enrolled successfully!`);
      setIsAddStudentOpen(false);
      setNewRollNo('');
      setNewFullName('');
      setNewEmail('');
      const rosterData = await attendanceService.getCourseRoster(courseId);
      setRoster(rosterData || []);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to enroll student.');
    } finally {
      setAddingStudent(false);
    }
  };

  const handleCopyUrl = () => {
    if (!course) return;
    const fullUrl = `${window.location.origin}/attendance/${course.slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const parseBulkStudents = (raw) => {
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.toLowerCase().startsWith('roll'))
      .map((line) => {
        const parts = line.includes('\t') ? line.split('\t') : line.split(',');
        return {
          rollNumber: (parts[0] || '').trim(),
          fullName: (parts[1] || '').trim(),
          email: (parts[2] || '').trim(),
        };
      })
      .filter((s) => s.rollNumber || s.fullName || s.email);
  };

  const handleBulkCsvFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBulkText(text);
    setBulkResult(null);
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const parsed = parseBulkStudents(bulkText);
    if (parsed.length === 0) {
      setError('Please enter or upload at least one student row (RollNumber, Full Name, Email).');
      return;
    }

    setBulkImporting(true);
    setError(null);
    setBulkResult(null);
    try {
      const res = await attendanceService.bulkAddStudents(courseId, parsed);
      setBulkResult(res);
      if (res.enrolledCount > 0) {
        setSuccessMsg(`Enrolled ${res.enrolledCount} student(s)${res.skippedCount ? `, skipped ${res.skippedCount}` : ''}.`);
        const rosterData = await attendanceService.getCourseRoster(courseId);
        setRoster(rosterData || []);
      }
    } catch (err) {
      setError(err.message || 'Bulk enrollment failed.');
    } finally {
      setBulkImporting(false);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <div className="p-12 text-center bg-surface rounded-xl border border-border-neutral">
          <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
          <p className="text-sm text-text-secondary mt-2">Loading course workspace...</p>
        </div>
      </PageShell>
    );
  }

  if (!course) {
    return (
      <PageShell>
        <div className="p-8 text-center bg-surface rounded-xl border border-border-neutral space-y-3">
          <h2 className="text-xl font-bold text-text-primary">Course Not Found</h2>
          <p className="text-sm text-text-secondary">The requested semester course could not be located.</p>
          <button
            onClick={() => navigate('/teacher/attendance')}
            className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm font-medium"
          >
            Back to Courses
          </button>
        </div>
      </PageShell>
    );
  }

  const isSessionOpen = dailySessionSummary?.session?.status === 'OPEN';
  const hasCollisions = (dailySessionSummary?.collisions || []).length > 0;

  return (
    <PageShell>
      <div className="space-y-6">
        {/* Course Top Header */}
        <div className="bg-surface rounded-xl p-6 border border-border-neutral shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <button
                  type="button"
                  onClick={() => navigate('/teacher/attendance')}
                  className="hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  All Courses
                </button>
                <span>&bull;</span>
                <span>{course.courseCode}</span>
                <span>&bull;</span>
                <span>{course.semester}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-text-primary mt-1">
                {course.courseName}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => attendanceService.downloadExcelExport(course.id, `${course.courseCode}_Attendance.xlsx`)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-green-700">table_view</span>
                Export Excel (.xlsx)
              </button>
            </div>
          </div>

          {/* Permanent URL Bar */}
          <div className="p-3 rounded-lg bg-surface-container-low border border-border-light flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[20px] text-primary shrink-0">link</span>
              <div className="min-w-0">
                <span className="text-xs text-text-secondary font-medium">Permanent Semester Student Link: </span>
                <span className="font-mono text-xs font-bold text-text-primary truncate block sm:inline">
                  {window.location.origin}/attendance/{course.slug}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-border-neutral text-xs font-semibold text-primary hover:bg-surface-container transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {copiedUrl ? 'check' : 'content_copy'}
                </span>
                <span>{copiedUrl ? 'Copied Link' : 'Copy Student Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                <span>Show QR</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-border-neutral pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('daily')}
              className={`pb-2.5 px-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'daily'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">event_available</span>
              Today's Attendance
              {isSessionOpen && (
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`pb-2.5 px-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'roster'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">group</span>
              Student Roster ({roster.length})
            </button>
          </div>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {successMsg && <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}

        {/* TAB 1: TODAY'S ATTENDANCE */}
        {activeTab === 'daily' && (
          <div className="space-y-6">
            {!isSessionOpen ? (
              /* No Active Session - Open Window Form */
              <div className="bg-surface rounded-xl p-6 border border-border-neutral shadow-xs">
                <div className="max-w-xl space-y-4">
                  <div className="flex items-center gap-2 text-primary font-bold text-sm">
                    <span className="material-symbols-outlined text-[20px]">timer</span>
                    Take Attendance Today
                  </div>
                  <h2 className="text-xl font-bold font-serif text-text-primary">
                    Count Classroom Students & Open Attendance
                  </h2>
                  <p className="text-sm text-text-secondary">
                    Physically count the students present in class right now. Set the headcount below.
                    Students will not be able to fill serial numbers higher than this number. The attendance window
                    will stay open for <strong>24 hours</strong>.
                  </p>

                  <form onSubmit={handleOpenSession} className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                          Today's Student Headcount *
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="1"
                            max="1000"
                            required
                            value={expectedCount}
                            onChange={(e) => setExpectedCount(e.target.value)}
                            placeholder="e.g. 42"
                            className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-base font-bold font-mono focus:outline-none focus:border-primary"
                          />
                          <span className="absolute right-3 top-3 text-xs text-text-secondary">heads</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                          Lecture Topic / Note (Optional)
                        </label>
                        <input
                          type="text"
                          value={lectureTitle}
                          onChange={(e) => setLectureTitle(e.target.value)}
                          placeholder="e.g. Lecture 14 - Recursion"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={openingSession}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold text-sm shadow-sm transition-all cursor-pointer disabled:opacity-50"
                    >
                      {openingSession ? (
                        <>
                          <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                          Opening Window...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
                          Open Attendance {expectedCount ? `for ${expectedCount} Students` : ''}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              /* Session Active - Live Submissions & Duplicate Collisions */
              <div className="space-y-5">
                {/* Live Status Bar */}
                <div className="bg-surface rounded-xl p-5 border border-border-neutral flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl animate-pulse">sensors</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-text-primary">Attendance Window Active</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-green-800 uppercase">
                          OPEN (24h)
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary mt-0.5">
                        Students must submit serial numbers between 1 and {dailySessionSummary.expectedStudentCount}.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCloseSession()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">stop_circle</span>
                      Close Session & Send Brevo Report
                    </button>
                  </div>
                </div>

                {/* Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-surface p-4 rounded-xl border border-border-neutral text-center">
                    <div className="text-xs text-text-secondary font-medium uppercase tracking-wider">Counted Headcount</div>
                    <div className="text-2xl font-bold font-mono text-text-primary mt-1">
                      {dailySessionSummary.expectedStudentCount}
                    </div>
                  </div>

                  <div className="bg-surface p-4 rounded-xl border border-border-neutral text-center">
                    <div className="text-xs text-text-secondary font-medium uppercase tracking-wider">Recorded Submissions</div>
                    <div className="text-2xl font-bold font-mono text-text-primary mt-1">
                      {dailySessionSummary.totalSubmissions} / {dailySessionSummary.expectedStudentCount}
                    </div>
                  </div>

                  <div className={`p-4 rounded-xl border text-center ${
                    hasCollisions ? 'bg-red-50 border-red-300 text-red-800' : 'bg-surface border-border-neutral'
                  }`}>
                    <div className="text-xs font-medium uppercase tracking-wider">
                      {hasCollisions ? '⚠️ Duplicate Collisions' : 'Flagged Submissions'}
                    </div>
                    <div className={`text-2xl font-bold font-mono mt-1 ${hasCollisions ? 'text-red-700' : 'text-text-primary'}`}>
                      {dailySessionSummary.flaggedCount}
                    </div>
                  </div>
                </div>

                {/* Collision Alert Box */}
                {hasCollisions && (
                  <div className="bg-red-50 rounded-xl p-5 border-2 border-red-300 space-y-3">
                    <div className="flex items-center gap-2 text-red-800 font-bold text-sm">
                      <span className="material-symbols-outlined text-red-600 text-[22px]">warning</span>
                      Anti-Cheat Alert: Conflicting Serial Numbers Detected!
                    </div>
                    <p className="text-xs text-red-700">
                      The following serial numbers were claimed by multiple students. This indicates attempted proxy attendance.
                      You can penalize and deduct attendance using the buttons below.
                    </p>

                    <div className="space-y-3 pt-1">
                      {dailySessionSummary.collisions.map((collision) => (
                        <div key={collision.serialNo} className="bg-surface rounded-lg p-3.5 border border-red-200 space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold text-red-900 border-b border-red-100 pb-2">
                            <span>Serial Number #{collision.serialNo}</span>
                            <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-mono text-[11px]">
                              {collision.collisionCount} Conflicting Students
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                            {collision.conflictingRecords.map((rec) => (
                              <div
                                key={rec.id}
                                className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                                  rec.status === 'DEDUCTED'
                                    ? 'bg-red-100/50 border-red-300'
                                    : rec.status === 'CLEARED'
                                    ? 'bg-green-50 border-green-200'
                                    : 'bg-surface border-border-neutral'
                                }`}
                              >
                                <div>
                                  <div className="font-bold text-text-primary">{rec.studentName}</div>
                                  <div className="text-[11px] text-text-secondary">Roll: {rec.rollNumber}</div>
                                  <div className="text-[10px] text-text-secondary font-mono mt-0.5">
                                    Submitted: {new Date(rec.submittedAt).toLocaleTimeString()}
                                  </div>
                                  <div className="mt-1">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      rec.status === 'DEDUCTED'
                                        ? 'bg-red-600 text-white'
                                        : rec.status === 'CLEARED'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-red-100 text-red-800'
                                    }`}>
                                      {rec.status}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex flex-col gap-1.5 shrink-0">
                                  {rec.status !== 'DEDUCTED' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedRecordForDeduct(rec);
                                        setIsDeductModalOpen(true);
                                      }}
                                      className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-semibold text-[11px] transition-colors cursor-pointer"
                                    >
                                      Deduct Attendance
                                    </button>
                                  )}
                                  {rec.status !== 'CLEARED' && (
                                    <button
                                      type="button"
                                      onClick={() => handleClearFlag(rec)}
                                      className="px-2.5 py-1 rounded bg-surface border border-green-600 text-green-700 hover:bg-green-50 font-semibold text-[11px] transition-colors cursor-pointer"
                                    >
                                      Mark Genuine
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submissions Table */}
                <div className="bg-surface rounded-xl border border-border-neutral overflow-hidden shadow-xs">
                  <div className="p-4 border-b border-border-neutral flex items-center justify-between">
                    <h3 className="font-bold text-sm text-text-primary">
                      All Daily Submissions ({dailySessionSummary.records.length})
                    </h3>
                  </div>

                  {dailySessionSummary.records.length === 0 ? (
                    <div className="p-8 text-center text-text-secondary text-sm">
                      No students have submitted their serial number yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-surface-container-low text-text-secondary border-b border-border-neutral uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="p-3">Serial No</th>
                            <th className="p-3">Roll No</th>
                            <th className="p-3">Student Name</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">Submitted At</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-light font-sans">
                          {dailySessionSummary.records.map((r) => (
                            <tr key={r.id} className="hover:bg-surface-container-low/50">
                              <td className="p-3 font-mono font-bold text-text-primary text-sm">
                                #{r.serialNo}
                              </td>
                              <td className="p-3 font-semibold text-text-primary">{r.rollNumber}</td>
                              <td className="p-3 font-medium text-text-primary">{r.studentName}</td>
                              <td className="p-3 text-text-secondary">{r.studentEmail}</td>
                              <td className="p-3 font-mono text-text-secondary text-[11px]">
                                {new Date(r.submittedAt).toLocaleTimeString()}
                              </td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                  r.status === 'PRESENT'
                                    ? 'bg-green-100 text-green-800'
                                    : r.status === 'CLEARED'
                                    ? 'bg-green-100 text-green-800'
                                    : r.status === 'FLAGGED'
                                    ? 'bg-yellow-100 text-yellow-900 border border-yellow-300'
                                    : r.status === 'DEDUCTED'
                                    ? 'bg-red-100 text-red-800 font-bold'
                                    : 'bg-surface-container text-text-secondary'
                                }`}>
                                  {r.status}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <div className="inline-flex items-center gap-1">
                                  {r.status !== 'DEDUCTED' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedRecordForDeduct(r);
                                        setIsDeductModalOpen(true);
                                      }}
                                      className="px-2 py-1 rounded text-[11px] text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                                    >
                                      Deduct
                                    </button>
                                  )}
                                  {r.status === 'FLAGGED' && (
                                    <button
                                      type="button"
                                      onClick={() => handleClearFlag(r)}
                                      className="px-2 py-1 rounded text-[11px] text-green-700 hover:bg-green-50 font-semibold cursor-pointer"
                                    >
                                      Clear
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Previous Classes History Table */}
            <div className="bg-surface rounded-xl p-6 border border-border-neutral shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-neutral pb-3">
                <div>
                  <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                    <span className="material-symbols-outlined text-[18px]">history_edu</span>
                    Previous Classes History
                  </div>
                  <h3 className="text-lg font-bold font-serif text-text-primary mt-0.5">
                    Past Lectures & Attendance Record
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Review when classes were conducted, lecture topics, and how many students were present.
                  </p>
                </div>

                {pastSessions.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllPast(!showAllPast)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-xs font-semibold text-text-primary transition-colors cursor-pointer self-start sm:self-center"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {showAllPast ? 'unfold_less' : 'unfold_more'}
                    </span>
                    <span>{showAllPast ? 'Show Past 5 Classes' : `View All (${pastSessions.length}) Classes`}</span>
                  </button>
                )}
              </div>

              {pastSessions.length === 0 ? (
                <div className="p-8 text-center text-text-secondary text-sm">
                  <span className="material-symbols-outlined text-3xl text-text-secondary mb-2 block">event_busy</span>
                  No previous classes recorded for this subject yet. When you open and conduct attendance sessions, their history will appear here.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-container-low text-text-secondary border-b border-border-neutral uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="p-3">Date</th>
                        <th className="p-3">Name of Lecture / Topic</th>
                        <th className="p-3">How Many Were Present</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-light font-sans">
                      {(showAllPast ? pastSessions : pastSessions.slice(0, 5)).map((sess) => (
                        <tr key={sess.sessionId} className="hover:bg-surface-container-low/50">
                          <td className="p-3 font-mono font-bold text-text-primary whitespace-nowrap">
                            {sess.sessionDate}
                          </td>
                          <td className="p-3 text-text-primary font-medium">
                            {sess.lectureTitle || <span className="text-text-secondary italic">Regular Lecture</span>}
                          </td>
                          <td className="p-3 font-mono">
                            <span className="font-bold text-green-700">{sess.presentCount} Present</span>
                            <span className="text-text-secondary"> (out of {sess.expectedHeadcount} counted)</span>
                            {sess.flaggedCount > 0 && (
                              <span className="ml-2 text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded text-[10px] font-bold border border-amber-200">
                                {sess.flaggedCount} Flagged
                              </span>
                            )}
                            {sess.deductedCount > 0 && (
                              <span className="ml-1 text-red-700 bg-red-50 px-1.5 py-0.5 rounded text-[10px] font-bold border border-red-200">
                                {sess.deductedCount} Deducted
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              sess.status === 'OPEN'
                                ? 'bg-green-100 text-green-800 animate-pulse'
                                : 'bg-surface-container text-text-secondary'
                            }`}>
                              {sess.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleInspectPastSession(sess.sessionId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[14px]">visibility</span>
                              Inspect Records
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT ROSTER & LIFETIME STATS */}
        {activeTab === 'roster' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold font-serif text-text-primary">Semester Student Roster</h2>
                <p className="text-xs text-text-secondary">
                  Lifetime attendance counters, present/absent days, and proxy violation default counts.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setBulkResult(null);
                    setIsBulkModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">upload_file</span>
                  Bulk CSV / Paste
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">person_add</span>
                  Enroll Student
                </button>
              </div>
            </div>

            <div className="bg-surface rounded-xl border border-border-neutral overflow-hidden shadow-xs">
              {roster.length === 0 ? (
                <div className="p-8 text-center text-text-secondary text-sm">
                  No students enrolled in this course yet. Students can self-register using the semester link, or you can enroll them above.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-container-low text-text-secondary border-b border-border-neutral uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="p-3">Roll Number</th>
                        <th className="p-3">Student Name</th>
                        <th className="p-3">Email Address</th>
                        <th className="p-3 text-center">Total Sessions</th>
                        <th className="p-3 text-center">Days Present</th>
                        <th className="p-3 text-center">Days Absent</th>
                        <th className="p-3 text-center">Times Defaulted</th>
                        <th className="p-3 text-right">Attendance %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-light font-sans">
                      {roster.map((s) => (
                        <tr key={s.rosterId} className="hover:bg-surface-container-low/50">
                          <td className="p-3 font-mono font-bold text-text-primary">{s.rollNumber}</td>
                          <td className="p-3 font-semibold text-text-primary">{s.fullName}</td>
                          <td className="p-3 text-text-secondary">{s.email}</td>
                          <td className="p-3 text-center font-mono font-bold text-text-secondary">{s.totalSessions}</td>
                          <td className="p-3 text-center font-mono font-bold text-green-700">{s.presentCount}</td>
                          <td className="p-3 text-center font-mono font-bold text-red-600">{s.absentCount}</td>
                          <td className="p-3 text-center">
                            {s.defaultedCount > 0 ? (
                              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800">
                                ⚠️ {s.defaultedCount}
                              </span>
                            ) : (
                              <span className="text-text-secondary font-mono">0</span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <span className={`font-mono font-bold text-sm ${
                              s.attendancePercentage >= 75 ? 'text-green-700' : 'text-red-600'
                            }`}>
                              {s.attendancePercentage}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Enroll Student Modal */}
      <Modal
        isOpen={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        title="Enroll Student in Roster"
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Roll Number *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 2026CS042"
              value={newRollNo}
              onChange={(e) => setNewRollNo(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-border-neutral text-sm text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Alice Smith"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-border-neutral text-sm text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="e.g. alice@college.edu"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-border-neutral text-sm text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-neutral">
            <button
              type="button"
              onClick={() => setIsAddStudentOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addingStudent}
              className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {addingStudent ? 'Enrolling...' : 'Enroll Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Deduct Attendance Confirmation Modal */}
      <Modal
        isOpen={isDeductModalOpen}
        onClose={() => setIsDeductModalOpen(false)}
        title="Deduct Attendance (Proxy Penalty)"
      >
        <div className="space-y-4">
          <p className="text-xs text-text-secondary">
            You are about to deduct attendance for student{' '}
            <strong className="text-text-primary">{selectedRecordForDeduct?.studentName}</strong> (
            {selectedRecordForDeduct?.rollNumber}). This will mark them <strong>DEDUCTED</strong> and increment their defaulted counter.
          </p>

          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Deduction Reason / Violation Note
            </label>
            <input
              type="text"
              value={deductReason}
              onChange={(e) => setDeductReason(e.target.value)}
              placeholder="e.g. Caught using someone else's serial number"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-border-neutral text-sm text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-neutral">
            <button
              type="button"
              onClick={() => setIsDeductModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDeduct}
              className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Confirm Deduction
            </button>
          </div>
        </div>
      </Modal>

      {/* Inspect Past Session Modal */}
      <Modal
        isOpen={inspectModalOpen}
        onClose={() => {
          setInspectModalOpen(false);
          setInspectSummary(null);
        }}
        title={`Class Records — ${inspectSummary?.session?.sessionDate || 'Session'}`}
        maxWidth="760px"
      >
        {loadingInspect ? (
          <div className="p-10 text-center">
            <span className="material-symbols-outlined text-3xl text-primary animate-spin">progress_activity</span>
            <p className="text-xs text-text-secondary mt-2">Loading session records...</p>
          </div>
        ) : !inspectSummary ? (
          <div className="p-6 text-center text-text-secondary text-sm">
            Could not retrieve details for this session.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-surface-container-low rounded-lg text-xs border border-border-light">
              <div>
                <span className="text-text-secondary">Lecture: </span>
                <strong className="text-text-primary">
                  {inspectSummary.session?.lectureTitle || 'Regular Lecture'}
                </strong>
                <span className="text-text-secondary ml-3">Date: </span>
                <strong className="font-mono text-text-primary">
                  {inspectSummary.session?.sessionDate}
                </strong>
              </div>
              <div className="flex items-center gap-2 font-mono">
                <span>Counted: <strong>{inspectSummary.expectedStudentCount}</strong></span>
                <span>&bull;</span>
                <span className="text-green-700">Present: <strong>{inspectSummary.presentCount}</strong></span>
                {inspectSummary.flaggedCount > 0 && (
                  <>
                    <span>&bull;</span>
                    <span className="text-red-600">Flagged: <strong>{inspectSummary.flaggedCount}</strong></span>
                  </>
                )}
              </div>
            </div>

            {inspectSummary.records.length === 0 ? (
              <div className="p-8 text-center text-text-secondary text-sm">
                No attendance submissions recorded for this class.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[50vh]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-container-low text-text-secondary uppercase tracking-wider text-[11px] sticky top-0">
                    <tr>
                      <th className="p-2.5">Serial No</th>
                      <th className="p-2.5">Roll No</th>
                      <th className="p-2.5">Student Name</th>
                      <th className="p-2.5">Submitted At</th>
                      <th className="p-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light font-sans">
                    {inspectSummary.records.map((r) => (
                      <tr key={r.id} className="hover:bg-surface-container-low/50">
                        <td className="p-2.5 font-mono font-bold text-text-primary">#{r.serialNo}</td>
                        <td className="p-2.5 font-semibold text-text-primary">{r.rollNumber}</td>
                        <td className="p-2.5 text-text-primary">{r.studentName}</td>
                        <td className="p-2.5 font-mono text-text-secondary text-[11px]">
                          {new Date(r.submittedAt).toLocaleTimeString()}
                        </td>
                        <td className="p-2.5 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.status === 'PRESENT' || r.status === 'CLEARED'
                              ? 'bg-green-100 text-green-800'
                              : r.status === 'FLAGGED'
                              ? 'bg-yellow-100 text-yellow-900 border border-yellow-300'
                              : r.status === 'DEDUCTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-surface-container text-text-secondary'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      <CourseQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        course={course}
      />

      {/* Bulk CSV / Paste Enroll Modal */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Bulk Enroll Students (CSV or Paste)"
        maxWidth="560px"
      >
        <form onSubmit={handleBulkImport} className="space-y-4">
          <p className="text-xs text-text-secondary">
            Paste one student per line as <code className="font-mono bg-surface-container px-1 py-0.5 rounded">RollNumber, Full Name, Email</code> or upload a <code className="font-mono bg-surface-container px-1 py-0.5 rounded">.csv</code> file.
          </p>

          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Upload CSV File (Optional)
            </label>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleBulkCsvFile}
              className="block w-full text-xs text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-border-neutral file:text-xs file:font-semibold file:bg-surface-container file:text-text-primary hover:file:bg-surface-container-high cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Student Rows *
            </label>
            <textarea
              rows={6}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={`2025CS001, Ada Lovelace, ada@college.edu\n2025CS002, Alan Turing, alan@college.edu`}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-xs font-mono text-text-primary focus:outline-none focus:border-primary"
            />
            <div className="text-[11px] text-text-secondary mt-1">
              Detected rows: <strong>{parseBulkStudents(bulkText).length}</strong>
            </div>
          </div>

          {bulkResult && (
            <div className="p-3 rounded-lg bg-surface-container-low border border-border-light text-xs space-y-1.5">
              <div className="font-bold text-text-primary">
                Enrolled: <span className="text-green-700">{bulkResult.enrolledCount}</span> &bull; Skipped:{' '}
                <span className="text-amber-700">{bulkResult.skippedCount}</span>
              </div>
              {bulkResult.errors?.length > 0 && (
                <ul className="list-disc pl-4 text-red-700 space-y-0.5 max-h-28 overflow-y-auto">
                  {bulkResult.errors.map((errLine, idx) => (
                    <li key={idx}>{errLine}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-neutral">
            <button
              type="button"
              onClick={() => setIsBulkModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={bulkImporting}
              className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {bulkImporting ? 'Importing...' : 'Import Students'}
            </button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
};
