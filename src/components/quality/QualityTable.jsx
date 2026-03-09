import React from 'react';
import { FiInfo, FiHash, FiDatabase } from 'react-icons/fi';

const QualityTable = ({ data }) => {
  return (
    <div className="w-full overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/50 border-b border-slate-100">
            <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Rule ID</th>
            <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Field Analysis</th>
            <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Integrity Score</th>
            <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
            <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data && data.length > 0 ? data.map((check) => (
            <tr key={check.id} className="hover:bg-slate-50 transition-all duration-200 group">
              <td className="px-8 py-6 text-xs font-bold text-slate-400">#{check.id}</td>
              <td className="px-8 py-6">
                <div className="flex flex-col">
                  {/* Field name with high-contrast slate-800 */}
                  <span className="text-sm font-bold text-slate-800 uppercase tracking-tight">
                    {check.fieldName ?? check.fieldname ?? check.field_name ?? "Unknown Field"}
                  </span>
                  {/* Type badge styling */}
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Type: {check.ruleType ?? check.ruletype ?? check.rule_type ?? "CHECK"}
                  </span>
                </div>
              </td>
              <td className="px-8 py-6">
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-[120px] bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-700 ${check.score >= 70 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${check.score}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-800 w-10">{check.score}%</span>
                </div>
              </td>
              <td className="px-8 py-6">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border font-bold text-[10px] tracking-widest ${
                  check.status === 'PASS' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                    : 'bg-rose-50 text-rose-700 border-rose-100'
                }`}>
                  {check.status}
                </div>
              </td>
              <td className="px-8 py-6 text-xs font-medium text-slate-500 italic">
                {check.description ?? "No details provided for this rule"}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="5" className="py-24 text-center text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">
                No Validation Checks Found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default QualityTable;