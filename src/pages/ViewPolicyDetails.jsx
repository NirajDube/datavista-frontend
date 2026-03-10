import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ComplianceSidebar from '../components/ComplianceSidebar';
import ComplianceHeader from '../components/ComplianceHeader';
import axios from 'axios';
import { FiArrowLeft, FiShield, FiClock, FiCheckCircle, FiAlertCircle, FiCalendar, FiFileText, FiUser } from 'react-icons/fi';

// Parses "XM YD" retention + created_at → precise expiry → correct status
const getRetentionStatus = (createdAt, retentionPeriod) => {
    if (!createdAt || !retentionPeriod) return null;
    try {
        const match = retentionPeriod.match(/(?:(\d+)M)?\s*(?:(\d+)D)?/i);
        if (!match) return null;
        const expiry = new Date(createdAt);
        expiry.setMonth(expiry.getMonth() + parseInt(match[1] || '0'));
        expiry.setDate(expiry.getDate() + parseInt(match[2] || '0'));
        const now = new Date();
        if (expiry < now) return { label: 'Expired', color: '#dc2626' };
        const midnight = new Date(); midnight.setHours(23, 59, 59, 999);
        if (expiry <= midnight) return { label: 'Expiring today', color: '#d97706' };
        const expiryDateLocal = new Date(expiry);
        expiryDateLocal.setHours(0, 0, 0, 0);
        const todayLocal = new Date(now);
        todayLocal.setHours(0, 0, 0, 0);
        const days = Math.round((expiryDateLocal - todayLocal) / 86400000);
        return { label: `Expiring in ${days} days`, color: '#d97706' };
    } catch { return null; }
};

