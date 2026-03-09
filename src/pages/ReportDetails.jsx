import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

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