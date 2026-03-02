import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ComplianceSidebar from '../components/ComplianceSidebar';
import ComplianceHeader from '../components/ComplianceHeader';
import client from '../api/Client';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiShield, FiAlertCircle, FiCheckCircle, FiMoreVertical, FiFilter, FiDownload, FiEye, FiEdit2, FiTrash2, FiActivity, FiX, FiTrendingUp } from 'react-icons/fi';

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

    // ─── VIEW ACTION ───
    const handleViewClick = (review) => {
        setViewingReview(review);
        setViewModalOpen(true);
    };

    // If viewing review details, show full page view
    if (viewModalOpen && viewingReview) {
        return (
            <div className="flex min-h-screen bg-[#f8fafc]">
                <ComplianceSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

                <div className="flex-1 flex flex-col min-w-0">
                    <ComplianceHeader hideSearch />

                    <main className="flex-1 p-6 lg:p-8">
                        <div className="max-w-[1400px] mx-auto">
                            {/* Back Button */}
                            <button
                                onClick={() => { setViewModalOpen(false); setViewingReview(null); }}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#f1f5f9', color: '#475569', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'Inter, system-ui, sans-serif' }}
                            >
                                <FiX size={18} /> Back to Dashboard
                            </button>

                            {/* Page Title */}
                            <div style={{ marginBottom: '32px' }}>
                                <h1 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '2rem', fontWeight: 700, color: '#1e293b', letterSpacing: '-0.025em' }}>
                                    Review Details
                                </h1>
                                <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.875rem', color: '#94a3b8', marginTop: '4px' }}>
                                    Dataset: <span style={{ fontWeight: 600, color: '#1e293b' }}>{viewingReview.dataset_name}</span>
                                </p>
                            </div>

                            {/* Details Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
                                {/* Dataset Info */}
                                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
                                    <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '16px' }}>Dataset Information</h2>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        <div>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Review ID</p>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 500, color: '#1e293b' }}>{viewingReview.id}</p>
                                        </div>
                                        <div>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Dataset Name</p>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 500, color: '#1e293b' }}>{viewingReview.dataset_name}</p>
                                        </div>
                                        <div>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Policy Type</p>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 500, color: '#1e293b' }}>Encryption Policy, Retention Policy</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Compliance Status */}
                                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
                                    <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '16px' }}>Compliance Status</h2>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        <div>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Policy Status</p>
                                            <div>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', background: viewingReview.policy_status === 'ACTIVE' ? '#f0fdf4' : viewingReview.policy_status === 'VIOLATED' ? '#fef2f2' : '#fef3c7', color: viewingReview.policy_status === 'ACTIVE' ? '#16a34a' : viewingReview.policy_status === 'VIOLATED' ? '#dc2626' : '#ca8a04', border: `1px solid ${viewingReview.policy_status === 'ACTIVE' ? '#dcfce7' : viewingReview.policy_status === 'VIOLATED' ? '#fee2e2' : '#fde68a'}` }}>
                                                    {viewingReview.policy_status || 'UNDER_REVIEW'}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>Compliance Decision</p>
                                            <div>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', background: viewingReview.compliance_status === 'COMPLIANT' ? '#f0fdf4' : viewingReview.compliance_status === 'NON_COMPLIANT' ? '#fef2f2' : '#f8fafc', color: viewingReview.compliance_status === 'COMPLIANT' ? '#16a34a' : viewingReview.compliance_status === 'NON_COMPLIANT' ? '#dc2626' : '#94a3b8', border: `1px solid ${viewingReview.compliance_status === 'COMPLIANT' ? '#dcfce7' : viewingReview.compliance_status === 'NON_COMPLIANT' ? '#fee2e2' : '#e2e8f0'}` }}>
                                                    {viewingReview.compliance_status || 'PENDING'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Review Comment */}
                            <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
                                <h2 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '16px' }}>Review Comments</h2>
                                <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px', minHeight: '120px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.95rem', color: '#475569', lineHeight: '1.6' }}>
                                        {viewingReview.review_comment || 'No comments provided'}
                                    </p>
                                </div>
                            </div>

                            {/* Timeline Info */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginTop: '32px' }}>
                                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>Created At</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 500, color: '#1e293b' }}>
                                        {viewingReview.created_at ? new Date(viewingReview.created_at).toLocaleString() : 'N/A'}
                                    </p>
                                </div>
                                <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>Last Reviewed</p>
                                    <p style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: '1rem', fontWeight: 500, color: '#1e293b' }}>
                                        {viewingReview.last_reviewed_at ? new Date(viewingReview.last_reviewed_at).toLocaleString() : '-'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        );
    }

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
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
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
                                <div style={{ textAlign: 'center', padding: '48px 0' }}>
                                    <FiShield size={40} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
                                    <p style={{ color: '#94a3b8', fontFamily: 'Inter, system-ui, sans-serif' }}>No compliance reviews yet</p>
                                </div>
                            ) : (
                                <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Inter, system-ui, sans-serif', minWidth: '1200px' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '8%' }}>Review ID</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '12%' }}>Dataset Name</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '15%' }}>Policy Type</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '12%' }}>Policy Status</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '12%' }}>Compliance</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '18%' }}>Comments</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '13%' }}>Created At</th>
                                            <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '13%' }}>Last Reviewed</th>
                                            <th style={{ textAlign: 'center', padding: '12px 16px', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', width: '10%' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reviews.map((review) => (
                                            <tr key={review.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                <td style={{ padding: '14px 16px', fontSize: '0.875rem', fontWeight: 500, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{review.id}</td>
                                                <td style={{ padding: '14px 16px', fontSize: '0.875rem', fontWeight: 500, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{review.dataset_name}</td>
                                                <td style={{ padding: '14px 16px', fontSize: '0.875rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Encryption Policy, Retention Policy</td>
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
        </div>
    );
};

export default ComplianceDashboard;
