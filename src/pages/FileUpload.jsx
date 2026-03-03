import React, { useState, useEffect } from 'react';
import {
    FileImageOutlined,
    FilePdfOutlined,
    FileExcelOutlined,
    FileTextOutlined,
    CloseCircleFilled,
    CloudUploadOutlined
} from '@ant-design/icons';

const FileUpload = ({
    onFileSelect,
    label,
    value = null, // Added to allow parent to reset the file
    acceptedTypes = ['text/csv', 'application/json', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'],
    maxMB = 10
}) => {
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    // Sync with parent state (useful for resets)
    useEffect(() => {
        if (!value) setFile(null);
    }, [value]);

    const validateFile = (selectedFile) => {
        if (!selectedFile) return 'No file selected';

        // Some systems might have empty type for CSVs, so we check extension as fallback
        const fileName = selectedFile.name.toLowerCase();
        const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');
        const isCsv = fileName.endsWith('.csv');
        const isJson = fileName.endsWith('.json');

        if (!acceptedTypes.includes(selectedFile.type) && !isExcel && !isCsv && !isJson) {
            return 'Invalid format. Use CSV, JSON, or Excel.';
        }

        if (selectedFile.size > maxMB * 1024 * 1024) {
            return `File size must be ≤ ${maxMB}MB`;
        }
        return '';
    };

    const handleFileAction = (selectedFile) => {
        if (!selectedFile) return;
        const err = validateFile(selectedFile);
        setError(err);
        if (!err) {
            setFile(selectedFile);
            onFileSelect(selectedFile);
        } else {
            setFile(null);
            onFileSelect(null);
        }
    };

    const handleRemove = (e) => {
        e.stopPropagation();
        setFile(null);
        setError('');
        onFileSelect(null);
    };

    // Icon helper based on extension/type
    const getFileIcon = (file) => {
        const name = file.name.toLowerCase();
        if (name.endsWith('.xlsx') || name.endsWith('.xls')) return <FileExcelOutlined className="text-green-600" />;
        if (name.endsWith('.csv')) return <FileTextOutlined className="text-blue-600" />;
        if (name.endsWith('.json')) return <FileTextOutlined className="text-orange-500" />;
        return <FileImageOutlined />;
    };

    return (
        <div className="space-y-4 border-t border-border pt-6">
            <div className="mb-4">
                <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{label} <span className="text-red-500 ml-1">*</span> </h2>
            </div>

            <div
                className={`relative group border-2 border-dashed rounded-2xl p-6 transition-all duration-200 ease-in-out
                ${isDragging ? 'border-blue-500 bg-blue-50 scale-[1.01]' : 'border-slate-200 bg-slate-50 hover:border-slate-300'}
                ${error ? 'border-red-300 bg-red-50' : ''} ${file ? 'border-blue-200 bg-blue-50/30' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileAction(e.dataTransfer.files?.[0]);
                }}
            >
                <div className="flex flex-col items-center justify-center text-center gap-4">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors duration-200
                        ${isDragging || file ? 'bg-blue-100 text-blue-600' : 'bg-white text-slate-400 shadow-sm group-hover:text-slate-600'}`}>
                        <CloudUploadOutlined className="text-2xl" />
                    </div>

                    <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-700">
                            <span className="text-blue-600 font-bold cursor-pointer hover:underline">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-slate-400">
                            CSV, JSON, or Excel (Max. {maxMB}MB)
                        </p>
                    </div>

                    <label className="absolute inset-0 cursor-pointer">
                        <input
                            type="file"
                            accept=".csv, .json, .xlsx, .xls"
                            onChange={(e) => handleFileAction(e.target.files?.[0])}
                            className="hidden"
                        />
                    </label>
                </div>
            </div>

            {error && (
                <div className="mt-3 flex items-center gap-2 text-red-600 text-xs font-medium">
                    <span className="w-1 h-1 bg-red-600 rounded-full" /> {error}
                </div>
            )}

            {file && (
                <div className="mt-4 p-3 bg-white border border-blue-100 rounded-xl flex items-center justify-between shadow-sm animate-in fade-in zoom-in-95">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="flex-shrink-0 w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-xl">
                            {getFileIcon(file)}
                        </div>
                        <div className="truncate">
                            <p className="text-sm font-semibold text-slate-700 truncate max-w-[200px]">{file.name}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1"
                    >
                        <CloseCircleFilled className="text-lg" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;