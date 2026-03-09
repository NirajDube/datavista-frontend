// import { useState, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import axios from 'axios';
// import toast from 'react-hot-toast';
// import ReportSidebar from '../components/ReportSidebar';
// import ReportHeader from '../components/ReportHeader';
// import { FiArrowLeft, FiShield, FiDownload, FiClock, FiCalendar, FiFileText } from 'react-icons/fi';

// const BASE = 'http://localhost:8081/api/v1';

// export default function ReportDetail() {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const [sidebarOpen, setSidebarOpen] = useState(true);
//     const [report, setReport] = useState(null);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetch = async () => {
//             try {
//                 const res = await axios.get(`${BASE}/compliance-reports/${id}`);
//                 setReport(res.data);
//             } catch (err) {
//                 console.error(err);
//                 toast.error('Failed to load report');
//                 navigate('/reports');
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetch();
//     }, [id]);

//     const handleDownload = () => {
//         if (!report) return;
//         const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
//         const url = URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = `compliance-report-${report.id}.json`;
//         a.click();
//         URL.revokeObjectURL(url);
//     };

//     const getStatusColors = (s) => {
//         if (s === 'COMPLIANT') return { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' };
//         if (s === 'NON_COMPLIANT') return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' };
//         return { bg: '#fffbeb', text: '#d97706', border: '#fde68a' };
//     };

//     const getPolicyColors = (s) => {
//         if (s === 'ACTIVE') return { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' };
//         if (s === 'VIOLATED') return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' };
//         return { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' };
//     };

//     const getDaysColor = (d) => {
//         if (d === null || d === undefined) return '#64748b';
//         if (d < 0) return '#dc2626';
//         if (d <= 30) return '#d97706';
//         return '#16a34a';
//     };

//     if (loading) return (
//         <div className="flex min-h-screen bg-[#f8fafc] items-center justify-center">
//             <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
//         </div>
//     );

//     const cColors = getStatusColors(report?.compliance_status);
//     const pColors = getPolicyColors(report?.policy_status);

//     return (
//         <div className="flex min-h-screen bg-[#f8fafc]">
//             <ReportSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

//             <div className="flex-1 flex flex-col min-w-0">
//                 <ReportHeader hideSearch />

//                 <main className="flex-1 p-6 lg:p-10">
//                     <div className="max-w-4xl mx-auto">

//                         {/* Back */}
//                         <button
//                             onClick={() => navigate('/reports')}
//                             className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors font-medium text-sm"
//                         >
//                             <FiArrowLeft /> Back to Reports
//                         </button>

//                         {/* Title row */}
//                         <div className="flex items-center justify-between mb-7">
//                             <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Report Details</h1>
//                             <button
//                                 onClick={handleDownload}
//                                 className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
//                             >
//                                 <FiDownload size={15} /> Download JSON
//                             </button>
//                         </div>

//                         <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

//                             {/* Dark header strip */}
//                             <div style={{ background: 'linear-gradient(135deg,#1e293b 0%,#334155 100%)', padding: '28px 32px', display: 'flex', alignItems: 'center', gap: '16px' }}>
//                                 <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//                                     <FiShield size={24} color="#fff" />
//                                 </div>
//                                 <div>
//                                     <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Dataset</p>
//                                     <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>{report.dataset_name}</h2>
//                                 </div>
//                                 <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
//                                     <span style={{ padding: '6px 14px', borderRadius: '999px', background: pColors.bg, color: pColors.text, border: `1px solid ${pColors.border}`, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em' }}>
//                                         {report.policy_status || 'UNKNOWN'}
//                                     </span>
//                                     <span style={{ padding: '6px 14px', borderRadius: '999px', background: cColors.bg, color: cColors.text, border: `1px solid ${cColors.border}`, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em' }}>
//                                         {report.compliance_status || 'PENDING'}
//                                     </span>
//                                 </div>
//                             </div>

//                             {/* Grid of detail cells */}
//                             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1px', background: '#f1f5f9' }}>
//                                 {[
//                                     { label: 'Report ID', value: `#${report.id}`, icon: null },
//                                     { label: 'Retention Period', value: report.retention_period || '—', icon: <FiClock size={16} color="#94a3b8" /> },
//                                     { label: 'Expiry Date', value: report.expiry_date || '—', icon: <FiCalendar size={16} color="#94a3b8" /> },
//                                     { label: 'Created At', value: report.created_at ? new Date(report.created_at).toLocaleString() : '—', icon: <FiCalendar size={16} color="#94a3b8" /> },
//                                     { label: 'Last Reviewed', value: report.last_reviewed_at ? new Date(report.last_reviewed_at).toLocaleString() : 'Not yet reviewed', icon: null },
//                                 ].map((cell, i) => (
//                                     <div key={i} style={{ background: '#fff', padding: '22px 24px' }}>
//                                         <div className="flex items-center gap-2 mb-1">
//                                             {cell.icon}
//                                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cell.label}</p>
//                                         </div>
//                                         <p className="font-semibold text-slate-700 text-sm">{cell.value}</p>
//                                     </div>
//                                 ))}

