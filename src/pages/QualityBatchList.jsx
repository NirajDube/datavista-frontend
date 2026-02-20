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
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col">
        <header className="flex items-center px-6 py-4 bg-white border-b border-slate-200 sticky top-0 z-10">
          <SidebarToggle isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <Header />
        </header>

        <main className="flex-1 p-8">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex justify-between items-center mb-10">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Data Quality Tables</h1>
              <div className="relative w-80">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search datasets..."
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:border-blue-500 shadow-sm"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredBatches.map(batch => (
                <div key={batch.jobId} onClick={() => navigate(`/quality/${datasetId}/${batch.jobId}`)}
                  className="bg-white border border-slate-100 rounded-3xl p-7 shadow-sm cursor-pointer hover:border-blue-400 group transition-all duration-300">
                  <div className="flex justify-between mb-6">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 text-slate-600"><FiHardDrive size={22} /></div>
                    <div className="px-3 py-1 rounded-lg border border-blue-100 text-[10px] font-black bg-blue-50 text-blue-600 uppercase tracking-wider">{batch.status}</div>
                  </div>
                  <div className="mb-6">
                    <h3 className="text-[14px] font-black text-slate-800 group-hover:text-blue-600 transition-colors">{batch.datasetName}</h3>
                    <p className="text-[11px] text-slate-400 font-bold truncate mt-1">{batch.datasetFqn}</p>
                  </div>
                  <div className="flex items-center gap-8 mb-8">
                    <div>
                      <p className="text-[9px] uppercase text-slate-400 font-black tracking-widest">Health Score</p>
                      <p className={`text-lg font-black ${batch.healthScore < 70 ? 'text-rose-500' : 'text-emerald-500'}`}>{batch.healthScore}%</p>
                    </div>
                    <div className="h-10 w-[1px] bg-slate-100"></div>
                    <div>
                      <p className="text-[9px] uppercase text-slate-400 font-black tracking-widest">Job ID</p>
                      <p className="text-lg font-black text-slate-700">#{batch.jobId}</p>
                    </div>
                  </div>
                  <div className="pt-5 border-t border-slate-50 flex items-center justify-between text-slate-400">
                    <div className="flex items-center gap-2 text-[11px] font-bold"><FiClock /> {batch.createdAt || 'Just now'}</div>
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