const ViewPolicyDetails = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const id = searchParams.get('id');

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await axios.get(`http://localhost:8081/api/v1/compliance-reports/${id}`);
                setReport(res.data);
            } catch (err) {
                console.error('Error fetching report:', err);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchReport();
    }, [id]);

    const getStatusColor = (status) => {
        if (status === 'COMPLIANT') return { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' };
        if (status === 'NON_COMPLIANT') return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' };
        return { bg: '#fffbeb', text: '#d97706', border: '#fde68a' };
    };

    const getPolicyStatusColor = (status) => {
        if (status === 'ACTIVE') return { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' };
        if (status === 'VIOLATED') return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' };
        return { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' };
    };

    const getDaysColor = (days) => {
        if (days === null || days === undefined) return '#64748b';
        if (days < 0) return '#dc2626';
        if (days <= 30) return '#d97706';
        return '#16a34a';
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-[#f8fafc]">
                <ComplianceSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
                <div className="flex-1 flex flex-col min-w-0">
                    <ComplianceHeader hideSearch />
                    <main className="flex-1 p-8 flex items-center justify-center">
                        <div className="text-slate-400 text-sm font-medium">Loading policy details...</div>
                    </main>
                </div>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="flex min-h-screen bg-[#f8fafc]">
                <ComplianceSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
                <div className="flex-1 flex flex-col min-w-0">
                    <ComplianceHeader hideSearch />
                    <main className="flex-1 p-8 flex items-center justify-center">
                        <div className="text-slate-400 text-sm font-medium">Policy report not found.</div>
                    </main>
                </div>
            </div>
        );
    }

    const complianceColors = getStatusColor(report.compliance_status);
    const policyColors = getPolicyStatusColor(report.policy_status);

    return (
        <div className="flex min-h-screen bg-[#f8fafc]">
            <ComplianceSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col min-w-0">
                <ComplianceHeader hideSearch />

                <main className="flex-1 p-6 lg:p-10">
                    <div className="max-w-4xl mx-auto">

                        {/* Back Button */}
                        <button
                            onClick={() => navigate('/governance')}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.875rem', fontWeight: 600, marginBottom: '28px', padding: '6px 0' }}
                        >
                            <FiArrowLeft size={18} /> Back to Dashboard
                        </button>

                        {/* Page Title */}
                        <div style={{ marginBottom: '28px' }}>
                            <h1 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.02em' }}>
                                Policy Details
                            </h1>
                        </div>

                        {/* Main Card */}
                        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden' }}>

                            {/* Header Strip */}
                            <div className="bg-gradient-to-br from-slate-800 to-slate-700 p-5 sm:p-7 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                                <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <FiShield size={24} color="#fff" />
                                </div>
                                <div className="min-w-0">
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Dataset</p>
                                    <h2 className="text-xl sm:text-2xl font-extrabold text-white truncate">{report.dataset_name}</h2>
                                </div>
                                <div className="mt-2 sm:mt-0 sm:ml-auto flex flex-wrap gap-2">
                                    <span style={{ padding: '6px 14px', borderRadius: '999px', background: policyColors.bg, color: policyColors.text, border: `1px solid ${policyColors.border}`, fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                                        {report.policy_status || 'UNKNOWN'}
                                    </span>
                                    <span style={{ padding: '6px 14px', borderRadius: '999px', background: complianceColors.bg, color: complianceColors.text, border: `1px solid ${complianceColors.border}`, fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                                        {report.compliance_status || 'PENDING'}
                                    </span>
                                </div>
                            </div>

                            {/* Detail Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[1px] bg-slate-100">

                                {/* Review ID */}
                                <div style={{ background: '#fff', padding: '22px 28px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Review ID</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>#{report.id}</p>
                                </div>

                                {/* Retention Period */}
                                <div style={{ background: '#fff', padding: '22px 28px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <FiClock size={18} color="#94a3b8" style={{ marginTop: '2px' }} />
                                    <div>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Retention Period</p>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{report.retention_period || 'Not Set'}</p>
                                    </div>
                                </div>

                                {/* Expiry Date */}
                                <div style={{ background: '#fff', padding: '22px 28px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <FiCalendar size={18} color="#94a3b8" style={{ marginTop: '2px' }} />
                                    <div>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Expiry Date</p>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{report.expiry_date || '—'}</p>
                                    </div>
                                </div>

                                {/* Days Remaining — right-aligned on desktop, left on mobile */}
                                <div className="bg-white p-5 sm:p-7 flex flex-col items-start sm:items-end justify-center sm:text-right">
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Retention Status</p>
                                    {(() => {
                                        const s = getRetentionStatus(report.created_at, report.retention_period);
                                        if (!s) return <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.1rem', fontWeight: 800, color: '#64748b' }}>—</p>;
                                        return <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.1rem', fontWeight: 800, color: s.color }}>{s.label}</p>;
                                    })()}
                                </div>

                                {/* Created At */}
                                <div style={{ background: '#fff', padding: '22px 28px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <FiCalendar size={18} color="#94a3b8" style={{ marginTop: '2px' }} />
                                    <div>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Created At</p>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.9rem', fontWeight: 600, color: '#475569' }}>
                                            {report.created_at ? new Date(report.created_at).toLocaleString() : '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Last Reviewed */}
                                <div style={{ background: '#fff', padding: '22px 28px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <FiUser size={18} color="#94a3b8" style={{ marginTop: '2px' }} />
                                    <div>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Last Reviewed</p>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.9rem', fontWeight: 600, color: '#475569' }}>
                                            {report.last_reviewed_at ? new Date(report.last_reviewed_at).toLocaleString() : 'Not yet reviewed'}
                                        </p>
                                    </div>
                                </div>

                                {/* Comment — full width */}
                                <div style={{ background: '#fff', padding: '22px 28px', gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <FiFileText size={18} color="#94a3b8" style={{ marginTop: '2px' }} />
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Review Comment</p>
                                        <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.95rem', color: '#475569', lineHeight: 1.6, background: '#f8fafc', padding: '14px 18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                                            {report.review_comment || 'No comments recorded.'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-5 sm:p-7 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                                <button
                                    onClick={() => navigate('/governance')}
                                    className="w-full sm:w-auto font-inter px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 font-semibold text-sm cursor-pointer hover:bg-slate-50 transition-colors"
                                >
                                    ← Back
                                </button>
                                <button
                                    onClick={() => navigate(`/review-policy?id=${id}`)}
                                    className="w-full sm:w-auto font-inter px-5 py-2.5 rounded-lg border-none bg-blue-600 text-white font-bold text-sm cursor-pointer hover:bg-blue-700 transition-colors"
                                >
                                    ✏ Review / Update Policy
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default ViewPolicyDetails;
