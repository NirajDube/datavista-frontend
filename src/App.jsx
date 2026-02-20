// GOVERNANCE-ONLY APP

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Pages
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

// Governance Pages
import ComplianceDashboard from './pages/ComplianceDashboard';
import ReviewPolicy from './pages/ReviewPolicy';


/**
 * ProtectedRoute Component
 * Redirects unauthenticated users to the Login page.
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 font-inter">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-900 font-black tracking-widest uppercase text-xs">Loading Datavista...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Route */}
          <Route path="/" element={<LoginPage />} />

          {/* Governance Routes */}
          <Route
            path="/governance"
            element={
              <ProtectedRoute>
                <ComplianceDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/review-policy"
            element={
              <ProtectedRoute>
                <ReviewPolicy />
              </ProtectedRoute>
            }
          />

          {/* 404 & Fallback */}
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

