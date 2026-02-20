import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import client from '../api/Client';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiCheckCircle, FiAlertCircle, FiSave, FiShield, FiActivity } from 'react-icons/fi';

const ReviewPolicy = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const reviewId = searchParams.get('id');

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [reviewData, setReviewData] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        compliance_status: '', // Compliant, Non-Compliant
        comment: ''
    });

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
            const res = await client.get(`/compliance_reviews/${reviewId}`);
            setReviewData(res.data);
            setFormData({
                compliance_status: res.data.compliance_status === 'Pending' ? '' : res.data.compliance_status,
                comment: res.data.comment || ''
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
        setSubmitting(true);

        try {
            const payload = {
                ...reviewData,
                ...formData,
                last_reviewed: new Date().toISOString()
            };

            await client.patch(`/compliance_reviews/${reviewId}`, payload);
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
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col min-w-0">
                <Header hideSearch />

                <main className="flex-1 p-6 lg:p-8">
                    <div className="max-w-3xl mx-auto">
                        <button
                            onClick={() => navigate('/governance')}
                            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors font-medium"
                        >
                            <FiArrowLeft /> Back to Dashboard
                        </button>

                        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                                <h1 className="text-2xl font-bold text-slate-800 mb-2">Review Policy Compliance</h1>
                                <p className="text-slate-500">
                                    Reviewing dataset: <span className="font-semibold text-blue-700">{reviewData?.dataset_name}</span>
                                </p>
                            </div>

                            <div className="p-8 space-y-8">
                                {/* Policy Snapshot (Read-Only) */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Policy Type</label>
                                        <p className="font-semibold text-slate-700">{reviewData?.policy_type}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Created At</label>
                                        <p className="font-semibold text-slate-700">{reviewData?.created_at ? new Date(reviewData.created_at).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Review Form */}
                                <div className="space-y-6">
                                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                        <FiShield className="text-blue-600" /> Compliance Assessment
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Encryption Status (Read-Only) */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-700">Encryption Status</label>
                                        <div className={`p-3 rounded-lg border border-slate-200 font-medium ${reviewData?.encryption_policy_status === 'ACTIVE' ? 'bg-green-50 text-green-700' :
                                            reviewData?.encryption_policy_status === 'VIOLATED' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'
                                            }`}>
                                            {reviewData?.encryption_policy_status || 'N/A'}
                                        </div>
                                    </div>

                                    {/* Retention Status (Read-Only) */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-700">Retention Status</label>
                                        <div className={`p-3 rounded-lg border border-slate-200 font-medium ${reviewData?.retention_policy_status === 'ACTIVE' ? 'bg-green-50 text-green-700' :
                                            reviewData?.retention_policy_status === 'VIOLATED' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'
                                            }`}>
                                            {reviewData?.retention_policy_status || 'N/A'}
                                        </div>
                                    </div>
                                </div>

                                {/* Overall Compliance */}
                                <div className="space-y-3 pt-4 border-t border-slate-100">
                                    <label className="text-sm font-semibold text-slate-700 block">Overall Compliance Decision</label>
                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, compliance_status: 'Compliant' })}
                                            className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2 font-bold ${formData.compliance_status === 'Compliant'
                                                ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                                                : 'border-slate-200 hover:border-slate-300 text-slate-500'
                                                }`}
                                        >
                                            <FiCheckCircle size={20} className={formData.compliance_status === 'Compliant' ? 'opacity-100' : 'opacity-50'} />
                                            Compliant
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, compliance_status: 'Non-Compliant' })}
                                            className={`flex-1 p-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2 font-bold ${formData.compliance_status === 'Non-Compliant'
                                                ? 'border-red-500 bg-red-50 text-red-700 shadow-sm'
                                                : 'border-slate-200 hover:border-slate-300 text-slate-500'
                                                }`}
                                        >
                                            <FiAlertCircle size={20} className={formData.compliance_status === 'Non-Compliant' ? 'opacity-100' : 'opacity-50'} />
                                            Non-Compliant
                                        </button>
                                    </div>
                                </div>

                                {/* Comments */}
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700">Review Comments</label>
                                    <textarea
                                        value={formData.comment}
                                        onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                                        className="w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[120px]"
                                        placeholder="Add details about your decision..."
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50/50">
                                <button
                                    type="button"
                                    onClick={() => navigate('/governance')}
                                    className="px-6 py-3 text-slate-600 font-semibold hover:bg-slate-50 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-900/20 flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (
                                        <>Processing...</>
                                    ) : (
                                        <>
                                            <FiSave /> Submit Decision
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </div >
    );
};

export default ReviewPolicy;