//                                 {/* Days Remaining — right-aligned, coloured */}
//                                 <div style={{ background: '#fff', padding: '22px 24px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
//                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Days Remaining</p>
//                                     <p style={{ fontSize: '1.5rem', fontWeight: 800, color: getDaysColor(report.days_remaining) }}>
//                                         {report.days_remaining !== null && report.days_remaining !== undefined
//                                             ? (report.days_remaining < 0 ? `${Math.abs(report.days_remaining)}d expired` : `${report.days_remaining}d`)
//                                             : '—'}
//                                     </p>
//                                 </div>

//                                 {/* Comment — full width */}
//                                 <div style={{ background: '#fff', padding: '22px 24px', gridColumn: '1 / -1', display: 'flex', gap: '10px' }}>
//                                     <FiFileText size={18} color="#94a3b8" style={{ marginTop: '2px', flexShrink: 0 }} />
//                                     <div style={{ flex: 1 }}>
//                                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Review Comment</p>
//                                         <p style={{ background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #e2e8f0', color: '#475569', lineHeight: 1.6, fontSize: '0.95rem' }}>
//                                             {report.review_comment || 'No comments recorded.'}
//                                         </p>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Policy status bar */}
//                             <div className="p-5 bg-slate-900 m-6 rounded-2xl border border-slate-800 flex items-center justify-between">
//                                 <div className="flex items-center gap-3">
//                                     <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
//                                         <FiShield className="text-blue-400" />
//                                     </div>
//                                     <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Policy Status</p>
//                                 </div>
//                                 <span className={`px-5 py-2 rounded-xl text-sm font-black uppercase tracking-widest ${report.policy_status === 'ACTIVE' ? 'bg-green-500 text-white' : report.policy_status === 'VIOLATED' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
//                                     {report.policy_status || 'UNDER_REVIEW'}
//                                 </span>
//                             </div>

//                         </div>
//                     </div>
//                 </main>
//             </div>
//         </div>
//     );
// }


// import { useState, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import axios from 'axios';
// import toast from 'react-hot-toast';

// // 1. IMPORTING COMPONENTS (Fixes ReferenceError: ReportHeader is not defined)
// import ReportSidebar from '../components/ReportSidebar';
// import ReportHeader from '../components/ReportHeader'; 
// import { FiArrowLeft, FiDownload } from 'react-icons/fi';

// const BASE = 'http://localhost:8081/api/v1';

// export default function ReportDetail() {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const [report, setReport] = useState(null);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const fetchReport = async () => {
//             setLoading(true);
//             try {
//                 const res = await axios.get(`${BASE}/compliance-reports/${id}`);
//                 setReport(res.data);
//             } catch (err) {
//                 toast.error('Failed to load report');
//                 navigate('/reports');
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchReport();
//     }, [id, navigate]);

//     // Use native browser print to avoid html2canvas crashes
//     const handleDownload = () => {
//         window.print();
//     };

//     if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
//     if (!report) return null;

//     return (
//         /* 2. THE FLEX WRAPPER (Fixes Alignment) */
//         <div className="flex min-h-screen bg-[#f8fafc]">
            
//             {/* Sidebar now sits next to content instead of floating over it */}
//             <ReportSidebar />
            
//             {/* Main content wrapper */}
//             <div className="flex-1 flex flex-col min-w-0">
//                 <ReportHeader hideSearch /> 

//                 <main className="flex-1 p-6 lg:p-10">
//                     <div className="max-w-4xl mx-auto">
//                         <button onClick={() => navigate('/reports')} className="text-slate-500 mb-6 flex items-center gap-2 print:hidden">
//                             <FiArrowLeft /> Back to Reports
//                         </button>

//                         <div className="flex items-center justify-between mb-7 print:hidden">
//                             <h1 className="text-2xl font-bold text-slate-800">Report Details</h1>
//                             <button 
//                                 onClick={handleDownload} 
//                                 className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
//                             >
//                                 <FiDownload size={15} /> Download PDF
//                             </button>
//                         </div>

