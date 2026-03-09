import { useState, useEffect, useCallback } from 'react';
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    applyEdgeChanges,
    applyNodeChanges,
    Handle,
    Position,
    addEdge,
    MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { getLineage, getDataset } from '../api/Lineage';
import Sidebar from '../components/Sidebar';
import SidebarToggle from '../components/SidebarToggle';
import Header from '../components/Header';

// Custom Node Component
const CustomNode = ({ id, data }) => {
    const isMain = id.includes('main') || data.isMain;

    return (
        <div
            className={`px-4 py-3 shadow-md rounded-lg border-2 min-w-[160px] text-center ${data.isMain ? 'bg-blue-50 border-blue-500' : 'bg-white border-slate-200'}`}
            title={`Dataset: ${data.label}`}
        >
            <Handle type="target" position={Position.Left} className="w-2 h-2 !bg-blue-500" />

            <div className="flex flex-col items-center gap-2">
                <span className="px-2 py-1 rounded text-[11px] font-bold uppercase tracking-widest bg-slate-800 text-white w-full">
                    {data.label || 'Unknown Dept'}
                </span>

                <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-tighter">
                        {isMain ? 'DATASET' : 'DEPARTMENT'} 
                    </span>
                </div>
            </div>

            <Handle type="source" position={Position.Right} className="w-2 h-2 !bg-blue-500" />
        </div>
    );
};

const nodeTypes = { custom: CustomNode };

export default function LineagePage() {
    const [datasetId, setDatasetId] = useState('');
    const [datasets, setDatasets] = useState([]);
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Fetch Datasets and filter out non-existent ones
    useEffect(() => {
        const loadDatasets = () => {
            getDataset().then(data => {
                setDatasets(data);

                // If the currently selected dataset was deleted, clear the graph
                if (datasetId && !data.find(ds => ds.id.toString() === datasetId.toString())) {
                    setDatasetId('');
                    setNodes([]);
                    setEdges([]);
                }
            });
        };

        loadDatasets();

        // Re-fetch when window regains focus to catch deletions from other tabs
        window.addEventListener('focus', loadDatasets);
        return () => window.removeEventListener('focus', loadDatasets);
    }, [datasetId]);

    // Fetch Lineage Data
    useEffect(() => {
        if (!datasetId) return;

        getLineage(datasetId).then(data => {
            if (!data || !data.nodes) return;

            const fetchedNodes = data.nodes.map((node) => ({
                id: `node-${node.id}`,
                type: 'custom',
                data: {
                    label: node.data.label,
                    type: node.data.type,
                    isMain: node.id.toString() === datasetId.toString()
                },
                position: node.position,
            }));

            const fetchedEdges = data.edges.map((edge, index) => ({
                id: `edge-${index}`,
                source: `node-${edge.source}`,
                target: `node-${edge.target}`,
                markerEnd: {
                    type: MarkerType.Arrow,
                },
                animated: true,
                style: { stroke: '#3b82f6' },
            }));

            setNodes(fetchedNodes);
            setEdges(fetchedEdges);
        }).catch(() => {
            // Handle cases where getLineage fails because dataset was deleted
            setNodes([]);
            setEdges([]);
        });
    }, [datasetId]);

    // Handlers
    const onNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
    const onEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
    const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), []);

    const handleDatasetChange = (e) => {
        const selectedId = e.target.value;
        setDatasetId(selectedId);
        if (!selectedId) {
            setNodes([]);
            setEdges([]);
        }
    }

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
    const closeSidebar = () => setSidebarOpen(false);


    /*
        When datasetId is selected but no lineage is found 
    */
    return (
        <div className="flex min-h-screen w-screen bg-[#f8fafc]">
            <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

            <main className="flex flex-col flex-1 h-screen overflow-hidden">
                <header className="header-with-toggle">
                    <SidebarToggle isOpen={sidebarOpen} onToggle={toggleSidebar} />
                    <Header />
                </header>

                <div className="p-8 pb-0">
                    <h1 className="text-2xl font-bold text-[#1e293b]">Data Lineage Explorer</h1>
                    <div className="mt-6 max-w-sm mb-4">
                        <select
                            value={datasetId}
                            onChange={handleDatasetChange}
                            className="w-full p-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-slate-700 cursor-pointer"
                        >
                            <option value="">-- Select Dataset --</option>
                            {datasets.map(ds => (
                                <option key={ds.id} value={ds.id}>{ds.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="flex-1 bg-white border-t border-slate-200 relative w-full h-full">
                    {datasetId && nodes.length > 0 ? (
                        <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            onNodesChange={onNodesChange}
                            onEdgesChange={onEdgesChange}
                            onConnect={onConnect}
                            nodeTypes={nodeTypes}
                            fitView
                        >
                            <Background bgColor="#f8fafc" gap={16} size={1} />
                            <Controls />
                            <MiniMap nodeColor={n => n.data.isMain ? '#3b82f6' : '#e2e8f0'} />
                        </ReactFlow>
                    ) : datasetId ? (
                        <div className="flex items-center justify-center h-full text-slate-500">
                            <p>Loading lineage data...</p>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-400 italic">
                            <p>Please select a dataset to view lineage</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}