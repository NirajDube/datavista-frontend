import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SidebarToggle from '../components/SidebarToggle';
import axios from 'axios';
import { FiArrowRight, FiHardDrive, FiClock, FiSearch } from 'react-icons/fi';

const QualityBatchList = () => {
  const [batches, setBatches] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const datasetId = 1;

  useEffect(() => {
    axios.get(`http://localhost:9090/api/v1/dataset/${datasetId}/quality-checks`)
      .then(response => {
        setBatches(Array.isArray(response.data) ? response.data : []);
      })
      .catch(err => console.error('API Error:', err));
  }, []);

  const filteredBatches = batches.filter(b =>
    (b.datasetName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-inter">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="header-with-toggle">
          <SidebarToggle isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <Header />
        </header>

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl font-bold text-[#1e293b]">Data Quality Tables</h1>
              <div className="relative w-80">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search in quality tables..."
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-100 rounded-xl text-sm outline-none focus:border-blue-500 shadow-sm bg-white"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredBatches.map(batch => (
                <div key={batch.jobId} onClick={() => navigate(`/quality/${datasetId}/${batch.jobId}`)}
                  className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm cursor-pointer hover:border-blue-400 group transition-all duration-300">
                  <div className="flex justify-between mb-6">
                    <div className="w-14 h-14 bg-[#eff6ff] text-[#3b82f6] rounded-xl flex items-center justify-center">
                        <FiHardDrive size={24} />
                    </div>
                    <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest h-fit ${batch.status === 'SUCCESS' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                        {batch.status}
                    </div>
                  </div>
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-[#1e293b] group-hover:text-blue-600 transition-colors">{batch.datasetName}</h3>
                    <p className="text-sm text-slate-400 font-medium truncate mt-1">{batch.datasetFqn}</p>
                  </div>
                  <div className="flex items-center gap-8 mb-8">
                    <div>
                      <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Health Score</p>
                      <p className={`text-2xl font-bold ${batch.healthScore < 70 ? 'text-red-500' : 'text-green-500'}`}>{batch.healthScore}%</p>
                    </div>
                    <div className="h-10 w-[1px] bg-slate-100"></div>
                    <div>
                      <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Job ID</p>
                      <p className="text-2xl font-bold text-slate-700">#{batch.jobId}</p>
                    </div>
                  </div>
                  <div className="pt-5 border-t border-slate-50 flex items-center justify-between text-slate-400">
                    <div className="flex items-center gap-2 text-xs font-medium"><FiClock /> {batch.createdAt || 'Just now'}</div>
                    <FiArrowRight className="text-slate-300 group-hover:text-blue-600 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default QualityBatchList;