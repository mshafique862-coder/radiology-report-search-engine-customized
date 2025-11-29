import React from 'react';
import { Table, Download, FileText } from 'lucide-react';
import { StructuredReport, Gender } from '../types';

interface CohortViewProps {
  reports: StructuredReport[];
}

const CohortView: React.FC<CohortViewProps> = ({ reports }) => {
  // Calculation logic for Table 1
  const total = reports.length;
  const males = reports.filter(r => r.patientGender === Gender.MALE).length;
  const females = reports.filter(r => r.patientGender === Gender.FEMALE).length;
  
  const ages = reports.map(r => r.patientAge).filter((a): a is number => a !== null);
  const avgAge = ages.length ? (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1) : '0';
  
  // Calculate Standard Deviation for Age
  const mean = parseFloat(avgAge);
  const variance = ages.length ? ages.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / ages.length : 0;
  const stdDev = Math.sqrt(variance).toFixed(1);

  const hasPathology = reports.filter(r => r.pathologies.length > 0).length;

  // Export to CSV Function
  const handleExport = () => {
    // 1. Create CSV Header
    const headers = ['ReportID', 'Date', 'Modality', 'Age', 'Gender', 'Pathologies', 'Findings_Snippet'];
    
    // 2. Map Data
    const rows = reports.map(r => [
      r.id,
      r.reportDate,
      r.modality,
      r.patientAge,
      r.patientGender,
      `"${r.pathologies.join(', ')}"`, // Escape commas in list
      `"${r.sections.findings?.replace(/"/g, '""').substring(0, 100)}..."` // Escape quotes and truncate
    ]);

    // 3. Join
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // 4. Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `RadMiner_Cohort_Export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Cohort Generator</h2>
          <p className="text-slate-500">Automated "Table 1" generation for manuscripts.</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium shadow-md"
        >
          <Download size={16} /> Export Data (CSV)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Subjects</p>
            <p className="text-xl font-bold text-slate-800">{total}</p>
          </div>
        </div>
        {/* Can add more summary cards here */}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-semibold text-slate-700 flex items-center gap-2">
            <Table size={18} />
            Table 1. Demographic and Clinical Characteristics
          </h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-white text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-6 py-3 font-medium">Characteristic</th>
              <th className="px-6 py-3 font-medium text-right">Value (N={total})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {/* Age */}
            <tr>
              <td className="px-6 py-4 font-medium text-slate-700">Age, mean (SD), years</td>
              <td className="px-6 py-4 text-right text-slate-600">{avgAge} ({stdDev})</td>
            </tr>
            
            {/* Gender Header */}
            <tr className="bg-slate-50/50">
              <td className="px-6 py-2 font-semibold text-slate-800" colSpan={2}>Gender, n (%)</td>
            </tr>
            <tr>
              <td className="px-6 py-3 pl-10 text-slate-600">Male</td>
              <td className="px-6 py-3 text-right text-slate-600">
                {males} ({total ? ((males/total)*100).toFixed(1) : 0}%)
              </td>
            </tr>
            <tr>
              <td className="px-6 py-3 pl-10 text-slate-600">Female</td>
              <td className="px-6 py-3 text-right text-slate-600">
                {females} ({total ? ((females/total)*100).toFixed(1) : 0}%)
              </td>
            </tr>

            {/* Clinical Header */}
            <tr className="bg-slate-50/50">
              <td className="px-6 py-2 font-semibold text-slate-800" colSpan={2}>Clinical Findings, n (%)</td>
            </tr>
            <tr>
              <td className="px-6 py-3 pl-10 text-slate-600">Pathology Detected (Any)</td>
              <td className="px-6 py-3 text-right text-slate-600">
                {hasPathology} ({total ? ((hasPathology/total)*100).toFixed(1) : 0}%)
              </td>
            </tr>
            <tr>
              <td className="px-6 py-3 pl-10 text-slate-600">Normal / No Specific Findings</td>
              <td className="px-6 py-3 text-right text-slate-600">
                {total - hasPathology} ({total ? (((total - hasPathology)/total)*100).toFixed(1) : 0}%)
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg text-blue-800 text-sm">
        <strong>Research Note:</strong> This table is generated dynamically based on the current dataset extracted via the NLP pipeline. Ensure data quality before using in publication.
      </div>
    </div>
  );
};

export default CohortView;
