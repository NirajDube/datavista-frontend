import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Info, ChevronDown, ChevronUp, Code2 } from 'lucide-react';

const QualityTable = ({ data }) => {
  const [expandedRow, setExpandedRow] = useState(null);

  if (data.length === 0) return (
    <div className="p-20 text-center text-slate-400 font-bold italic">No data quality issues match your filter.</div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase font-black tracking-widest">
          <tr>
            <th className="px-8 py-5">ID</th>
            <th className="px-8 py-5">Field Name</th>
            <th className="px-8 py-5 text-center">Score</th>
            <th className="px-8 py-5">Status</th>
            <th className="px-8 py-5">Diagnostic Detail</th>
            <th className="px-8 py-5"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((row) => (
            <React.Fragment key={row.id}>
              <tr 
                onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}
                className="hover:bg-slate-50 transition-all cursor-pointer group"
              >
                <td className="px-8 py-6 text-[10px] font-bold text-slate-300 font-mono">{row.id}</td>
                <td className="px-8 py-6 font-black text-slate-700 text-sm tracking-tight">{row.field}</td>
                <td className={`px-8 py-6 text-center text-sm font-black ${row.score < 70 ? 'text-rose-500' : 'text-emerald-500'}`}>{row.score}%</td>
                <td className="px-8 py-6">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${row.status === 'FAIL' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {row.status === 'PASS' ? <CheckCircle2 size={12}/> : <AlertCircle size={12}/>} {row.status}
                  </div>
                </td>
                <td className="px-8 py-6 text-xs text-slate-500 font-bold italic max-w-xs">
                  {row.details || <span className="text-slate-200 flex items-center gap-1"><Info size={14} /> — Not Available</span>}
                </td>
                <td className="px-8 py-6 text-slate-300">
                  {expandedRow === row.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                </td>
              </tr>
              
              {/* JSON TECHNICAL RESPONSE VIEW */}
              {expandedRow === row.id && (
                <tr className="bg-slate-900">
                  <td colSpan="6" className="px-10 py-6">
                    <div className="flex items-center gap-2 text-blue-400 text-[10px] font-black uppercase tracking-widest mb-4">
                      <Code2 size={14}/> Rule Metadata JSON Response
                    </div>
                    <pre className="text-[11px] font-mono text-emerald-400 leading-relaxed overflow-x-auto">
                      {row.json_response ? JSON.stringify(row.json_response, null, 2) : "// AC6: No JSON payload generated for this run."}
                    </pre>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default QualityTable;