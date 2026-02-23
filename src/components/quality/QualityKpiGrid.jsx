import React from 'react';
import { FiActivity, FiShield, FiDatabase, FiTrendingUp } from 'react-icons/fi';

const QualityKpiGrid = ({ healthScore }) => {
  const scoreValue = typeof healthScore === 'number' ? healthScore : 0;

  const kpis = [
    { 
      label: "Overall Health Score", 
      value: `${scoreValue.toFixed(1)}%`, 
      subtext: scoreValue > 80 ? "Above Target" : "Requires Attention",
      icon: <FiShield />, 
      color: "text-[#3b82f6]", 
      bg: "bg-[#eff6ff]",
    },
    { 
      label: "Execution Status", 
      value: "Success", 
      subtext: "Rule: NULL_CHECK",
      icon: <FiActivity />, 
      color: "text-green-600", 
      bg: "bg-green-50",
    },
    { 
      label: "Data Reliability", 
      value: scoreValue > 90 ? "High" : "Medium", 
      subtext: "Verified via Batch Job",
      icon: <FiDatabase />, 
      color: "text-purple-600", 
      bg: "bg-[#faf5ff]",
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {kpis.map((kpi, index) => (
        <div key={index} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6 hover:shadow-md transition-all duration-300">
          <div className={`w-14 h-14 ${kpi.bg} ${kpi.color} rounded-xl flex items-center justify-center`}>
            {React.cloneElement(kpi.icon, { size: 24 })}
          </div>
          <div>
            <div className="text-4xl font-bold text-slate-800 tracking-tight">{kpi.value}</div>
            <div className="text-slate-500 font-medium text-sm">{kpi.label}</div>
            <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-wider">{kpi.subtext}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default QualityKpiGrid;