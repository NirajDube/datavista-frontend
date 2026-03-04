import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ReportsDashboard from './pages/ReportsDashboard';
import ReportDetail from './pages/ReportDetail';
import AuditLogs from './pages/AuditLogs';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/reports" replace />} />
        <Route path="/reports" element={<ReportsDashboard />} />
        <Route path="/reports/:id" element={<ReportDetail />} />
        <Route path="/audit-logs" element={<AuditLogs />} />
        <Route path="*" element={<Navigate to="/reports" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
