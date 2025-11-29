import React, { useState, useRef } from 'react';
import { UploadCloud, FileType, CheckCircle, Database, FolderInput, AlertCircle } from 'lucide-react';
import { processReport } from '../services/nlpService';
import { generateMockDataset } from '../services/mockDataService';
import { StructuredReport } from '../types';

interface IngestViewProps {
  onReportsAdded: (reports: StructuredReport[]) => void;
}

const IngestView: React.FC<IngestViewProps> = ({ onReportsAdded }) => {
  const [textInput, setTextInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [processedCount, setProcessedCount] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  
  const folderInputRef = useRef<HTMLInputElement>(null);

  // Manual Text Entry
  const handleManualProcess = () => {
    if (!textInput.trim()) return;
    setIsProcessing(true);
    
    setTimeout(() => {
      const report = processReport(`Manual_Entry_${new Date().getTime()}.txt`, textInput, { sourceType: 'manual' });
      onReportsAdded([report]);
      setIsProcessing(false);
      setStatus('success');
      setTextInput('');
      
      setTimeout(() => setStatus('idle'), 3000);
    }, 800);
  };

  // 1000 Mock Data Gen
  const loadSampleData = () => {
    setIsProcessing(true);
    setProcessedCount(0);
    setTotalFiles(1000);
    
    setTimeout(() => {
      const rawData = generateMockDataset(1000); 
      const structuredData: StructuredReport[] = [];
      
      const batchSize = 100;
      let index = 0;

      const processBatch = () => {
        const end = Math.min(index + batchSize, rawData.length);
        for (let i = index; i < end; i++) {
          structuredData.push(processReport(rawData[i].filename, rawData[i].text, { sourceType: 'mock' }));
        }
        setProcessedCount(end);
        index = end;

        if (index < rawData.length) {
          requestAnimationFrame(processBatch);
        } else {
          onReportsAdded(structuredData);
          setIsProcessing(false);
          setStatus('success');
          setTimeout(() => setStatus('idle'), 3000);
        }
      };
      
      processBatch();
    }, 500);
  };

  // Local Folder Import
  const handleFolderSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    setIsProcessing(true);
    const fileList = Array.from(e.target.files);
    setTotalFiles(fileList.length);
    setProcessedCount(0);
    
    const newReports: StructuredReport[] = [];
    
    // Check for mammoth
    if (!window.mammoth) {
      alert("Error: Docx parser library (Mammoth) not loaded.");
      setIsProcessing(false);
      return;
    }

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const pathParts = file.webkitRelativePath.split('/');
      
      // Basic Filter: Skip system files, focus on docx/txt
      if (file.name.startsWith('.')) continue;

      try {
        let textContent = '';

        if (file.name.endsWith('.docx')) {
          const arrayBuffer = await file.arrayBuffer();
          const result = await window.mammoth.extractRawText({ arrayBuffer });
          textContent = result.value;
        } else if (file.name.endsWith('.txt')) {
          textContent = await file.text();
        } else {
          // Skip unsupported files
          continue;
        }

        if (!textContent.trim()) continue;

        // --- PATH METADATA EXTRACTION ---
        // Assumption: Root / Diagnosis / Date / File
        // e.g. Data / Glioblastoma / 2023-01-01 / Report.docx
        
        let folderDate: string | undefined = undefined;
        let folderDiagnosis: string | undefined = undefined;

        // Heuristic: Check if the parent folder looks like a date
        if (pathParts.length >= 2) {
          const parentFolder = pathParts[pathParts.length - 2];
          // Simple ISO date check YYYY-MM-DD
          if (/\d{4}-\d{2}-\d{2}/.test(parentFolder)) {
            folderDate = parentFolder;
            
            // If date found, look at the grandparent for Diagnosis
            if (pathParts.length >= 3) {
              folderDiagnosis = pathParts[pathParts.length - 3];
            }
          } else {
            // If parent isn't a date, maybe it is the diagnosis directly?
            // Structure: Root / Diagnosis / File
            folderDiagnosis = parentFolder;
          }
        }

        const report = processReport(file.name, textContent, { 
          date: folderDate, 
          folderDiagnosis: folderDiagnosis,
          sourceType: 'folder'
        });
        
        newReports.push(report);

      } catch (err) {
        console.error(`Failed to parse file ${file.name}`, err);
      }
      
      // Update UI every 5 files to not cause too many re-renders
      if (i % 5 === 0) {
         setProcessedCount(i + 1);
         // Allow UI thread to breathe
         await new Promise(resolve => setTimeout(resolve, 0)); 
      }
    }

    setProcessedCount(fileList.length);
    onReportsAdded(newReports);
    setIsProcessing(false);
    setStatus('success');
    
    // Clear input
    if (folderInputRef.current) folderInputRef.current.value = '';
    
    setTimeout(() => setStatus('idle'), 3000);
  };

  const triggerFolderInput = () => {
    folderInputRef.current?.click();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Data Ingestion Pipeline</h2>
        <p className="text-slate-500">
          Parse raw unstructured text into structured SQL-ready format. 
          Supports direct folder mapping for automatic metadata extraction.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
        {/* Local Folder Import Card (NEW) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 ring-1 ring-blue-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FolderInput size={100} className="text-blue-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-blue-700">
            <FolderInput size={24} />
            <h3 className="font-semibold text-lg">Local Folder Link</h3>
          </div>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            Connect a local directory. Automatically reads <strong>.docx</strong> & <strong>.txt</strong> files.
            <br/><br/>
            <em className="text-slate-500">Expected Structure:</em><br/>
            <code className="bg-slate-100 px-1 py-0.5 rounded text-xs">/Diagnosis/Date/Report.docx</code>
          </p>
          
          <input 
            type="file" 
            ref={folderInputRef}
            className="hidden"
            onChange={handleFolderSelect}
            {...({ webkitdirectory: "", directory: "", multiple: true } as any)} 
          />
          
          <button 
            onClick={triggerFolderInput}
            disabled={isProcessing}
            className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isProcessing && processedCount < totalFiles ? (
               <>Reading {processedCount} / {totalFiles}...</>
            ) : (
               <>
                 <FolderInput size={18} />
                 <span>Select Root Folder</span>
               </>
            )}
          </button>
        </div>

        {/* Mock Generator Card */}
        <div className="bg-slate-50 p-6 rounded-xl shadow-sm border border-slate-200 opacity-90 hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-3 mb-4 text-slate-700">
            <Database size={24} />
            <h3 className="font-semibold text-lg">Generate Synthetic Data</h3>
          </div>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            Create a randomized 5-year retrospective dataset. Generates <strong>1,000 unique reports</strong> (CT, MRI, X-Ray) with varying pathologies (Stroke, Tumor, etc) for stress testing.
          </p>
          <button 
            onClick={loadSampleData}
            disabled={isProcessing}
            className="w-full py-3 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isProcessing && totalFiles === 1000 ? (
               <>Generating...</>
            ) : (
               <>
                 <UploadCloud size={18} />
                 <span>Generate 1k Records</span>
               </>
            )}
          </button>
        </div>
      </div>

      {/* Manual Entry Area */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <span className="font-medium text-slate-700 flex items-center gap-2">
            <FileType size={16} /> Quick Test / Manual Entry
          </span>
          {status === 'success' && !isProcessing && (
            <span className="text-green-600 text-sm font-medium flex items-center gap-1">
              <CheckCircle size={14} /> Processed Successfully
            </span>
          )}
        </div>
        <textarea
          className="w-full h-32 p-4 text-sm font-mono text-slate-600 focus:outline-none resize-none"
          placeholder="Paste a raw radiology report text here..."
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
        />
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={handleManualProcess}
            disabled={!textInput || isProcessing}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 text-sm"
          >
            Process Text
          </button>
        </div>
      </div>

      {/* Info Note */}
      <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 text-blue-700 rounded-lg text-sm border border-blue-100">
        <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
        <div>
          <strong>Privacy Note:</strong> All processing happens 100% locally in your browser. 
          When using "Local Folder Link", files are read into memory, parsed, and discarded. 
          No data is uploaded to any cloud server.
        </div>
      </div>
    </div>
  );
};

export default IngestView;