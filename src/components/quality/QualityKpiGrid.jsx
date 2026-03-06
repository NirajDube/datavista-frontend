import React from 'react';
import { FiActivity, FiShield, FiDatabase } from 'react-icons/fi';

const QualityKpiGrid = ({ healthScore, status }) => {
  const scoreValue = healthScore || 0;
  
  const kpis = [
    { 
      label: "Quality Health Score", 
      value: `${scoreValue.toFixed(1)}%`, 
      subtext: scoreValue < 70 ? "Critical - Needs Action" : "Healthy Dataset",
      icon: <FiShield />, 
      color: scoreValue < 70 ? "text-rose-600" : "text-emerald-600", 
      bg: scoreValue < 70 ? "bg-rose-50" : "bg-emerald-50"
    },
    { 
      label: "Execution Status", 
      value: status || "UNKNOWN", 
      subtext: "Report fully generated",
      icon: <FiActivity />, 
      color: status === "FAILED" || status === "FAIL" ? "text-2xl font-bold text-[#1e293b]" : "text-2xl font-bold text-[#1e293b]", 
      bg: status === "FAILED" || status === "FAIL" ? "text-2xl font-bold text-[#1e293b]" : "bg-emerald-50"
    },
    { 
      label: "Data Reliability", 
      value: scoreValue > 80 ? "High" : "Medium", 
      subtext: "Batch integrity check",
      icon: <FiDatabase />, 
      color: "text-2xl font-bold text-[#1e293b]", 
      bg: "bg-blue-50"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {kpis.map((kpi, idx) => (
        <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-start transition-all hover:shadow-md">
           <div className="flex items-center justify-between w-full mb-6">
              <div className={`${kpi.bg} ${kpi.color} w-14 h-14 rounded-2xl flex items-center justify-center text-2xl`}>
                {kpi.icon}
              </div>
           </div>
           <p className="text-[13px] font-bold text-slate-400 uppercase tracking-widest mb-1">{kpi.label}</p>
           <h2 className={`text-3xl font-bold ${kpi.color} tracking-tight`}>{kpi.value}</h2>
           <p className="text-[13px] text-slate-400 mt-3 font-medium italic">{kpi.subtext}</p>
        </div>
      ))}
    </div>
  );
};

export default QualityKpiGrid;