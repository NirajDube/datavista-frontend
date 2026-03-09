import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SidebarToggle from '../components/SidebarToggle';
import QualityKpiGrid from '../components/quality/QualityKpiGrid';
import QualityTable from '../components/quality/QualityTable';
import { FiArrowLeft } from 'react-icons/fi';

const DataQualityDashboard = () => {
  const { datasetId, jobId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    axios.get(`http://localhost:9090/api/v1/quality/datasets/${datasetId}/quality-checks/${jobId}/report`)
      .then(res => setReport(res.data))
      .catch(err => console.error("Error fetching report:", err));
  }, [datasetId, jobId]);

  if (!report) return (
    <div className="h-screen w-full flex items-center justify-center bg-[#f8fafc] font-inter">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="font-bold text-slate-400 text-[10px] tracking-[0.3em] uppercase">Loading Job Details</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-inter text-[#1e293b]">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="header-with-toggle border-b border-slate-100 bg-white">
          <SidebarToggle isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <Header />
        </header>
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 mb-10">
              <button 
                onClick={() => navigate(`/quality/${datasetId}`)} 
                className="p-3 bg-white border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 rounded-xl transition-all shadow-sm"
              >
                <FiArrowLeft size={20} />
              </button>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Detailed Report</p>
                <h1 className="text-2xl font-bold text-slate-800">Job Scan #{report.jobSummary.jobId}</h1>
              </div>
            </div>

            <QualityKpiGrid 
               healthScore={report.jobSummary.healthScore} 
               status={report.jobSummary.status}
            />

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden mt-8">
               <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Validation Results</h2>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase">
                    Checks Performed: {report.detailedChecks.length}
                  </span>
               </div>
               <QualityTable data={report.detailedChecks} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DataQualityDashboard;