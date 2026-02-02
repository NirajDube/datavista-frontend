// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import Sidebar from '../components/Sidebar';
// import Header from '../components/Header';
// import SidebarToggle from '../components/SidebarToggle';
// import { getDataset } from '../api/Lineage';

// function RegisterLineages() {
//     const [datasetId, setDatasetId] = useState('');
//     const [datasetName, setDatasetName] = useState([]);
//     const [orgUnits, setOrgUnits] = useState([]);
//     const [lineagesData, setLineagesData] = useState([]);
//     const [upstreamSource, setUpstreamSource] = useState('');
//     const [downstreamTarget, setDownstreamTarget] = useState('');
//     const [isSidebarOpen, setIsSidebarOpen] = useState(true);


//     useEffect(() => {
//         const loadDatasets = () =>
//             getDataset().then((data) => {
//                 setDatasetName(data);
//             });
//         loadDatasets();

//         // get data from organization units endpoint
//         // filter data whose unit_type is 'Department'
//         const loadOrgUnits = () => {
//             fetch('http://localhost:3000/api/v1/organization_units')
//                 .then((response) => response.json())
//                 .then((data) => {
//                     const filteredData = data.filter(unit => unit.unit_type === 'DEPARTMENT');
//                     setOrgUnits(filteredData);
//                 });
//         };

//         loadOrgUnits();
//     }, []);

//     const handleDatasetChange = (e) => {
//         const selectedId = e.target.value;
//         console.log("Selected Dataset ID: ", selectedId);
//         setDatasetId(selectedId);
//     };

//     useEffect(() => {
//         const filterSource = orgUnits.filter((unit) => {
//             let val = "";
//             if (upstreamSource) {
//                 val = upstreamSource;
//                 return unit.id != val
//             }
//             else if (downstreamTarget) {
//                 val = downstreamTarget;
//                 return unit.id != val
//             }
//             if (upstreamSource && downstreamTarget) {
//                 return unit.id != upstreamSource && unit.id != downstreamTarget;
//             }
//         });
//         if (filterSource.length) {
//             setOrgUnits(filterSource);
//         }
//     }, [upstreamSource, downstreamTarget, orgUnits]);

//     console.log("upstreamSource ", upstreamSource);
//     console.log("downstreamTarget ", downstreamTarget);

//     return (
//         <div className="flex h-screen bg-gray-100">
//             <Sidebar isOpen={isSidebarOpen} />
//             <div className="flex flex-col flex-1">
//                 <Header />
//                 <SidebarToggle isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
//                 <main className="flex-1 p-6 overflow-auto">
//                     <h1 className="text-2xl font-bold text-[#1e293b]">Register Lineages</h1>
//                     <div className="mt-6 max-w-sm mb-4">

//                         <select
//                             value={datasetId}
//                             onChange={handleDatasetChange}
//                             className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
//                         >
//                             <option value="">-- Select Dataset --</option>
//                             {datasetName.map(ds => (
//                                 <option key={ds.id} value={ds.id}>{ds.name}</option>
//                             ))}
//                         </select>
//                     </div>
//                     {/* Upstream Source */}
//                     <div className="mt-4 max-w-sm mb-4">
//                         <select
//                             value={upstreamSource}
//                             onChange={(e) => setUpstreamSource(e.target.value)}
//                             className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
//                         >
//                             <option value="">-- Select upstream Target --</option>
//                             {orgUnits
//                                 .map(unit => (
//                                     <option key={unit.id} value={unit.id}>{unit.name}</option>
//                                 ))}
//                         </select>
//                     </div>
//                     {/* Downstream Target */}
//                     {/* Remove source which is already selected */}
//                     <div className="mt-4 max-w-sm mb-4">
//                         <select
//                             value={downstreamTarget}
//                             onChange={(e) => setDownstreamTarget(e.target.value)}
//                             className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
//                         >
//                             <option value="">-- Select Downstream Target --</option>
//                             {orgUnits
//                                 .map(unit => (
//                                     <option key={unit.id} value={unit.id}>{unit.name}</option>
//                                 ))}
//                         </select>
//                     </div>
//                 </main>
//             </div>
//         </div>

