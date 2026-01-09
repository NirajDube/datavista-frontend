import React from 'react';
import { Download, Play, Search, RotateCcw, Loader2 } from 'lucide-react';
import { useQualityData } from '../hooks/useQualityData';
import QualityKpiGrid from '../components/quality/QualityKpiGrid';
import QualityTable from '../components/quality/QualityTable';

const MOCK_DB = [
  { id: "RULE-101", field: 'vendor_code', score: 45, status: 'FAIL', details: 'Duplicate vendor entries (204 rows).', date: '2026-01-08', json_response: { error: "Uniqueness Violation", count: 204, severity: "High" } },
  { id: "RULE-102", field: 'info_json.score', score: 45, status: 'FAIL', details: null, date: '2026-01-08', json_response: null },
  { id: "RULE-103", field: 'customer_email', score: 98, status: 'PASS', details: 'RFC standards compliant.', date: '2026-01-08', json_response: { status: "Verified", engine: "Regex_v2" } },
  { id: "RULE-104", field: 'postal_code', score: 92, status: 'PASS', details: 'Correct length check passed.', date: '2026-01-08', json_response: { length: 5, type: "INT" } },
  { id: "RULE-105", field: 'transaction_id', score: 100, status: 'PASS', details: 'No null values found.', date: '2026-01-08', json_response: { null_count: 0 } }
];

const DataQualityDashboard = () => {
  const { filter, setFilter, searchQuery, setSearchQuery, filteredData, isScanning, runScan } = useQualityData(MOCK_DB);

  // CSV DOWNLOAD LOGIC
  const downloadCSV = () => {
    const headers = "ID,Field,Score,Status,Details\n";
    const csvContent = filteredData.map(r => `${r.id},${r.field},${r.score},${r.status},${r.details || 'N/A'}`).join("\n");
    const blob = new Blob([headers + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'DQ_Quality_Report.csv');
    a.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Data Quality Dashboard</h1>
          <p className="text-slate-500 font-bold mt-1 uppercase text-xs tracking-widest text-blue-600">Customer_Data_Batch_#080126</p>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadCSV} className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-700 hover:bg-slate-50 transition-all">
            <Download size={16} /> Download CSV
          </button>
          <button 
            onClick={runScan}
            disabled={isScanning}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50"
          >
            {isScanning ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} fill="currentColor" />}
            {isScanning ? "Scanning..." : "Re-Run Scan"}
          </button>
        </div>
      </div>

      <QualityKpiGrid healthScore={45} totalRecords="10,001" activeRules={MOCK_DB.length} failedCount={2} />

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-6">
            <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Execution Table</h3>
            {/* ENHANCED FILTER BAR */}
            <div className="flex bg-white border border-slate-200 rounded-xl p-1">
              {['ALL', 'FAIL', 'PASS'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    filter === type ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {type === 'ALL' ? 'Show All' : `Only ${type}s`}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" placeholder="Search field..." 
              className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-bold w-48 focus:ring-2 focus:ring-blue-500/10"
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <QualityTable data={filteredData} />
      </div>
    </div>
  );
};

export default DataQualityDashboard;