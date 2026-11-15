import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { TeacherSessionPage } from './pages/TeacherSessionPage';
import { QuickStudentPickerPage } from './pages/QuickStudentPickerPage';
import { StudentJoinPage } from './pages/StudentJoinPage';
import { StudentSessionPage } from './pages/StudentSessionPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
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
