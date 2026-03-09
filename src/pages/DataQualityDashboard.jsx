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
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:9090/api/v1/dataset/${datasetId}/quality-checks/${jobId}/report`)
      .then(res => {
        setReport(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [datasetId, jobId]);

  const filteredData = (report?.detailedChecks || []).filter(item => {
    const matchesFilter = filter === 'ALL' || item.status?.toUpperCase() === filter;
    const matchesSearch = item.field_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) return <div className="p-10 text-center font-bold text-[#1e293b]">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-inter">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <header className="header-with-toggle">
          <SidebarToggle isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <div className="flex items-center flex-1">
             <button onClick={() => navigate(-1)} className="mr-4 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-blue-600"><FiArrowLeft size={20} /></button>
             <Header />
          </div>
        </header>

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-[#1e293b]">Quality Report Details</h1>
            </div>

            <QualityKpiGrid healthScore={report?.jobSummary?.healthScore || 0} />
            
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden mt-8">
              <div className="p-6 flex justify-between items-center bg-white border-b border-slate-50">
                <h2 className="text-xl font-bold text-[#1e293b]">Rule Execution Log</h2>
                <div className="flex items-center gap-4">
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    {['ALL', 'PASS', 'FAIL'].map(t => (
                      <button key={t} onClick={() => setFilter(t)}
                        className={`px-5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${filter === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>{t}</button>
                    ))}
                  </div>
                  <input type="text" placeholder="Search parameters..." 
                    className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:border-blue-500 placeholder:text-slate-400" 
                    value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
              </div>
              <QualityTable data={filteredData} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DataQualityDashboard;