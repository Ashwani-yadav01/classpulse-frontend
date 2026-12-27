import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from './Feedback';

export const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spinner size={32} />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        state={{ role: requiredRole || 'TEACHER', from: location.pathname + location.search }}
        replace
      />
    );
  }

  if (requiredRole && user.role !== requiredRole) {
    // If student tries to access teacher portal
    if (requiredRole === 'TEACHER') {
      return <Navigate to="/student/attendance" replace />;
    }
    // If teacher tries to access student-only route
    if (requiredRole === 'STUDENT') {
      return <Navigate to="/teacher/dashboard" replace />;
    }
  }

  return children;
};
