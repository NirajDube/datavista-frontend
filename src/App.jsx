import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './pages/Layout';
import DataQualityDashboard from './pages/DataQualityDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Redirect home to quality checks as per project requirement */}
          <Route index element={<Navigate to="/quality" replace />} />
          <Route path="quality" element={<DataQualityDashboard />} />
          {/* Placeholders for other DataVista menu items */}
          <Route path="dashboard" element={<div className="p-10 font-bold">Data Steward Dashboard</div>} />
          <Route path="lineage" element={<div className="p-10 font-bold">Data Lineage Mapping</div>} />
          <Route path="register" element={<div className="p-10 font-bold">Register New Dataset</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;