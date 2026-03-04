import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import ReportSidebar from '../components/ReportSidebar';
import ReportHeader from '../components/ReportHeader';
import {
    FiList, FiRefreshCw, FiDownload, FiChevronDown, FiChevronUp,
    FiActivity, FiFilter
} from 'react-icons/fi';

const BASE = 'http://localhost:8081/api/v1';

const ACTION_COLORS = {
    CREATE: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500' },
    INSERT: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500' },
    UPDATE: { cls: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-400' },
    PATCH: { cls: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-400' },
    DELETE: { cls: 'bg-red-50 text-red-700 border-red-200', bar: 'bg-red-500' },
    REMOVE: { cls: 'bg-red-50 text-red-700 border-red-200', bar: 'bg-red-500' },
};

const getActionStyle = (action = '') => {
    const key = Object.keys(ACTION_COLORS).find(k => action.toUpperCase().includes(k));
    return key ? ACTION_COLORS[key] : { cls: 'bg-blue-50 text-blue-700 border-blue-200', bar: 'bg-blue-500' };
};

export default function AuditLogs() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [actionFilter, setActionFilter] = useState('ALL');

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE}/system-audit-log`);
            setLogs(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLogs(); }, []);

    const handleDownload = () => {
        const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `audit-logs-${Date.now()}.json`; a.click();
        URL.revokeObjectURL(url);
        toast.success('Logs exported!');
    };

    const actionTypes = ['ALL', ...new Set(logs.map(l => l.action_type || l.action || 'UNKNOWN').filter(Boolean))];
    const filteredLogs = actionFilter === 'ALL' ? logs : logs.filter(l => (l.action_type || l.action) === actionFilter);
    const toggle = (id) => setExpandedId(prev => prev === id ? null : id);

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
                                <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center">
                                    <FiList size={22} className="text-purple-500" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Audit Logs</h1>
                                    <p className="text-sm text-slate-400 mt-0.5">System change history with before / after deltas for regulators</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                                {/* Filter */}
                                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50">
                                    <FiFilter size={14} className="text-slate-400" />
                                    <select
                                        value={actionFilter}
                                        onChange={e => setActionFilter(e.target.value)}
                                        className="bg-transparent text-slate-600 text-sm font-semibold outline-none cursor-pointer"
                                    >
                                        {actionTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <button
                                    onClick={fetchLogs}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
                                >
                                    <FiRefreshCw size={15} /> Refresh
                                </button>
                                <button
                                    onClick={handleDownload}
                                    disabled={logs.length === 0}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold transition-all shadow-lg shadow-purple-900/20 disabled:opacity-50"
                                >
                                    <FiDownload size={15} /> Export Logs
                                </button>
                            </div>
                        </div>

                        {/* ── Stat Cards ── */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                                { label: 'Total Entries', value: logs.length, icon: <FiList size={20} />, bg: 'bg-blue-50', text: 'text-blue-500' },
                                { label: 'Showing', value: filteredLogs.length, icon: <FiActivity size={20} />, bg: 'bg-purple-50', text: 'text-purple-500' },
                                { label: 'Action Types', value: actionTypes.length - 1, icon: <FiFilter size={20} />, bg: 'bg-amber-50', text: 'text-amber-500' },
                                {
                                    label: 'Latest Entry',
                                    value: logs[0]?.created_at ? new Date(logs[0].created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—',
                                    icon: <FiRefreshCw size={20} />, bg: 'bg-emerald-50', text: 'text-emerald-500'
                                },
                            ].map((s, i) => (
                                <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.text} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                            {s.icon}
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{s.label}</p>
                                    <p className="text-3xl font-extrabold text-slate-800">{s.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* ── Log Entries ── */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500">
                                        <FiList size={18} />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-800">Change Events</h2>
                                        <p className="text-xs text-slate-400">{filteredLogs.length} entries</p>
                                    </div>
                                </div>
                            </div>

                            {loading ? (
                                <div className="flex items-center justify-center py-20 gap-4">
                                    <div className="w-8 h-8 border-[3px] border-purple-500 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-slate-400 text-sm font-medium">Loading audit logs...</span>
                                </div>
                            ) : filteredLogs.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center">
                                        <FiList size={30} className="text-slate-300" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-slate-500 font-semibold">No audit log entries found</p>
                                        <p className="text-slate-400 text-sm mt-1">Activity will appear here as users interact with the system</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-50">
                                    {filteredLogs.map((log, idx) => {
                                        const actionKey = log.action_type || log.action || 'UNKNOWN';
                                        const style = getActionStyle(actionKey);
                                        const isExpanded = expandedId === (log.id ?? idx);
                                        const hasDelta = log.before_value || log.after_value || log.changes;

                                        return (
                                            <div key={log.id ?? idx}>
                                                {/* Row */}
                                                <div
                                                    className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50/60 transition-colors cursor-pointer group"
                                                    onClick={() => hasDelta && toggle(log.id ?? idx)}
                                                >
                                                    {/* Coloured left bar */}
                                                    <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${style.bar}`} style={{ minHeight: '32px' }} />

                                                    {/* Index */}
                                                    <span className="text-xs text-slate-300 font-mono w-5 pt-1 flex-shrink-0">{idx + 1}</span>

                                                    {/* Action badge */}
                                                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border flex-shrink-0 mt-0.5 uppercase tracking-wide ${style.cls}`}>
                                                        {actionKey}
                                                    </span>

                                                    {/* Info */}
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-semibold text-slate-800 text-sm">
                                                            {log.entity_name || log.resource || log.table_name || 'System Event'}
                                                            {log.entity_id && <span className="text-slate-400 font-normal ml-1 text-xs">#{log.entity_id}</span>}
                                                        </p>
                                                        {log.performed_by && (
                                                            <p className="text-xs text-slate-400 mt-0.5">
                                                                by <span className="font-semibold text-slate-600">{log.performed_by}</span>
                                                            </p>
                                                        )}
                                                        {log.description && (
                                                            <p className="text-xs text-slate-400 mt-1 line-clamp-1">{log.description}</p>
                                                        )}
                                                    </div>

                                                    {/* Timestamp */}
                                                    <span className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0 pt-1">
                                                        {log.created_at ? new Date(log.created_at).toLocaleString() : '—'}
                                                    </span>

                                                    {/* Toggle */}
                                                    {hasDelta && (
                                                        <button className="flex-shrink-0 p-1.5 rounded-lg text-slate-300 hover:bg-slate-100 hover:text-slate-600 transition-colors group-hover:text-slate-500">
                                                            {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Delta panel */}
                                                {hasDelta && isExpanded && (
                                                    <div className="px-6 pb-5 bg-slate-50/60 grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className="w-2 h-2 rounded-full bg-red-400" />
                                                                <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Before</p>
                                                            </div>
                                                            <pre className="bg-white border border-red-100 rounded-xl p-4 text-xs text-red-800 overflow-x-auto leading-relaxed font-mono shadow-sm">
                                                                {log.before_value
                                                                    ? (typeof log.before_value === 'string' ? log.before_value : JSON.stringify(log.before_value, null, 2))
                                                                    : 'null / empty'}
                                                            </pre>
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                                                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">After</p>
                                                            </div>
                                                            <pre className="bg-white border border-emerald-100 rounded-xl p-4 text-xs text-emerald-800 overflow-x-auto leading-relaxed font-mono shadow-sm">
                                                                {log.after_value
                                                                    ? (typeof log.after_value === 'string' ? log.after_value : JSON.stringify(log.after_value, null, 2))
                                                                    : log.changes
                                                                        ? JSON.stringify(log.changes, null, 2)
                                                                        : 'null / empty'}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                    </div>
                </main>
            </div>
        </div>
    );
}
