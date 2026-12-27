import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { TeacherSessionPage } from './pages/TeacherSessionPage';
import { QuickStudentPickerPage } from './pages/QuickStudentPickerPage';
import { AttendanceCoursesPage } from './pages/teacher/AttendanceCoursesPage';
import { AttendanceCourseDetailPage } from './pages/teacher/AttendanceCourseDetailPage';
import { AttendanceSubmissionPage } from './pages/student/AttendanceSubmissionPage';
import { StudentAttendanceDashboardPage } from './pages/student/StudentAttendanceDashboardPage';
import { StudentJoinPage } from './pages/StudentJoinPage';
import { StudentSessionPage } from './pages/StudentSessionPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher"
        element={
          <ProtectedRoute requiredRole="TEACHER">
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/dashboard"
        element={
          <ProtectedRoute requiredRole="TEACHER">
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/picker"
        element={
          <ProtectedRoute requiredRole="TEACHER">
            <QuickStudentPickerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/sessions/:sessionId"
        element={
          <ProtectedRoute requiredRole="TEACHER">
            <TeacherSessionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/attendance"
        element={
          <ProtectedRoute requiredRole="TEACHER">
            <AttendanceCoursesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/attendance/:courseId"
        element={
          <ProtectedRoute requiredRole="TEACHER">
            <AttendanceCourseDetailPage />
          </ProtectedRoute>
        }
      />
      <Route path="/attendance/:slug" element={<AttendanceSubmissionPage />} />
      <Route
        path="/student/attendance"
        element={
          <ProtectedRoute requiredRole="STUDENT">
            <StudentAttendanceDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="/join" element={<StudentJoinPage />} />
      <Route
        path="/student/sessions/:sessionId"
        element={
          <ProtectedRoute requiredRole="STUDENT">
            <StudentSessionPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
