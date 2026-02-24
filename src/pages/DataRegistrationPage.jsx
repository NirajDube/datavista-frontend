import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SidebarToggle from '../components/SidebarToggle';
import { useAuth } from '../context/AuthContext';
import { FiDatabase, FiPlus, FiTrash2, FiInfo, FiX, FiShield, FiCode } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';
import apiClient from '../api/Client';

const Required = () => <span className="text-destructive ml-1 text-red-500">*</span>;

const DataRegistrationPage = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // --- Form State ---
  const [formData, setFormData] = useState({
    name: '',
    owner_unit_id: '',
    department: '',
    source_type: '',
    classification: 'INTERNAL',
    domain: '',
    description: '',
    owner_contact: '',
    governance_rule: 'GDPR',
    retention_months: '',
    retention_days: '',
    is_masked: false
  });

  const [rules, setRules] = useState([]);

  const [schema, setSchema] = useState([]);
  const [currentSchema, setCurrentSchema] = useState({ column: '', type: 'STRING' });

  const [currentRule, setCurrentRule] = useState({ field: '', type: 'UNIQUE_CONSTRAINT', key: '', value: '' });
  // File upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // --- Handlers ---
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddRule = () => {
    if (currentRule.field.trim()) {
      setRules([...rules, { ...currentRule }]);
      setCurrentRule({ field: '', type: 'UNIQUE_CONSTRAINT', key: '', value: '' });
    }
  };

  const removeRule = (index) => setRules(rules.filter((_, i) => i !== index));

  // --- Helper for JSON Preview ---
  const getMappedRules = () => {
    const mappedRules = {};
    rules.forEach(r => {
      if (!mappedRules[r.field]) mappedRules[r.field] = [];
      mappedRules[r.field].push({
        rule: r.type,
        args: r.key ? { [r.key]: r.value } : {}
      });
    });
    return mappedRules;
  };

  // Handler for adding/removing schema columns
  const handleAddSchema = () => {
    if (currentSchema.column.trim()) {
      setSchema([...schema, { ...currentSchema }]);
      setCurrentSchema({ column: '', type: 'STRING' });
    }
  };

  const removeSchema = (index) => setSchema(schema.filter((_, i) => i !== index));

  const getMappedSchema = () => {
    return schema.reduce((acc, curr) => {
      acc[curr.column] = curr.type;
      return acc;
    }, {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isBasicInfoMissing =
      !formData.name.trim() ||
      !formData.owner_unit_id ||
      !formData.department ||
      !formData.source_type ||
      !formData.domain.trim();

    const isRetentionMissing = !formData.retention_months || !formData.retention_days;

    if (isBasicInfoMissing || isRetentionMissing) {
      toast.error('Validation Error: Please fill all fields marked with *', {
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#ef4444',
          border: '1px solid #ef4444',
          fontWeight: '700'
        }
      });
      return;
    }

    const loadingToast = toast.loading('Registering dataset...', {
      style: {
        borderRadius: '10px',
        background: '#fff',
        color: '#333',
        border: '1px solid #e2e8f0',
        fontWeight: '600'
      },
    });

    const payload = {
      name: formData.name,
      fqn: `ferrari.${formData.domain.toLowerCase() || 'general'}.${formData.name.replace(/[^a-zA-Z0-9]/g, '')}`,
      source_type: formData.source_type,
      owner_unit_id: parseInt(formData.owner_unit_id),
      operator_id: user?.id || 1,
      classification: formData.classification,
      description: formData.description,
      metadata: {
        description: formData.description,
        schema: getMappedSchema(),
        tags: {
          domain: formData.domain
        },
        validation_rules: getMappedRules(),
        governance: {
          retention_period: `${formData.retention_months}m ${formData.retention_days}d`,
          is_masked: formData.is_masked
        },
        version_id: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    };

    try {
      await apiClient.post("datasets", payload);
      console.log('Dataset registration successful:', payload);
      toast.success('Dataset Registered Successfully!', {
        id: loadingToast,
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#10b981',
          border: '1px solid #10b981',
          fontWeight: '700'
        }
      });

      setFormData({
        name: '', owner_unit_id: '', department: '', source_type: '',
        classification: 'INTERNAL', domain: '', description: '', owner_contact: '',
        governance_rule: 'GDPR', retention_months: '', retention_days: '', is_masked: false
      });
      setRules([]); setSchema([]);
    } catch (error) {
      console.log('Dataset registration successful:', payload);
      console.error('Registration Error:', error);
      toast.error('Registration failed. Server error.', {
        id: loadingToast,
        style: {
          borderRadius: '10px',
          background: '#fff',
          color: '#ef4444',
          border: '1px solid #ef4444',
          fontWeight: '700'
        }
      });
    }
  };

  // --- File upload handlers ---
  const allowedExt = ['.csv', '.json', '.xlsx'];

  const handleFileSelect = (e) => {
    setFileError('');
    const file = e.target.files && e.target.files[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const name = file.name.toLowerCase();
    const isValid = allowedExt.some(ext => name.endsWith(ext));
    if (!isValid) {
      setSelectedFile(null);
      setFileError('Invalid file type. Only .csv, .json, .xlsx allowed.');
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadFile = async () => {
    if (!selectedFile) {
      setFileError('No file selected');
      return;
    }

    // Note: Browsers cannot directly write to arbitrary local paths on the user's machine.
    // This upload will POST the file to the backend. The backend must save it to the
    // desired path: C:\\Users\\2464507\\OneDrive - Cognizant\\Documents\\filesPending
    // Implement server-side saving to persist the file to that folder.

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      setUploading(true);
      setUploadProgress(0);
      const resp = await apiClient.post('/uploads/pending', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent);
          }
        }
      });

      toast.success('File uploaded successfully. Server will persist file.');
      setSelectedFile(null);
      // reset file input visually by clearing value (find input by id)
      const input = document.getElementById('dataset-file-input');
      if (input) input.value = '';
    } catch (err) {
      console.error('Upload error', err);
      toast.error('File upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="flex min-h-screen bg-background font-inter">
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="header-with-toggle">
          <SidebarToggle isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
          <Header />
        </div>

        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <h1 className="text-2xl font-bold text-[#1e293b]">Register Dataset</h1>
            </div>

            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
              <form className="p-8 space-y-8" onSubmit={handleSubmit}>

                {/* 1. Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Owner <Required /></label>
                    <select name="owner_unit_id"
                            value={formData.owner_unit_id}
                            onChange={handleInputChange}
                            className="search-input !pl-4 cursor-pointer">
                      <option value="">-- Select Owner --</option>
                      <option value="1">Ferrari</option>
                    </select>
                  </div>
                  <div className="space-y-2">

                    {/* Call api for displaying department options from backend */}
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Department <Required /></label>
                    <select name="department" value={formData.department} onChange={handleInputChange} className="search-input !pl-4 cursor-pointer">
                      <option value="">-- Select Department --</option>
                      <option value="Sourcing">Data Sourcing</option>
                      <option value="CRM">CRM Team</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Data Source <Required /></label>
                    <select name="source_type" value={formData.source_type} onChange={handleInputChange} className="search-input !pl-4 cursor-pointer">
                      <option value="">-- Select Type --</option>
                      <option value="CSV">CSV</option>
                      <option value="JSON">JSON</option>
                      <option value="XLS">XLS</option>
                    </select>
                  </div>
                </div>

                {/* 2. Classification & Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Classification <Required /></label>
                    <select name="classification" value={formData.classification} onChange={handleInputChange} className="search-input !pl-4 cursor-pointer">
                      <option value="PUBLIC">Public</option>
                      <option value="INTERNAL">Internal</option>
                      <option value="CONFIDENTIAL">Confidential</option>
                      <option value="SENSITIVE">Sensitive</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Dataset Name <Required /></label>
                    <input name="name" type="text" value={formData.name} onChange={handleInputChange} placeholder="e.g., external_leads_feed" className="search-input !pl-4" />
                  </div>
                </div>

                {/* 3. Domain & Description */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Domain <Required /></label>
                    <input name="domain" type="text" value={formData.domain} onChange={handleInputChange} placeholder="e.g., Sales" className="search-input !pl-4" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Short Description</label>
                    <input name="description" type="text" value={formData.description} onChange={handleInputChange} placeholder="Brief description" className="search-input !pl-4" />
                  </div>
                </div>

                {/* 4. Owner Contact */}
                <div className="max-w-md space-y-2">
                  <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Owner Contact</label>
                  <input name="owner_contact" type="text" value={formData.owner_contact} onChange={handleInputChange} placeholder="owner email or slack" className="search-input !pl-4" />
                </div>

                {/* File Upload Area */}
                <div className="space-y-2 border-t border-border pt-6">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Upload Source File (optional)</h3>
                  <p className="text-xs text-slate-400">Allowed types: .csv, .json, .xlsx</p>
                  <div className="flex items-center gap-4">
                    <input id="dataset-file-input" type="file" accept=".csv,.json,.xlsx" onChange={handleFileSelect} className="" />
                    <button type="button" onClick={handleUploadFile} disabled={uploading || !selectedFile} className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50">
                      {uploading ? `Uploading (${uploadProgress}%)` : 'Upload File'}
                    </button>
                    {selectedFile && (
                      <div className="text-sm text-slate-600">{selectedFile.name}</div>
                    )}
                  </div>
                  {fileError && <div className="text-sm text-red-500">{fileError}</div>}
                </div>

                {/* Schema Capture Section */}
                <div className="space-y-4 border-t border-border pt-6">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Schema Definition <Required /></h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Left: Inputs */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          className="search-input !pl-4"
                          placeholder="Column Name (e.g. user_id)"
                          value={currentSchema.column}
                          onChange={(e) => setCurrentSchema({ ...currentSchema, column: e.target.value })}
                        />
                        <select
                          className="search-input !pl-4 cursor-pointer"
                          value={currentSchema.type}
                          onChange={(e) => setCurrentSchema({ ...currentSchema, type: e.target.value })}
                        >
                          <option value="STRING">STRING</option>
                          <option value="INTEGER">INTEGER</option>
                          <option value="BOOLEAN">BOOLEAN</option>
                          <option value="FLOAT">FLOAT</option>
                          <option value="TIMESTAMP">TIMESTAMP</option>
                          <option value="JSON">JSON</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddSchema}
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-md text-sm font-bold shadow-sm cursor-pointer hover:bg-blue-700"
                      >
                        <FiPlus size={18} /> Add Column
                      </button>

                      {schema.length > 0 && (
                        <div className="border border-border rounded-lg overflow-hidden mt-2">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-semibold">
                              <tr>
                                <th className="px-4 py-3">Column</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {schema.map((item, index) => (
                                <tr key={index} className="hover:bg-muted/20">
                                  <td className="px-4 py-2.5 font-medium">{item.column}</td>
                                  <td className="px-4 py-2.5">
                                    <span className="text-[10px] bg-blue-100 text-blue-700 rounded px-2 py-1 font-bold">
                                      {item.type}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <button
                                      type="button"
                                      onClick={() => removeSchema(index)}
                                      className="text-red-500 p-1.5 hover:bg-red-50 rounded-full transition-colors"
                                    >
                                      <FiTrash2 size={16} />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Right: JSON Preview */}
                    <div className="space-y-2">
                      <div className="bg-[#1e293b] rounded-xl p-4 h-full min-h-[150px] shadow-inner border border-slate-800">
                        <pre className="text-emerald-400 text-[11px] leading-relaxed font-mono">
                          {JSON.stringify(getMappedSchema(), null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 6. Validation Rules Section */}
                <div className="space-y-4 border-t border-border pt-6">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Validation Rules <Required /></h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left side: Input Form */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input className="search-input !pl-4" placeholder="Field name" value={currentRule.field} onChange={(e) => setCurrentRule({ ...currentRule, field: e.target.value })} />
                        <select className="search-input !pl-4 cursor-pointer" value={currentRule.type} onChange={(e) => setCurrentRule({ ...currentRule, type: e.target.value })}>
                          <option value="UNIQUE">UNIQUE</option>
                          <option value="NOT_NULL">NOT_NULL</option>
                          <option value="REGEX">REGEX</option>
                        </select>
                      </div>
                      <button type="button" onClick={handleAddRule} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-md text-sm font-bold shadow-sm cursor-pointer hover:bg-blue-700">
                        <FiPlus size={18} /> Add Rule
                      </button>

                      {rules.length > 0 && (
                        <div className="border border-border rounded-lg overflow-hidden mt-2">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-semibold">
                              <tr>
                                <th className="px-4 py-3">Field Name</th>
                                <th className="px-4 py-3">Rule Type</th>
                                <th className="px-4 py-3 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {rules.map((rule, index) => (
                                <tr key={index} className="hover:bg-muted/20">
                                  <td className="px-4 py-2.5 font-medium">{rule.field}</td>
                                  <td className="px-4 py-2.5 text-xs bg-slate-100 rounded inline-block m-2 px-2 font-bold">{rule.type}</td>
                                  <td className="px-4 py-2.5 text-right">
                                    <button type="button" onClick={() => removeRule(index)} className="text-red-500 p-1.5 hover:bg-red-50 rounded-full transition-colors"><FiTrash2 size={16} /></button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Right side: JSON Preview Requirement */}
                    <div className="space-y-2">
                      <div className="bg-[#1e293b] rounded-xl p-4 h-full min-h-[150px] shadow-inner border border-slate-700">
                        <pre className="text-emerald-400 text-[11px] leading-relaxed font-mono">
                          {JSON.stringify(getMappedRules(), null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 7. Governance Policies */}
                <div className="space-y-6 border-t border-border pt-6">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Governance Policies</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">Retention Period <Required /></label>
                      <div className="flex gap-2">
                        <input name="retention_months" type="number" value={formData.retention_months} onChange={handleInputChange} placeholder="Months" className="search-input !pl-4" />
                        <input name="retention_days" type="number" value={formData.retention_days} onChange={handleInputChange} placeholder="Days" className="search-input !pl-4" />
                      </div>
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input name="is_masked" type="checkbox" checked={formData.is_masked} onChange={handleInputChange} className="w-5 h-5 cursor-pointer" />
                        <span className="text-sm font-semibold text-slate-700">User Data is Masked</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-6 border-t border-border">
                  <div className="flex gap-4 w-full sm:w-auto">
                    <button type="submit" className="bg-[#00a65a] text-white px-8 py-3 rounded-md font-bold text-sm hover:brightness-105 cursor-pointer">
                      Register Dataset
                    </button>
                    <button type="button" onClick={() => { setRules([]); setSchema([]); }} className="bg-white border border-border text-foreground px-8 py-3 rounded-md font-bold text-sm hover:bg-muted cursor-pointer">
                      Reset
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FiInfo className="text-primary" size={18} />
                    <span><strong>Tip:</strong> Ensure all fields with * are filled.</span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DataRegistrationPage;