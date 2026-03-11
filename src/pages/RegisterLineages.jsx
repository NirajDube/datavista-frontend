import { useState, useEffect, useMemo } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SidebarToggle from '../components/SidebarToggle';
import { getDataset } from '../api/Lineage';
import toast, { Toaster } from 'react-hot-toast';
import apiClient from '../api/Client';

function RegisterLineages() {
    const [datasetId, setDatasetId] = useState('');
    const [datasetName, setDatasetName] = useState([]);
    const [orgUnits, setOrgUnits] = useState([]);
    const [upstreamSource, setUpstreamSource] = useState('');
    const [downstreamTarget, setDownstreamTarget] = useState('');
    const [transformationLogic, setTransformationLogic] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        getDataset().then((data) => setDatasetName(data));
        apiClient.get("datasets/organization_units")
            .then((response) => response.data)
            .then((data) => {
                const filteredData = data.filter(unit => unit.unit_type === 'DEPARTMENT');
                setOrgUnits(filteredData);
            });
    }, []);

    const upstreamOptions = useMemo(() => 
        orgUnits.filter(unit => String(unit.id) !== String(downstreamTarget)), 
    [orgUnits, downstreamTarget]);

    const downstreamOptions = useMemo(() => 
        orgUnits.filter(unit => String(unit.id) !== String(upstreamSource)), 
    [orgUnits, upstreamSource]);

    const handleSubmit = async () => {
        // Validation check with toast
        if (!datasetId || !upstreamSource || !downstreamTarget || !transformationLogic) {
            toast.error('Please fill in all mapping fields');
            return;
        }

        setIsSubmitting(true);
        // 2. Create a "promise toast" for better UX
        const loadingToast = toast.loading('Registering lineage...');

        try {
            await apiClient.post(`datasets/${datasetId}/lineages`, {
                upstream_dataset_id: parseInt(upstreamSource),
                downstream_dataset_id: parseInt(downstreamTarget),
                dataset_id: parseInt(datasetId),
                transformation_logic: transformationLogic,
                created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
                owner_unit_id: parseInt(upstreamSource)
            });
            
            // Success! Update the existing loading toast
            toast.success('Lineage registered successfully!', { id: loadingToast });
            
            // Optional: Reset form
            setTransformationLogic('');
        } catch (error) {
            console.error('Lineage Registration Error:', error);
            toast.error('Failed to register lineage. Please check connection.', { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen w-screen bg-[#f8fafc]">
            <Toaster position="top-right" reverseOrder={false} />

            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="flex flex-col flex-1 h-screen overflow-hidden">
                <header className="header-with-toggle">
                    <SidebarToggle isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
                    <Header />
                </header>

                <div className="p-8 overflow-y-auto">
                    <div className="max-w-5xl">
                        <header className="mb-8">
                            <h1 className="text-2xl font-bold text-[#1e293b]">Register Lineages</h1>
                            <p className="text-slate-500 text-sm">Map data flow and document transformation logic.</p>
                        </header>

                        {/* Mapping Section */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Data Mapping</h2>
                            <div className="flex flex-col md:flex-row items-end gap-4">
                                
                                <div className="flex-1 w-full">
                                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Source <span className="text-red-500 ml-1">*</span></label>
                                    <select
                                        value={upstreamSource}
                                        onChange={(e) => setUpstreamSource(e.target.value)}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        <option value="">Select Upstream</option>
                                        {upstreamOptions.map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                                    </select>
                                </div>

                                <div className="pb-3 text-slate-300 hidden md:block">➔</div>

                                <div className="flex-1 w-full bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                                    <label className="block text-xs font-bold text-blue-600 mb-2 uppercase">Dataset <span className="text-red-500 ml-1">*</span></label>
                                    <select
                                        value={datasetId}
                                        onChange={(e) => setDatasetId(e.target.value)}
                                        className="w-full p-3 bg-white border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        <option value="">Select Dataset</option>
                                        {datasetName.map(ds => <option key={ds.id} value={ds.id}>{ds.name}</option>)}
                                    </select>
                                </div>

                                <div className="pb-3 text-slate-300 hidden md:block">➔</div>

                                <div className="flex-1 w-full">
                                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Target <span className="text-red-500 ml-1">*</span></label>
                                    <select
                                        value={downstreamTarget}
                                        onChange={(e) => setDownstreamTarget(e.target.value)}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        <option value="">Select Downstream</option>
                                        {downstreamOptions.map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Transformation Logic Section */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Transformation Logic <span className="text-red-500 ml-1">*</span></h2>
                            <textarea
                                value={transformationLogic}
                                onChange={(e) => setTransformationLogic(e.target.value)}
                                placeholder="Describe the transformation logic applied to the data as it flows from source to target..."
                                className="w-full h-48 p-4 font-mono text-sm bg-[#1e293b] text-emerald-400 rounded-lg border border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            />
                        </div>

                        <button 
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className={`mt-8 px-12 py-4 rounded-xl font-bold text-white shadow-lg transition-all 
                                ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-[#00a65a] hover:bg-[#008d4c] hover:scale-[1.02] active:scale-[0.98]'}`}
                        >
                            {isSubmitting ? 'Registering...' : 'Register Lineage'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default RegisterLineages;