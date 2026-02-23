// GOVERNANCE-ONLY APP

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Pages
import LoginPage from './pages/LoginPage';
// IMPORT FOR NEW USER REGISTRATION
import RegisterPage from './pages/RegisterNewDataSteward';
import DataStewardDashboard from './pages/DataStewardDashboard';
import DataRegistrationPage from './pages/DataRegistrationPage';
import LineagePage from './pages/LineagePage'
import NotFoundPage from './pages/NotFoundPage';

// Governance Pages
import ComplianceDashboard from './pages/ComplianceDashboard';
import ReviewPolicy from './pages/ReviewPolicy';
import RegisterLineages from './pages/RegisterLineages';
import QualityBatchList from './pages/QualityBatchList';
import DataQualityDashboard from './pages/DataQualityDashboard';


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

          {/* Protected Routes: 
              These will only open if a user from your users.json 
              successfully logs in via the AuthContext.
          */}

          {/* ✅ FIXED: Use /signup for the USER registration form. 
              This is NOT protected, so it won't redirect to login. */}
          <Route 
            path="/new-steward"
            element={<RegisterPage />} 
          />
          
          {/* Governance Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DataStewardDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/register"
            element={
              <ProtectedRoute>
                <DataRegistrationPage />
              </ProtectedRoute>
            }
          />

          <Route path="/lineage"
            element={
              <ProtectedRoute>
                <LineagePage />
              </ProtectedRoute>
            }
          />

          <Route path="/register-lineage"
            path="/governance"
            element={
              <ProtectedRoute>
                <RegisterLineages />
              </ProtectedRoute>
            }
          />

          <Route
            path="/review-policy"
          <Route path="/quality"
            element={
              <ProtectedRoute>
                <QualityBatchList />
              </ProtectedRoute>
            }
          />

          {/* Data Quality Dashboard */}  
           <Route
            path="/quality/:datasetId/:jobId"
            element={
              <ProtectedRoute>
                <DataQualityDashboard />
              </ProtectedRoute>
            }
          />

          {/* 404 & Fallback Redirects */}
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

