import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ComplianceSidebar from '../components/ComplianceSidebar';
import ComplianceHeader from '../components/ComplianceHeader';
import client from '../api/Client';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiCheckCircle, FiAlertCircle, FiSave, FiShield, FiActivity, FiUser, FiMail, FiAtSign, FiPhone } from 'react-icons/fi';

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
        if (expiry < now) return { label: 'Expired', cls: 'bg-red-100 text-red-700 border border-red-200', icon: '⛔' };
        const midnight = new Date(); midnight.setHours(23, 59, 59, 999);
        if (expiry <= midnight) return { label: 'Expiring today', cls: 'bg-amber-100 text-amber-700 border border-amber-200', icon: '⚠' };
        const expiryDateLocal = new Date(expiry);
        expiryDateLocal.setHours(0, 0, 0, 0);
        const todayLocal = new Date(now);
        todayLocal.setHours(0, 0, 0, 0);
        const days = Math.round((expiryDateLocal - todayLocal) / 86400000);
        return { label: `Expiring in ${days} days`, cls: 'bg-amber-100 text-amber-700 border border-amber-200', icon: '⚠' };
    } catch { return null; }
};

const ReviewPolicy = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const reviewId = searchParams.get('id');

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [reviewData, setReviewData] = useState(null);

    const [submitted, setSubmitted] = useState(false);

    const [formData, setFormData] = useState({
        compliance_status: '',
        comment: ''
    });

    // Blue when both filled, Red when any empty
    const isFormValid = formData.compliance_status !== '' && formData.comment.trim() !== '';

    useEffect(() => {
        if (!reviewId) {
            toast.error('No review ID provided');
            navigate('/governance');
            return;
        }
        fetchReview();
    }, [reviewId]);

    const fetchReview = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:8081/api/v1/compliance-reports/${reviewId}`);
            setReviewData(res.data);
            setFormData({
                compliance_status: res.data.compliance_status === 'PENDING' ? '' : (res.data.compliance_status || ''),
                comment: res.data.review_comment || ''
            });
        } catch (err) {
            console.error('Error fetching review:', err);
            toast.error('Failed to load review details');
            navigate('/governance');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitted(true);
        if (!isFormValid) {
            toast.error('Please fill in all required fields');
            return;
        }
        setSubmitting(true);
        try {
            const payload = {
                compliance_status: formData.compliance_status.toUpperCase(),
                comment: formData.comment
            };
            await axios.patch(`http://localhost:8081/api/v1/compliance-reports/${reviewId}`, payload);
            window.dispatchEvent(new CustomEvent('compliance-updated'));
            toast.success('Review submitted successfully');
            navigate('/governance');
        } catch (err) {
            console.error('Error submitting review:', err);
            toast.error('Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-[#f8fafc] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Loading review...</p>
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
                    <div className="max-w-3xl mx-auto">
                        <button
                            onClick={() => navigate('/governance')}
                            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors font-medium"
                        >
                            <FiArrowLeft /> Back to Dashboard
                        </button>

                        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            {/* Header */}
                            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                                <h1 className="text-2xl font-bold text-slate-800 mb-2">Review Policy Compliance</h1>
                                <p className="text-slate-500">
                                    Reviewing dataset: <span className="font-semibold text-blue-700">{reviewData?.dataset_name}</span>
                                </p>
                            </div>

                            <div className="p-8 space-y-8">

                                {/* Section 1: Metadata */}
                                <div>
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] mb-4">Metadata</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Dataset Name</label>
                                            <p className="font-semibold text-slate-700 truncate">{reviewData?.dataset_name}</p>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Created At</label>
                                            <p className="font-semibold text-slate-700">{reviewData?.created_at ? new Date(reviewData.created_at).toLocaleString() : 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: User Data — First */}
                                <div className="space-y-3">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.15em]">User Data</h3>
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
                                        <div className="flex items-center gap-4 px-5 py-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 flex-shrink-0"><FiUser size={15} /></div>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-24 flex-shrink-0">Full Name</span>
                                            <span className="font-semibold text-slate-800 text-sm truncate">
                                                {reviewData?.registered_by
                                                    ? `${reviewData.registered_by.first_name ?? ''} ${reviewData.registered_by.last_name ?? ''}`.trim() || 'N/A'
                                                    : 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 px-5 py-3">
                                            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 flex-shrink-0"><FiMail size={15} /></div>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-24 flex-shrink-0">Email</span>
                                            <span className="font-semibold text-slate-800 text-sm truncate">{reviewData?.registered_by?.email || 'N/A'}</span>
                                        </div>
                                        <div className="flex items-center gap-4 px-5 py-3">
                                            <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 flex-shrink-0"><FiPhone size={15} /></div>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-24 flex-shrink-0">Phone</span>
                                            <span className="font-semibold text-slate-800 text-sm">{reviewData?.registered_by?.phone_number || 'N/A'}</span>
                                        </div>
                                        <div className="flex items-center gap-4 px-5 py-3">
                                            <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-500 flex-shrink-0"><FiAtSign size={15} /></div>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-24 flex-shrink-0">Username</span>
                                            <span className="font-semibold text-slate-800 text-sm">{reviewData?.registered_by?.username || 'N/A'}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 3: Policy Enforcement — After User Data */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] mb-4">Policy Enforcement</h3>
                                    <div className={`p-6 rounded-2xl border-2 transition-all ${reviewData?.retention_period ? 'border-green-100 bg-green-50/40' : 'border-red-100 bg-red-50/40'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <h4 className="font-bold text-slate-800">Retention Policy</h4>
                                            {reviewData?.retention_period
                                                ? <FiCheckCircle className="text-green-500" size={24} />
                                                : <FiAlertCircle className="text-red-500" size={24} />
                                            }
                                        </div>
                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-tighter ${reviewData?.retention_period ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {reviewData?.retention_period ? `Policy Applied (${reviewData.retention_period})` : 'Not Applied'}
                                        </div>

                                        {/* Expiry info — only when retention is set */}
                                        {reviewData?.expiry_date && (
                                            <div className="mt-4 space-y-2">
                                                <div className="flex items-center gap-3 text-sm text-slate-600">
                                                    <span className="font-medium">Expiry Date:</span>
                                                    <span className="font-bold text-slate-800">
                                                        {new Date(reviewData.expiry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </span>
                                                </div>
                                                {(() => {
                                                    const s = getRetentionStatus(reviewData.created_at, reviewData.retention_period);
                                                    if (!s) return null;
                                                    return (
                                                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold ${s.cls}`}>
                                                            {s.icon} {s.label}
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Section 4: Calculated Status only */}
                                <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-between shadow-xl shadow-slate-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                            <FiShield className="text-blue-400" />
                                        </div>
                                        <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Policy Status</p>
                                    </div>
                                    <span className={`px-5 py-2 rounded-xl text-sm font-black uppercase tracking-widest ${reviewData?.policy_status === 'ACTIVE' ? 'bg-green-500 text-white' : reviewData?.policy_status === 'VIOLATED' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                                        {reviewData?.policy_status || 'UNDER_REVIEW'}
                                    </span>
                                </div>

                                {/* Section 5: Compliance Assessment */}
                                <div className="pt-8 border-t border-slate-100 space-y-6">
                                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                        <FiActivity className="text-blue-600" /> Compliance Assessment
                                    </h3>
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                                        {/* Dropdown — native arrow, no red border */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                                                Compliance Status <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                value={formData.compliance_status}
                                                onChange={(e) => setFormData({ ...formData, compliance_status: e.target.value })}
                                                className="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-slate-700 cursor-pointer"
                                            >
                                                <option value="" disabled>Record your decision</option>
                                                <option value="COMPLIANT">Compliant</option>
                                                <option value="NON_COMPLIANT">Non-Compliant</option>
                                            </select>
                                            {submitted && formData.compliance_status === '' && (
                                                <p className="text-xs text-red-500 font-medium">Please select a compliance status</p>
                                            )}
                                        </div>

                                        {/* Comment — mandatory, no red border */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                                                Review Comments <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                value={formData.comment}
                                                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                                                className="w-full p-4 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all min-h-[120px] text-slate-600 font-medium leading-relaxed"
                                                placeholder="Please provide justification for your compliance decision..."
                                            />
                                            {submitted && formData.comment.trim() === '' && (
                                                <p className="text-xs text-red-500 font-medium">Review comment is required</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50/50">
                                <button
                                    type="button"
                                    onClick={() => navigate('/governance')}
                                    className="px-6 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className={`px-8 py-3 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg disabled:opacity-70 disabled:cursor-not-allowed ${isFormValid
                                        ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/20'
                                        : 'bg-red-500 hover:bg-red-600 shadow-red-900/20'
                                        }`}
                                >
                                    {submitting ? <>Processing...</> : <><FiSave /> Submit Decision</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default ReviewPolicy;
