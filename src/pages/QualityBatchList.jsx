import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SidebarToggle from '../components/SidebarToggle';
import { FiHardDrive, FiSearch, FiFilter, FiChevronDown, FiCheck, FiClock, FiUploadCloud } from 'react-icons/fi';
import apiClient from '../api/Client';

const QualityBatchList = () => {
  const [batches, setBatches] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();

  // Handle clicking outside the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 1. Fetch all available datasets for the dropdown
  useEffect(() => {
    apiClient.get('/quality/datasets')
      .then(res => setDatasets(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error('Error fetching datasets:', err));
  }, []);

  // 2. Fetch quality jobs for the selected dataset
  useEffect(() => {
    if (!id && datasets.length > 0) {
      navigate(`/quality/${datasets[0].id}`, { replace: true });
      return;
    }

    const fetchBatches = () => {
      if (!id) return;
      apiClient.get(`/quality/datasets/${id}/quality-checks`)
        .then(response => {
          const data = Array.isArray(response.data) ? response.data : [];
          setBatches([...data].sort((a, b) => b.jobId - a.jobId));
        })
        .catch(err => console.error('API Error:', err));
    };

    fetchBatches();
    const interval = setInterval(fetchBatches, 10000);
    return () => clearInterval(interval);
  }, [id, datasets, navigate]);

  // NEW: Handle Multi-Format File Upload (CSV, JSON, EXCEL)
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !id) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('operatorId', 'USER_UI');

    setIsUploading(true);
    try {
      await apiClient.post(`/quality/datasets/${id}/initiate`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert("File uploaded successfully! Processing started.");
      // Refresh list
      window.location.reload();
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload file. Please check if the format is supported.");
    } finally {
      setIsUploading(false);
    }
  };

  const currentDataset = datasets.find(d => d.id.toString() === id?.toString());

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

            {/* Header Section */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-[#1e293b] tracking-tight">Quality Analysis</h1>

                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-xl bg-white text-sm text-slate-700 font-semibold shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                  >
                    <FiFilter className="text-slate-400" size={14} />
                    <span className="font-bold">{currentDataset ? (currentDataset.name || currentDataset.tableName) : "Select Dataset"}</span>
                    <FiChevronDown className="text-slate-400" />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 max-h-60 overflow-y-auto">
                      {datasets.map(ds => (
                        <div
                          key={ds.id}
                          onClick={() => { navigate(`/quality/${ds.id}`); setIsDropdownOpen(false); }}
                          className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex justify-between text-sm font-semibold text-slate-700 border-b border-slate-50 last:border-0"
                        >
                          {ds.name || ds.tableName}
                          {id?.toString() === ds.id.toString() && <FiCheck className="text-emerald-600" />}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mb-10 flex justify-end">
              <div className="relative w-80">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by status..."
                  className="w-full pl-11 pr-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-700 outline-none shadow-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100 bg-white"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Grid of Quality Job Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {batches
                .filter(b => (b.status || '').toLowerCase().includes(searchTerm.toLowerCase()))
                .map(batch => (
                  <div
                    key={batch.jobId}
                    onClick={() => navigate(`/quality/${id}/${batch.jobId}`)}
                    className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md cursor-pointer transition-all relative group"
                  >
                    <div className="flex justify-between mb-8">
                      <div className="w-10 h-10 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <FiHardDrive size={20} />
                      </div>
                      <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest ${batch.status === 'FAILED' || batch.status === 'FAIL' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {batch.status}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-800 mb-1">{batch.datasetName}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest truncate">{batch.datasetFqn}</p>

                    <div className="flex items-center gap-12 pt-6 mt-8 border-t border-slate-100">
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-bold mb-1 tracking-widest">Health Score</p>
                        <p className={`text-2xl font-bold ${batch.healthScore < 70 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {batch.healthScore}%
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-bold mb-1 tracking-widest">Job ID</p>
                        <p className="text-2xl font-bold text-slate-800">#{batch.jobId}</p>
                      </div>
                    </div>

                    <div className="absolute bottom-8 right-8 flex items-center gap-1 text-[9px] text-slate-600 font-bold uppercase tracking-[0.15em]">
                      <FiClock size={12} />
                      {batch.createdAt ? new Date(batch.createdAt).toLocaleDateString() : 'N/A'}
                    </div>
                    <div className="text-xs text-slate-700 font-black tabular-nums">
                      {batch.createdAt ? new Date(batch.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </div>
                ))}
            </div>

            {/* Empty State */}
            {batches.length === 0 && (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                <FiHardDrive className="mx-auto text-slate-200 mb-4" size={48} />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No quality jobs found for this dataset</p>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};

export default QualityBatchList;  