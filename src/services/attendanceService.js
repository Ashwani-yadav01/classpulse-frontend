import { apiClient, normalizeError } from './api';

export const attendanceService = {
  /**
   * Create a new multi-subject semester course.
   * @param {{ courseName: string, courseCode: string, semester: string, academicYear?: string, slug?: string }} payload
   */
  async createCourse(payload) {
    try {
      const response = await apiClient.post('/attendance/courses', payload);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Retrieve all courses created by the current instructor.
   */
  async getTeacherCourses() {
    try {
      const response = await apiClient.get('/attendance/courses');
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Look up course info by persistent semester slug.
   * @param {string} slug
   */
  async getPublicCourse(slug) {
    try {
      const response = await apiClient.get(`/attendance/courses/public/${slug}`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Student self-enrolls into course roster using persistent slug.
   * @param {string} slug
   * @param {{ rollNumber: string }} payload
   */
  async selfEnroll(slug, payload) {
    try {
      const response = await apiClient.post(`/attendance/courses/${slug}/enroll`, payload);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher manually adds student to course roster.
   * @param {string} courseId
   * @param {{ rollNumber: string, email: string, fullName: string }} payload
   */
  async teacherAddStudent(courseId, payload) {
    try {
      const response = await apiClient.post(`/attendance/courses/${courseId}/roster`, payload);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher bulk-enrolls multiple students into course roster.
   * @param {string} courseId
   * @param {Array<{ rollNumber: string, email: string, fullName: string }>} students
   */
  async bulkAddStudents(courseId, students) {
    try {
      const response = await apiClient.post(`/attendance/courses/${courseId}/roster/bulk`, { students });
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Fetch course enrollment/attendance QR code PNG as a blob object URL.
   * @param {string} courseId
   * @param {number} width
   * @param {number} height
   */
  async getCourseQrBlobUrl(courseId, width = 320, height = 320) {
    try {
      const response = await apiClient.get(`/attendance/courses/${courseId}/qr`, {
        params: {
          width,
          height,
          origin: window.location.origin,
        },
        responseType: 'blob',
      });
      return URL.createObjectURL(response.data);
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher retrieves enrolled students roster with attendance counters.
   * @param {string} courseId
   */
  async getCourseRoster(courseId) {
    try {
      const response = await apiClient.get(`/attendance/courses/${courseId}/roster`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher inputs student headcount and opens today's 24h attendance window.
   * @param {string} courseId
   * @param {{ expectedStudentCount: number, title?: string, sessionDate?: string }} payload
   */
  async openDailySession(courseId, payload) {
    try {
      const response = await apiClient.post(`/attendance/courses/${courseId}/daily-sessions`, payload);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Get active session for student submission.
   * @param {string} slug
   */
  async getActiveSession(slug) {
    try {
      const response = await apiClient.get(`/attendance/courses/${slug}/active-session`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Student submits daily serial number.
   * @param {string} slug
   * @param {{ serialNo: number }} payload
   */
  async submitAttendance(slug, payload) {
    try {
      const response = await apiClient.post(`/attendance/courses/${slug}/submit`, payload);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher retrieves daily session summary, records, and collision groups.
   * @param {string} sessionId
   */
  async getSessionSummary(sessionId) {
    try {
      const response = await apiClient.get(`/attendance/daily-sessions/${sessionId}`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher closes daily attendance session explicitly and triggers Brevo email check.
   * @param {string} sessionId
   */
  async closeSession(sessionId) {
    try {
      const response = await apiClient.post(`/attendance/daily-sessions/${sessionId}/close`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher penalizes and deducts attendance for proxy violation.
   * @param {string} sessionId
   * @param {string} recordId
   * @param {{ reason?: string }} payload
   */
  async deductAttendance(sessionId, recordId, payload = {}) {
    try {
      const response = await apiClient.post(
        `/attendance/daily-sessions/${sessionId}/records/${recordId}/deduct`,
        payload
      );
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher clears accidental flag for genuine student.
   * @param {string} sessionId
   * @param {string} recordId
   */
  async clearFlag(sessionId, recordId) {
    try {
      const response = await apiClient.post(
        `/attendance/daily-sessions/${sessionId}/records/${recordId}/clear`
      );
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Logged-in student retrieves personal attendance history for a course.
   * @param {string} slug
   */
  async getMyAttendance(slug) {
    try {
      const response = await apiClient.get(`/attendance/courses/${slug}/my-attendance`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Logged-in student retrieves subject-wise attendance summary across all their enrolled courses.
   * STRICT PRIVACY: Masks all proxy collision details.
   */
  async getStudentCourses() {
    try {
      const response = await apiClient.get('/attendance/student/my-courses');
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Logged-in student retrieves date-by-date attendance timeline for a course.
   * STRICT PRIVACY: Masks any proxy/cheating flags as ABSENT.
   * @param {string} slug
   */
  async getStudentCourseHistory(slug) {
    try {
      const response = await apiClient.get(`/attendance/student/courses/${slug}/history`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Teacher retrieves previous classes history for a course.
   * Format: Date, Name of lecture, How many were present.
   * @param {string} courseId
   */
  async getTeacherPastSessions(courseId) {
    try {
      const response = await apiClient.get(`/attendance/courses/${courseId}/past-sessions`);
      return response.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /**
   * Download Excel spreadsheet (.xlsx).
   * @param {string} courseId
   * @param {string} [filename]
   */
  async downloadExcelExport(courseId, filename = 'attendance_report.xlsx') {
    try {
      const response = await apiClient.get(`/attendance/courses/${courseId}/export`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw normalizeError(error);
    }
  },
};