//                         {/* ID target for Print CSS */}
//                         <div id="report-content" className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
//                             <h2 className="text-3xl font-extrabold text-slate-900 mb-8 pb-4 border-b border-slate-100">{report.dataset_name}</h2>
                            
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                                 <div className="p-4 bg-slate-50 rounded-lg">
//                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
//                                     <p className="text-lg font-semibold text-slate-700">{report.compliance_status}</p>
//                                 </div>
//                                 <div className="p-4 bg-slate-50 rounded-lg">
//                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Policy</p>
//                                     <p className="text-lg font-semibold text-slate-700">{report.policy_status}</p>
//                                 </div>
//                                 <div className="p-4 bg-slate-50 rounded-lg">
//                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Retention</p>
//                                     <p className="text-lg font-semibold text-slate-700">{report.retention_period}</p>
//                                 </div>
//                                 <div className="p-4 bg-slate-50 rounded-lg">
//                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Created At</p>
//                                     <p className="text-lg font-semibold text-slate-700">{new Date(report.created_at).toLocaleString()}</p>
//                                 </div>
//                             </div>

//                             <div className="mt-8">
//                                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Review Comment</p>
//                                 <div className="bg-slate-50 p-6 rounded-lg border border-slate-100 text-slate-700 leading-relaxed">
//                                     {report.review_comment || "No comments recorded for this dataset."}
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </main>
//             </div>
//         </div>
//     );
// }

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable'; // Modern import for table

import ReportSidebar from '../components/ReportSidebar';
import ReportHeader from '../components/ReportHeader'; 
import { FiArrowLeft, FiDownload } from 'react-icons/fi';

const BASE = 'http://localhost:8089/api/v1';

export default function ReportDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${BASE}/compliance-reports/${id}`);
                setReport(res.data);
            } catch (err) {
                toast.error('Failed to load report');
                navigate('/reports');
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [id, navigate]);

    // FIXED PDF DOWNLOAD: This will only run when you click the button
    const handleDownloadPDF = () => {
        if (!report) return;

        const doc = new jsPDF();
        
        doc.setFontSize(20);
        doc.text(`Compliance Report: ${report.dataset_name}`, 14, 20);
        
        // Modern syntax: autoTable(doc, { ... })
        autoTable(doc, {
            startY: 30,
            head: [['Field', 'Details']],
            body: [
                ['Status', report.compliance_status || 'N/A'],
                ['Policy', report.policy_status || 'N/A'],
                ['Retention', report.retention_period || 'N/A'],
                ['Created At', report.created_at ? new Date(report.created_at).toLocaleString() : 'N/A'],
            ],
            theme: 'striped',
        });

        const finalY = doc.lastAutoTable.finalY + 10;
        doc.setFontSize(12);
        doc.text("Review Comment:", 14, finalY);
        doc.setFontSize(10);
        doc.text(report.review_comment || "No comments recorded.", 14, finalY + 7, { maxWidth: 180 });

        doc.save(`report-${report.id}.pdf`);
        toast.success("PDF downloaded successfully!");
    };

    if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
    if (!report) return null;

    return (
        /* FLEX WRAPPER: Ensures alignment works between sidebar and content */
        <div className="flex min-h-screen bg-[#f8fafc]">
            <ReportSidebar />
            
            <div className="flex-1 flex flex-col min-w-0">
                <ReportHeader hideSearch /> 

                <main className="flex-1 p-6 lg:p-10">
                    <div className="max-w-4xl mx-auto">
                        <button onClick={() => navigate('/reports')} className="text-slate-500 mb-6 flex items-center gap-2">
                            <FiArrowLeft /> Back to Reports
                        </button>

                        <div className="flex items-center justify-between mb-7">
                            <h1 className="text-2xl font-bold text-slate-800">Report Details</h1>
                            <button 
                                onClick={handleDownloadPDF} // Only triggers on click
                                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg"
                            >
                                <FiDownload size={15} /> Download PDF
                            </button>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="text-3xl font-extrabold text-slate-900 mb-8 pb-4 border-b border-slate-100">{report.dataset_name}</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                    <p className="text-lg font-semibold text-slate-700">{report.compliance_status}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Policy</p>
                                    <p className="text-lg font-semibold text-slate-700">{report.policy_status}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Retention</p>
                                    <p className="text-lg font-semibold text-slate-700">{report.retention_period}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Created At</p>
                                    <p className="text-lg font-semibold text-slate-700">{new Date(report.created_at).toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="mt-8">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Review Comment</p>
                                <div className="bg-slate-50 p-6 rounded-lg border border-slate-100 text-slate-700 leading-relaxed">
                                    {report.review_comment || "No comments recorded for this dataset."}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}