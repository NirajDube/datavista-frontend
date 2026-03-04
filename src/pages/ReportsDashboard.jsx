import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import ReportSidebar from '../components/ReportSidebar';
import ReportHeader from '../components/ReportHeader';
import {
    FiFileText, FiDownload, FiEye, FiRefreshCw,
    FiCheckCircle, FiAlertCircle, FiTrendingUp, FiPlus, FiActivity,
    FiCalendar, FiShield
} from 'react-icons/fi';

const BASE = 'http://localhost:8081/api/v1';

export default function ReportsDashboard() {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE}/compliance-reports`);
            setReports(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load compliance reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchReports(); }, []);

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            await axios.post(`${BASE}/compliance-reports/generate`);
            toast.success('Compliance snapshot generated!');
            fetchReports();
        } catch (err) {
            console.error(err);
            toast.error('Failed to generate report');
        } finally {
            setGenerating(false);
        }
    };

    const total = reports.length;
    const compliant = reports.filter(r => r.compliance_status === 'COMPLIANT').length;
    const nonCompliant = reports.filter(r => r.compliance_status === 'NON_COMPLIANT').length;
    const violated = reports.filter(r => r.policy_status === 'VIOLATED').length;
    const rate = total > 0 ? ((compliant / total) * 100).toFixed(1) : '0.0';

    const stats = [
        {
            label: 'Total Reports', value: total,
            icon: <FiFileText size={22} />,
            gradient: 'from-blue-500 to-blue-600',
            bg: 'bg-blue-50', text: 'text-blue-600',
            sub: 'All time records',
        },
        {
            label: 'Compliant', value: compliant,
            icon: <FiCheckCircle size={22} />,
            gradient: 'from-emerald-500 to-emerald-600',
            bg: 'bg-emerald-50', text: 'text-emerald-600',
            sub: `${total > 0 ? ((compliant / total) * 100).toFixed(0) : 0}% of total`,
        },
        {
            label: 'Non-Compliant', value: nonCompliant,
            icon: <FiAlertCircle size={22} />,
            gradient: 'from-red-500 to-red-600',
            bg: 'bg-red-50', text: 'text-red-600',
            sub: `${violated} policy violation${violated !== 1 ? 's' : ''}`,
        },
        {
            label: 'Compliance Rate', value: `${rate}%`,
            icon: <FiTrendingUp size={22} />,
            gradient: 'from-purple-500 to-purple-600',
            bg: 'bg-purple-50', text: 'text-purple-600',
            sub: 'Overall score',
        },
    ];

    const complianceBadge = (s) => {
        if (s === 'COMPLIANT') return { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
        if (s === 'NON_COMPLIANT') return { cls: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' };
        return { cls: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' };
    };

    const policyBadge = (s) => {
        if (s === 'ACTIVE') return 'font-semibold text-emerald-600';
        if (s === 'VIOLATED') return 'font-semibold text-red-600';
        return 'font-semibold text-amber-600';
    };

    const daysBadge = (days) => {
        if (days === null || days === undefined) return null;
        if (days < 0) return { cls: 'bg-red-50 text-red-700 border-red-200', label: `${Math.abs(days)}d over` };
        if (days <= 30) return { cls: 'bg-amber-50 text-amber-700 border-amber-200', label: `${days}d left` };
        return { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: `${days}d` };
    };

    return (
        <div className="flex min-h-screen bg-[#f1f5f9]">
            <ReportSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <div className="flex-1 flex flex-col min-w-0">
                <ReportHeader hideSearch />

                <main className="flex-1 p-5 lg:p-8 overflow-auto">
                    <div className="max-w-[1400px] mx-auto space-y-6">

                        {/* ── Page Header ── */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl px-7 py-5 border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                                    <FiShield size={22} className="text-blue-500" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Compliance Reports</h1>
                                    <p className="text-sm text-slate-400 mt-0.5">View, download and generate system-wide compliance snapshots</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={fetchReports}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
                                >
                                    <FiRefreshCw size={15} /> Refresh
                                </button>
                                <button
                                    onClick={handleGenerate}
                                    disabled={generating}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-all shadow-lg shadow-blue-900/20 disabled:opacity-60"
                                >
                                    {generating
                                        ? <><FiActivity size={15} className="animate-pulse" /> Generating...</>
                                        : <><FiPlus size={15} /> Generate Snapshot</>}
                                </button>
                            </div>
                        </div>

                        {/* ── Stat Cards ── */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                            {stats.map((s, i) => (
                                <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`w-12 h-12 rounded-xl ${s.bg} ${s.text} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                            {s.icon}
                                        </div>
                                        <span className="text-xs text-slate-400 font-medium">{s.sub}</span>
                                    </div>
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{s.label}</p>
                                    <p className="text-4xl font-extrabold text-slate-800">{s.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* ── Reports Table ── */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

                            {/* Table header */}
                            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                                        <FiFileText size={18} />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-800">All Reports</h2>
                                        <p className="text-xs text-slate-400">{total} record{total !== 1 ? 's' : ''} found</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <FiCalendar size={14} className="text-slate-400" />
                                    <span className="text-xs text-slate-400">
                                        {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </span>
                                </div>
                            </div>

                            {loading ? (
                                <div className="flex items-center justify-center py-20 gap-4">
                                    <div className="w-8 h-8 border-[3px] border-blue-500 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-slate-400 text-sm font-medium">Loading reports...</span>
                                </div>
                            ) : reports.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center">
                                        <FiFileText size={30} className="text-slate-300" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-slate-500 font-semibold">No reports yet</p>
                                        <p className="text-slate-400 text-sm mt-1">Click <strong>Generate Snapshot</strong> to create one</p>
                                    </div>
                                    <button
                                        onClick={handleGenerate}
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors"
                                    >
                                        <FiPlus size={14} /> Generate First Snapshot
                                    </button>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm" style={{ minWidth: '860px' }}>
                                        <thead>
                                            <tr className="border-b border-slate-50 bg-slate-50/80">
                                                {['#', 'Dataset', 'Retention', 'Policy Status', 'Compliance', 'Expiry Date', 'Days Left', 'Created At', ''].map(h => (
                                                    <th key={h} className="px-5 py-3.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reports.map((r, idx) => {
                                                const badge = complianceBadge(r.compliance_status);
                                                const days = daysBadge(r.days_remaining);
                                                return (
                                                    <tr
                                                        key={r.id}
                                                        className="border-b border-slate-50 hover:bg-blue-50/30 transition-colors group cursor-pointer"
                                                        onClick={() => navigate(`/reports/${r.id}`)}
                                                    >
                                                        <td className="px-5 py-4">
                                                            <span className="text-xs font-mono font-bold text-slate-300">#{idx + 1}</span>
                                                        </td>
                                                        <td className="px-5 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                                                                    <FiShield size={14} className="text-blue-400" />
                                                                </div>
                                                                <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{r.dataset_name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-4 text-slate-500 text-xs font-medium">{r.retention_period || '—'}</td>
                                                        <td className={`px-5 py-4 text-sm ${policyBadge(r.policy_status)}`}>{r.policy_status || 'UNDER_REVIEW'}</td>
                                                        <td className="px-5 py-4">
                                                            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border ${badge.cls}`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${badge.dot}`} />
                                                                {r.compliance_status || 'PENDING'}
                                                            </span>
                                                        </td>
                                                        <td className="px-5 py-4 text-slate-500 text-xs whitespace-nowrap">{r.expiry_date || '—'}</td>
                                                        <td className="px-5 py-4">
                                                            {days ? (
                                                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${days.cls}`}>{days.label}</span>
                                                            ) : '—'}
                                                        </td>
                                                        <td className="px-5 py-4 text-slate-400 text-xs whitespace-nowrap">
                                                            {r.created_at ? new Date(r.created_at).toLocaleString() : '—'}
                                                        </td>
                                                        <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => navigate(`/reports/${r.id}`)}
                                                                    className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors"
                                                                    title="View"
                                                                ><FiEye size={15} /></button>
                                                                <button
                                                                    onClick={() => {
                                                                        const blob = new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' });
                                                                        const url = URL.createObjectURL(blob);
                                                                        const a = document.createElement('a');
                                                                        a.href = url; a.download = `report-${r.id}.json`; a.click();
                                                                        URL.revokeObjectURL(url);
                                                                    }}
                                                                    className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
                                                                    title="Download"
                                                                ><FiDownload size={15} /></button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                    </div>
                </main>
            </div>
        </div>
    );
}
