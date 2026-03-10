import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterNewDataSteward';
import DataStewardDashboard from './pages/DataStewardDashboard';
import DataRegistrationPage from './pages/DataRegistrationPage';
import LineagePage from './pages/LineagePage'
import NotFoundPage from './pages/NotFoundPage';
import ComplianceDashboard from './pages/ComplianceDashboard';
import ReviewPolicy from './pages/ReviewPolicy';
import RegisterLineages from './pages/RegisterLineages';
import QualityBatchList from './pages/QualityBatchList';
import DataQualityDashboard from './pages/DataQualityDashboard';
import ViewPolicyDetails from './pages/ViewPolicyDetails';
import ReportsDashboard from './pages/ReportsDashboard';
import ReportDetail from './pages/ReportDetails';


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
        <Toaster position="top-right" reverseOrder={false} />
        <Routes>
          <Route path="/" element={<LoginPage />} />

          <Route
            path="/new-steward"
            element={<RegisterPage />}
          />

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
            element={
              <ProtectedRoute>
                <RegisterLineages />
              </ProtectedRoute>
            }
          />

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

          <Route
            path="/view-policy"
            element={
              <ProtectedRoute>
                <ViewPolicyDetails />
              </ProtectedRoute>
            }
          />

          <Route path="/quality/:id"
            element={
              <ProtectedRoute>
                <QualityBatchList />
              </ProtectedRoute>
            } />

          <Route path="/quality"
            element={
              <ProtectedRoute>
                <QualityBatchList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/quality/:datasetId/:jobId"
            element={
              <ProtectedRoute>
                <DataQualityDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <ReportsDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports/:id"
            element={
              <ProtectedRoute>
                <ReportDetail />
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