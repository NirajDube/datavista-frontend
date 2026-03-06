import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ComplianceSidebar from '../components/ComplianceSidebar';
import ComplianceHeader from '../components/ComplianceHeader';
import axios from 'axios';
import { FiArrowLeft, FiShield, FiClock, FiCheckCircle, FiAlertCircle, FiCalendar, FiFileText, FiUser } from 'react-icons/fi';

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
                            <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', padding: '28px 32px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FiShield size={24} color="#fff" />
                                </div>
                                <div>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Dataset</p>
                                    <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>{report.dataset_name}</h2>
                                </div>
                                <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
                                    <span style={{ padding: '6px 14px', borderRadius: '999px', background: policyColors.bg, color: policyColors.text, border: `1px solid ${policyColors.border}`, fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                                        {report.policy_status || 'UNKNOWN'}
                                    </span>
                                    <span style={{ padding: '6px 14px', borderRadius: '999px', background: complianceColors.bg, color: complianceColors.text, border: `1px solid ${complianceColors.border}`, fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                                        {report.compliance_status || 'PENDING'}
                                    </span>
                                </div>
                            </div>

                            {/* Detail Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: '#f1f5f9' }}>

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

                                {/* Days Remaining — right-aligned */}
                                <div style={{ background: '#fff', padding: '22px 28px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', textAlign: 'right' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Days Remaining</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.4rem', fontWeight: 800, color: getDaysColor(report.days_remaining) }}>
                                        {report.days_remaining !== null && report.days_remaining !== undefined
                                            ? (report.days_remaining < 0 ? `${Math.abs(report.days_remaining)}d Expired` : `${report.days_remaining}d`)
                                            : '—'}
                                    </p>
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
                            <div style={{ padding: '20px 28px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <button
                                    onClick={() => navigate('/governance')}
                                    style={{ fontFamily: 'Inter, system-ui, sans-serif', padding: '10px 22px', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
                                >
                                    ← Back
                                </button>
                                <button
                                    onClick={() => navigate(`/review-policy?id=${id}`)}
                                    style={{ fontFamily: 'Inter, system-ui, sans-serif', padding: '10px 22px', borderRadius: '10px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}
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