//     );
// }

// export default RegisterLineages;

import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SidebarToggle from '../components/SidebarToggle';
import { getDataset } from '../api/Lineage';
import axios from 'axios';

function RegisterLineages() {
    const [datasetId, setDatasetId] = useState('');
    const [datasetName, setDatasetName] = useState([]);
    const [orgUnits, setOrgUnits] = useState([]); // Master List
    const [upstreamSource, setUpstreamSource] = useState('');
    const [downstreamTarget, setDownstreamTarget] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Fetch initial data once on mount
    useEffect(() => {
        getDataset().then((data) => setDatasetName(data));

        fetch('http://localhost:3000/api/v1/organization_units')
            .then((res) => res.json())
            .then((data) => {
                const filteredData = data.filter(unit => unit.unit_type === 'DEPARTMENT');
                setOrgUnits(filteredData);
            });
    }, []);

    // DERIVED STATE: Instead of a second useEffect, we calculate options here.
    // This ensures that if you unselect something, it "comes back" to the list.
    const upstreamOptions = useMemo(() => {
        return orgUnits.filter(unit => String(unit.id) !== String(downstreamTarget));
    }, [orgUnits, downstreamTarget]);

    const downstreamOptions = useMemo(() => {
        return orgUnits.filter(unit => String(unit.id) !== String(upstreamSource));
    }, [orgUnits, upstreamSource]);

    const handleDatasetChange = (e) => setDatasetId(e.target.value);

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar isOpen={isSidebarOpen} />
            <div className="flex flex-col flex-1">
                <Header />
                <SidebarToggle isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
                <main className="flex-1 p-6 overflow-auto">
                    <h1 className="text-2xl font-bold text-[#1e293b]">Register Lineages</h1>

                    {/* Dataset Selection */}
                    <div className="mt-6 max-w-sm mb-4">
                        <select
                            value={datasetId}
                            onChange={handleDatasetChange}
                            className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
                        >
                            <option value="">-- Select Dataset --</option>
                            {datasetName.map(ds => (
                                <option key={ds.id} value={ds.id}>{ds.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Upstream Source Selection */}
                    <div className="mt-4 max-w-sm mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Upstream Source</label>
                        <select
                            value={upstreamSource}
                            onChange={(e) => setUpstreamSource(e.target.value)}
                            className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
                        >
                            <option value="">-- Select Upstream --</option>
                            {upstreamOptions.map(unit => (
                                <option key={unit.id} value={unit.id}>{unit.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Downstream Target Selection */}
                    <div className="mt-4 max-w-sm mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Downstream Target</label>
                        <select
                            value={downstreamTarget}
                            onChange={(e) => setDownstreamTarget(e.target.value)}
                            className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
                        >
                            <option value="">-- Select Downstream --</option>
                            {downstreamOptions.map(unit => (
                                <option key={unit.id} value={unit.id}>{unit.name}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="bg-[#00a65a] text-white px-8 py-3 rounded-md font-bold text-sm hover:brightness-105 cursor-pointer" onClick={async () => {
                        try {
                            const res = await axios.post(`http://localhost:3000/api/v1/datasets/${datasetId}/lineages`, 
                                {
                                upstream_dataset_id: parseInt(upstreamSource),
                                downstream_dataset_id: parseInt(downstreamTarget),
                                dataset_id: parseInt(datasetId),
                                created_at: `${new Date().toISOString()}`,
                            });
                            console.log('Lineage registered successfully:', res.data);
                        } catch (error) {
                            console.error(error);
                        }
                    }}>Submit</button>
                </main>
            </div>
        </div>
    );
}

export default RegisterLineages;