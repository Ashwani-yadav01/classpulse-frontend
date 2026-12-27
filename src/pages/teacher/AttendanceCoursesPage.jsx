import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/common/PageShell';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { CourseQrModal } from '../../components/common/CourseQrModal';
import { attendanceService } from '../../services/attendanceService';
import { BATCH_OPTIONS, DEFAULT_BATCH, SEMESTERS } from '../../constants/academic';

export const AttendanceCoursesPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState(null);
  const [qrCourse, setQrCourse] = useState(null);

  // New Course Form State
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [semester, setSemester] = useState(SEMESTERS[0]);
  const [academicYear, setAcademicYear] = useState(DEFAULT_BATCH);
  const [creating, setCreating] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await attendanceService.getTeacherCourses();
      setCourses(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load semester courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!courseName.trim() || !courseCode.trim() || !semester.trim()) {
      setError('Please fill in Course Name, Course Code, and Semester.');
      return;
    }

    setCreating(true);
    setError(null);
    try {
      const payload = {
        courseName: courseName.trim(),
        courseCode: courseCode.trim(),
        semester: semester.trim(),
        academicYear: academicYear.trim() || null,
      };
      const created = await attendanceService.createCourse(payload);
      setSuccessMsg(`Course "${created.courseName}" created successfully!`);
      setIsModalOpen(false);
      setCourseName('');
      setCourseCode('');
      loadCourses();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to create course.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopyUrl = (slug) => {
    const fullUrl = `${window.location.origin}/attendance/${slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2500);
  };

  return (
    <PageShell>
      <div className="space-y-6">
        {/* Header Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-neutral">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <span className="material-symbols-outlined text-[16px]">school</span>
              Attendance Management &bull; Multi-Subject
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-text-primary mt-1">
              Semester Courses & Attendance
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              Manage subject rosters, daily attendance with headcount caps, anti-cheat detection, and Excel exports.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-medium text-sm shadow-sm transition-all shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            New Semester Course
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {successMsg && <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}

        {/* Loading State */}
        {loading ? (
          <div className="p-12 text-center bg-surface rounded-xl border border-border-neutral">
            <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
            <p className="text-sm text-text-secondary mt-2">Loading courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 text-center bg-surface rounded-xl border border-border-neutral space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-3xl">menu_book</span>
            </div>
            <h3 className="text-lg font-bold text-text-primary">No Semester Courses Created Yet</h3>
            <p className="text-sm text-text-secondary max-w-md mx-auto">
              Create your first subject or classroom course to get a permanent semester URL that students use daily for attendance.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Create Your First Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-surface rounded-xl border border-border-neutral hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-surface-container text-primary uppercase tracking-wide">
                      {course.courseCode}
                    </span>
                    <span className="text-xs text-text-secondary font-medium">
                      {course.semester}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold font-serif text-text-primary group-hover:text-primary transition-colors line-clamp-1">
                      {course.courseName}
                    </h3>
                    {course.academicYear && (
                      <p className="text-xs text-text-secondary mt-0.5">Batch: {course.academicYear}</p>
                    )}
                  </div>

                  {/* Permanent URL Snippet */}
                  <div className="p-2.5 rounded-lg bg-surface-container-low border border-border-light text-xs">
                    <div className="text-[11px] font-semibold text-text-secondary mb-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-primary">link</span>
                      Permanent Enrollment &amp; Attendance Link:
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-surface px-2 py-1.5 rounded border border-border-light font-mono text-[11px] text-text-primary truncate">
                      <span className="truncate">/attendance/{course.slug}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(course.slug)}
                          title="Copy full attendance URL"
                          className="text-primary hover:text-primary-active shrink-0 flex items-center gap-0.5 font-sans font-semibold cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            {copiedSlug === course.slug ? 'check' : 'content_copy'}
                          </span>
                          <span>{copiedSlug === course.slug ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrCourse(course)}
                          title="Show QR code for enrollment"
                          className="text-primary hover:text-primary-active shrink-0 flex items-center gap-0.5 font-sans font-semibold cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">qr_code_2</span>
                          <span>QR</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-light text-center">
                    <div className="p-2 rounded-lg bg-surface-container-lowest">
                      <div className="text-xs text-text-secondary">Enrolled Students</div>
                      <div className="text-lg font-bold text-text-primary">{course.enrolledStudentCount}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-surface-container-lowest">
                      <div className="text-xs text-text-secondary">Total Sessions</div>
                      <div className="text-lg font-bold text-text-primary">{course.totalSessions}</div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3 bg-surface-container-low border-t border-border-neutral flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/teacher/attendance/${course.id}`)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                    Take Attendance / View
                  </button>
                  <button
                    type="button"
                    onClick={() => attendanceService.downloadExcelExport(course.id, `${course.courseCode}_Attendance.xlsx`)}
                    title="Export Excel Report"
                    className="p-1.5 rounded-lg bg-surface border border-border-neutral hover:bg-surface-container text-text-primary text-xs transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">table_view</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Course Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Semester Course"
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Course Name / Subject *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Data Structures & Algorithms"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                Course Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CS-301"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                Semester *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Semester 3"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
              Batch *
            </label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-border-neutral text-text-primary text-sm focus:outline-none focus:border-primary"
            >
              {BATCH_OPTIONS.map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
          </div>

          <p className="text-xs text-text-secondary">
            Students will use the permanent URL for this entire semester to mark their daily attendance.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-neutral">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
            >
              {creating ? (
                <>
                  <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  Creating...
                </>
              ) : (
                'Create Course'
              )}
            </button>
          </div>
        </form>
      </Modal>

      <CourseQrModal
        isOpen={Boolean(qrCourse)}
        onClose={() => setQrCourse(null)}
        course={qrCourse}
      />
    </PageShell>
  );
};
