import React from 'react';
import { FiInfo, FiHash, FiDatabase } from 'react-icons/fi';

const QualityTable = ({ data }) => {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-slate-400 text-sm font-semibold border-t border-b border-slate-50 bg-slate-50/50">
            <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">
              <div className="flex items-center gap-2"><FiHash className="text-blue-400" /> Rule ID</div>
            </th>
            <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Field Analysis</th>
            <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Integrity Score</th>
            <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Status</th>
            <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest">Details</th>
          </tr>
        </thead>
        <tbody className="text-slate-700">
          {data && data.length > 0 ? data.map((check) => (
            <tr key={check.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors group">
              <td className="px-8 py-5 text-sm font-bold text-slate-400 group-hover:text-blue-600 transition-colors">#{check.id}</td>
              <td className="px-8 py-5">
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800">
                    {check.field_name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                    Type: {check.rule_type}
                  </span>
                </div>
              </td>
              <td className="px-8 py-5">
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-[110px] bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ease-out ${
                        check.score >= 70 ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${check.score}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-800 w-10">{check.score}%</span>
                </div>
              </td>
              <td className="px-8 py-5">
                <span className={`font-bold uppercase text-[10px] tracking-widest ${
                  check.status.toLowerCase() === 'pass' ? 'text-green-500' : 'text-red-500'
                }`}>
                  {check.status}
                </span>
              </td>
              <td className="px-8 py-5">
                <div className="flex items-center gap-2 text-slate-500">
                  <FiInfo size={14} className="text-slate-300" />
                  <span className="text-xs font-medium text-slate-400 italic">{check.description}</span>
                </div>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="5" className="px-8 py-10 text-center text-slate-400 italic">
                <FiDatabase className="mx-auto mb-2 opacity-20" size={32} />
                No Analysis Records Found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default QualityTable;