import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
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
import { PageTransition } from './components/motion/MotionPrimitives';

const withTransition = (node) => <PageTransition>{node}</PageTransition>;

export const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={withTransition(<LandingPage />)} />
        <Route path="/login" element={withTransition(<LoginPage />)} />
        <Route path="/register" element={withTransition(<RegisterPage />)} />
        <Route
          path="/profile"
          element={withTransition(
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/teacher"
          element={withTransition(
            <ProtectedRoute requiredRole="TEACHER">
              <TeacherDashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/teacher/dashboard"
          element={withTransition(
            <ProtectedRoute requiredRole="TEACHER">
              <TeacherDashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/teacher/picker"
          element={withTransition(
            <ProtectedRoute requiredRole="TEACHER">
              <QuickStudentPickerPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/teacher/sessions/:sessionId"
          element={withTransition(
            <ProtectedRoute requiredRole="TEACHER">
              <TeacherSessionPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/teacher/attendance"
          element={withTransition(
            <ProtectedRoute requiredRole="TEACHER">
              <AttendanceCoursesPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/teacher/attendance/:courseId"
          element={withTransition(
            <ProtectedRoute requiredRole="TEACHER">
              <AttendanceCourseDetailPage />
            </ProtectedRoute>
          )}
        />
        <Route path="/attendance/:slug" element={withTransition(<AttendanceSubmissionPage />)} />
        <Route
          path="/student/attendance"
          element={withTransition(
            <ProtectedRoute requiredRole="STUDENT">
              <StudentAttendanceDashboardPage />
            </ProtectedRoute>
          )}
        />
        <Route path="/join" element={withTransition(<StudentJoinPage />)} />
        <Route
          path="/student/sessions/:sessionId"
          element={withTransition(
            <ProtectedRoute requiredRole="STUDENT">
              <StudentSessionPage />
            </ProtectedRoute>
          )}
        />
        <Route path="*" element={withTransition(<NotFoundPage />)} />
      </Routes>
    </AnimatePresence>
  );
};
