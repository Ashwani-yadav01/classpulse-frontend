import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/common/PageShell';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { attendanceService } from '../../services/attendanceService';

export const StudentAttendanceDashboardPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick join by course link or slug
  const [courseLinkInput, setCourseLinkInput] = useState('');

  // Date-wise history modal state
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await attendanceService.getStudentCourses();
      setCourses(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load your enrolled subjects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleOpenHistory = async (course) => {
    setSelectedCourse(course);
    setIsHistoryModalOpen(true);
    setHistoryLoading(true);
    try {
      const history = await attendanceService.getStudentCourseHistory(course.slug);
      setHistoryRecords(history || []);
    } catch (err) {
      setError(err.message || 'Failed to load attendance history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleQuickJoinCourse = (e) => {
    e.preventDefault();
    const raw = courseLinkInput.trim();
    if (!raw) return;
    const match = raw.match(/\/attendance\/([^/?#]+)/i);
    const slug = (match ? match[1] : raw).replace(/^\/+|\/+$/g, '');
    if (!slug) return;
    navigate(`/attendance/${slug}`);
  };

  return (
    <PageShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border-neutral">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <span className="material-symbols-outlined text-[16px]">school</span>
              Student Portal &bull; Attendance
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-text-primary mt-1">
              My Subject-Wise Attendance
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Track your classes, days present, and overall attendance percentage across all enrolled subjects.
            </p>
          </div>

          <form onSubmit={handleQuickJoinCourse} className="flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={courseLinkInput}
              onChange={(e) => setCourseLinkInput(e.target.value)}
              placeholder="Paste course link or code..."
              className="w-56 sm:w-64 px-3 py-2 rounded-lg bg-surface border border-border-neutral text-xs text-text-primary focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!courseLinkInput.trim()}
              className="px-3.5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              Join Course
            </button>
          </form>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {loading ? (
          <div className="p-12 text-center bg-surface rounded-xl border border-border-neutral">
            <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
            <p className="text-sm text-text-secondary mt-2">Loading your enrolled subjects...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 text-center bg-surface rounded-xl border border-border-neutral space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-3xl">menu_book</span>
            </div>
            <h3 className="text-lg font-bold text-text-primary">No Enrolled Subjects Yet</h3>
            <p className="text-sm text-text-secondary max-w-md mx-auto">
              You are not currently enrolled in any semester courses. Use the permanent link provided by your teacher to join a subject.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course) => (
              <div
                key={course.courseId}
                className="bg-surface rounded-xl border border-border-neutral hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-surface-container text-primary uppercase tracking-wide">
                      {course.courseCode}
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {course.semester}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold font-serif text-text-primary line-clamp-1">
                      {course.courseName}
                    </h3>
                    <p className="text-xs text-text-secondary mt-0.5">Instructor: {course.teacherName}</p>
                    <p className="text-[11px] font-mono text-text-secondary">Roll No: {course.rollNumber}</p>
                  </div>

                  {/* Attendance Stats Cards */}
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="p-2 rounded-lg bg-surface-container-lowest border border-border-light">
                      <div className="text-[10px] text-text-secondary uppercase">Classes</div>
                      <div className="text-base font-bold font-mono text-text-primary mt-0.5">
                        {course.totalSessions}
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-surface-container-lowest border border-border-light">
                      <div className="text-[10px] text-text-secondary uppercase">Present</div>
                      <div className="text-base font-bold font-mono text-green-700 mt-0.5">
                        {course.presentCount}
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-surface-container-lowest border border-border-light">
                      <div className="text-[10px] text-text-secondary uppercase">Absent</div>
                      <div className="text-base font-bold font-mono text-red-600 mt-0.5">
                        {course.absentCount}
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar & Percentage */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-text-secondary">Attendance Rate</span>
                      <span className={course.attendancePercentage >= 75 ? 'text-green-700 font-mono text-sm' : 'text-red-600 font-mono text-sm'}>
                        {course.attendancePercentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          course.attendancePercentage >= 75 ? 'bg-green-600' : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(course.attendancePercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-5 py-3 bg-surface-container-low border-t border-border-neutral flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenHistory(course)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">history</span>
                    View History
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/attendance/${course.slug}`)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                    Today's Class
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Date-Wise Attendance History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`Attendance History — ${selectedCourse?.courseName || ''}`}
        maxWidth="640px"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-text-secondary border-b border-border-neutral pb-2">
            <span>Subject: <strong>{selectedCourse?.courseCode}</strong> ({selectedCourse?.semester})</span>
            <span className="font-mono">Roll: {selectedCourse?.rollNumber}</span>
          </div>

          {historyLoading ? (
            <div className="p-8 text-center">
              <span className="material-symbols-outlined text-3xl text-primary animate-spin">progress_activity</span>
              <p className="text-xs text-text-secondary mt-1">Loading lecture dates...</p>
            </div>
          ) : historyRecords.length === 0 ? (
            <div className="p-8 text-center text-text-secondary text-sm">
              No class sessions have been conducted for this course yet.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[60vh]">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low text-text-secondary uppercase tracking-wider text-[11px] sticky top-0">
                  <tr>
                    <th className="p-3">Class Date</th>
                    <th className="p-3">Lecture Name / Topic</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light font-sans">
                  {historyRecords.map((record) => (
                    <tr key={record.sessionId} className="hover:bg-surface-container-low/50">
                      <td className="p-3 font-mono font-bold text-text-primary whitespace-nowrap">
                        {record.sessionDate}
                      </td>
                      <td className="p-3 text-text-primary font-medium">
                        {record.lectureTitle}
                      </td>
                      <td className="p-3 text-right">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                          record.status === 'PRESENT'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            record.status === 'PRESENT' ? 'bg-green-600' : 'bg-red-600'
                          }`} />
                          {record.status === 'PRESENT' ? 'Present' : 'Absent'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>
    </PageShell>
  );
};
