import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ComplianceSidebar from '../components/ComplianceSidebar';
import ComplianceHeader from '../components/ComplianceHeader';
import client from '../api/Client';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiShield, FiAlertCircle, FiCheckCircle, FiMoreVertical, FiFilter, FiDownload, FiEye, FiEdit2, FiTrash2, FiActivity, FiX, FiTrendingUp } from 'react-icons/fi';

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
        if (expiry < now) return { label: 'Expired', color: '#dc2626', bg: '#fef2f2', border: '#fee2e2', icon: '⛔' };
        const midnight = new Date(); midnight.setHours(23, 59, 59, 999);
        if (expiry <= midnight) return { label: 'Expiring today', color: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: '⚠' };
        const expiryDateLocal = new Date(expiry);
        expiryDateLocal.setHours(0, 0, 0, 0);
        const todayLocal = new Date(now);
        todayLocal.setHours(0, 0, 0, 0);
        const days = Math.round((expiryDateLocal - todayLocal) / 86400000);
        return { label: `Expiring in ${days} days`, color: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: '⚠' };
    } catch { return null; }
};

const ComplianceDashboard = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    // View modal state
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [viewingReview, setViewingReview] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:8081/api/v1/compliance-reports');
            setReviews(res.data);
        } catch (err) {
            console.error('Error fetching data:', err);
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // ─── Stats ───
    const totalReviews = reviews.length;
    const activeReviews = reviews.filter(r => r.compliance_status === 'COMPLIANT').length;
    const totalViolations = reviews.filter(r => r.compliance_status === 'NON_COMPLIANT' || r.policy_status === 'VIOLATED').length;
    const complianceRate = totalReviews > 0 ? ((activeReviews / totalReviews) * 100).toFixed(1) : '0.0';

    // ─── REVIEW ACTION ───
    const handleReviewClick = (review) => {
        navigate(`/review-policy?id=${review.id}`);
    };

    // ─── VIEW ACTION — opens full-page view ───
    const handleViewClick = (review) => {
        navigate(`/view-policy?id=${review.id}`);
    };

    return (
        <div className="flex min-h-screen bg-[#f8fafc]">
            <ComplianceSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col min-w-0">
                <ComplianceHeader hideSearch />

                <main className="flex-1 p-6 lg:p-8">
                    <div className="max-w-[1400px] mx-auto">

                        {/* Page Header */}
                        <div className="flex items-start justify-between mb-6">
                            <div>
                                <h1 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', letterSpacing: '-0.025em' }}>
                                    Compliance Dashboard
                                </h1>
                                <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.875rem', color: '#94a3b8', marginTop: '4px' }}>
                                    Monitor and manage compliance reviews across datasets
                                </p>
                            </div>
                        </div>

                        {/* Stat Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                            {/* Total Reviews */}
                            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px 24px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Total Reviews</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>{totalReviews}</p>
                                </div>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FiShield size={20} color="#3b82f6" />
                                </div>
                            </div>

                            {/* Active Reviews */}
                            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px 24px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Compliant Reviews</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>{activeReviews}</p>
                                </div>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FiCheckCircle size={20} color="#22c55e" />
                                </div>
                            </div>

                            {/* Total Violations */}
                            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px 24px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Non-Compliant/Pending</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>{totalViolations}</p>
                                </div>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FiAlertCircle size={20} color="#ef4444" />
                                </div>
                            </div>

                            {/* Compliance Rate */}
                            <div style={{ background: '#fff', borderRadius: '12px', padding: '20px 24px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Compliance Rate</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>{complianceRate}%</p>
                                </div>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#faf5ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FiTrendingUp size={20} color="#8b5cf6" />
                                </div>
                            </div>
                        </div>

                        {/* Review Overview */}
                        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9' }}>
                                <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 600, color: '#1e293b' }}>Review Overview</h2>
                            </div>

                            {loading ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0' }}>
                                    <div style={{ width: '32px', height: '32px', border: '3px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                    <span style={{ marginLeft: '12px', color: '#94a3b8', fontFamily: 'Inter, system-ui, sans-serif' }}>Loading reviews...</span>
                                </div>
                            ) : reviews.length === 0 ? (
                                <div className="text-center py-12">
                                    <FiShield size={40} className="text-slate-300 mx-auto mb-3" />
                                    <p className="text-slate-400 font-inter">No compliance reviews yet</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Inter, system-ui, sans-serif' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Review ID</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Dataset Name</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Policy Type</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Policy Status</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Compliance</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Comments</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Created At</th>
                                                <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Last Reviewed</th>
                                                <th style={{ textAlign: 'center', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reviews.map((review) => (
                                                <tr key={review.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                    <td style={{ padding: '14px 16px', fontSize: '0.875rem', fontWeight: 500, color: '#1e293b' }}>{review.id}</td>
                                                    <td style={{ padding: '14px 16px', fontSize: '0.875rem', fontWeight: 500, color: '#1e293b' }}>{review.dataset_name}</td>
                                                    <td style={{ padding: '14px 16px', fontSize: '0.875rem', color: '#64748b' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                            <span>Retention Policy</span>
                                                            {(() => {
                                                                const s = getRetentionStatus(review.created_at, review.retention_period);
                                                                if (!s) return null;
                                                                return (
                                                                    <span style={{
                                                                        fontSize: '0.7rem', fontWeight: 700,
                                                                        padding: '2px 8px', borderRadius: '999px',
                                                                        display: 'inline-block', width: 'fit-content',
                                                                        background: s.bg, color: s.color, border: `1px solid ${s.border}`
                                                                    }}>
                                                                        {s.icon} {s.label}
                                                                    </span>
                                                                );
                                                            })()}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '14px 16px' }}>
                                                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: review.policy_status === 'ACTIVE' ? '#16a34a' : review.policy_status === 'VIOLATED' ? '#dc2626' : '#ca8a04' }}>
                                                            {review.policy_status || 'UNDER_REVIEW'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '14px 16px' }}>
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            fontWeight: 700,
                                                            padding: '4px 8px',
                                                            borderRadius: '6px',
                                                            background: review.compliance_status === 'COMPLIANT' ? '#f0fdf4' : review.compliance_status === 'NON_COMPLIANT' ? '#fef2f2' : '#f8fafc',
                                                            color: review.compliance_status === 'COMPLIANT' ? '#16a34a' : review.compliance_status === 'NON_COMPLIANT' ? '#dc2626' : '#94a3b8',
                                                            border: `1px solid ${review.compliance_status === 'COMPLIANT' ? '#dcfce7' : review.compliance_status === 'NON_COMPLIANT' ? '#fee2e2' : '#e2e8f0'}`
                                                        }}>
                                                            {review.compliance_status || 'PENDING'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#475569', maxWidth: '200px' }}>
                                                        <div className="truncate" title={review.review_comment}>{review.review_comment || '-'}</div>
                                                    </td>
                                                    <td style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#64748b' }}>
                                                        {review.created_at ? new Date(review.created_at).toLocaleString() : 'N/A'}
                                                    </td>
                                                    <td style={{ padding: '14px 16px', fontSize: '0.8rem', color: '#64748b' }}>
                                                        {review.last_reviewed_at ? new Date(review.last_reviewed_at).toLocaleString() : '-'}
                                                    </td>
                                                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                            <button
                                                                onClick={() => handleReviewClick(review)}
                                                                style={{ padding: '6px', borderRadius: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#2563eb' }}
                                                                title="Review Policy"
                                                            >
                                                                <FiEdit2 size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleViewClick(review)}
                                                                style={{ padding: '6px', borderRadius: '6px', border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                                                                title="View"
                                                            >
                                                                <FiEye size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* ─── VIEW MODAL ─── */}
            {viewModalOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
                    <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', width: '100%', maxWidth: '480px', padding: '32px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>Review Details</h2>
                            <button onClick={() => { setViewModalOpen(false); setViewingReview(null); }} style={{ padding: '8px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: '8px' }}><FiX size={20} /></button>
                        </div>

                        {viewingReview ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ padding: '14px 16px', background: '#f8fafc', borderRadius: '10px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Dataset</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>{viewingReview.dataset_name}</p>
                                </div>
                                <div style={{ padding: '14px 16px', background: '#f8fafc', borderRadius: '10px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Status</p>
                                    <p className={viewingReview.compliance_status === 'COMPLIANT' ? 'text-green-600 font-bold' : viewingReview.compliance_status === 'NON_COMPLIANT' ? 'text-red-600 font-bold' : 'text-yellow-600 font-bold'}>
                                        {viewingReview.compliance_status || 'PENDING'}
                                    </p>
                                </div>
                                <div style={{ padding: '14px 16px', background: '#f8fafc', borderRadius: '10px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Comment</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.9rem', color: '#475569' }}>
                                        {viewingReview.review_comment || 'No comments'}
                                    </p>
                                </div>
                            </div>
                        ) : null}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                            <button
                                onClick={() => { setViewModalOpen(false); setViewingReview(null); }}
                                style={{ fontFamily: 'Inter, system-ui, sans-serif', padding: '8px 20px', borderRadius: '8px', border: 'none', background: '#f1f5f9', color: '#475569', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComplianceDashboard;
