import React, { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, Calendar } from 'lucide-react';
import { StructuredReport, Modality } from '../types';

interface SearchViewProps {
  reports: StructuredReport[];
}

const SearchView: React.FC<SearchViewProps> = ({ reports }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModality, setSelectedModality] = useState<string>('ALL');
  const [selectedPathology, setSelectedPathology] = useState<string>('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Derive unique pathologies for filter dropdown
  const allPathologies = useMemo(() => {
    const s = new Set<string>();
    reports.forEach(r => r.pathologies.forEach(p => s.add(p)));
    return Array.from(s).sort();
  }, [reports]);

  const filteredReports = reports.filter(r => {
    const matchesSearch = r.deidentifiedText.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesModality = selectedModality === 'ALL' || r.modality === selectedModality;
    const matchesPathology = selectedPathology === '' || r.pathologies.includes(selectedPathology);
    
    // Date Logic
    let matchesDate = true;
    if (dateStart && r.reportDate < dateStart) matchesDate = false;
    if (dateEnd && r.reportDate > dateEnd) matchesDate = false;

    return matchesSearch && matchesModality && matchesPathology && matchesDate;
  });

  const highlightKeyword = (text: string, keyword: string) => {
    if (!keyword) return text;
    // Escape regex characters from keyword
    const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${safeKeyword})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === keyword.toLowerCase() 
        ? <span key={i} className="bg-yellow-200 text-yellow-900 font-semibold">{part}</span> 
        : part
    );
  };

  return (
    <div className="p-8 max-w-6xl mx-auto h-screen flex flex-col">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-slate-800">Advanced Search</h2>
        <p className="text-slate-500">Query the structured SQL database (simulated) with multi-parametric filters.</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4 mb-6">
        {/* Top Row: Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search within text (e.g., 'frontal lobe', 'laceration')..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {/* Bottom Row: Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-500" />
            <select 
              className="p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedModality}
              onChange={(e) => setSelectedModality(e.target.value)}
            >
              <option value="ALL">All Modalities</option>
              {Object.values(Modality).map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <select 
            className="p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedPathology}
            onChange={(e) => setSelectedPathology(e.target.value)}
          >
            <option value="">Any Pathology</option>
            {allPathologies.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <div className="h-6 w-px bg-slate-200 mx-2 hidden md:block"></div>

          {/* Date Filter */}
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar size={16} className="text-slate-400" />
            <input 
              type="date" 
              className="p-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={dateStart}
              onChange={(e) => setDateStart(e.target.value)}
            />
            <span>to</span>
            <input 
              type="date" 
              className="p-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={dateEnd}
              onChange={(e) => setDateEnd(e.target.value)}
            />
          </div>
          
          <div className="flex-1 text-right text-xs text-slate-400">
            {filteredReports.length} results
          </div>
        </div>
      </div>

      {/* Results Table Header */}
      <div className="bg-slate-100 border-b border-slate-200 p-3 rounded-t-lg grid grid-cols-12 gap-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <div className="col-span-2">Date</div>
        <div className="col-span-2">Modality</div>
        <div className="col-span-2">Age/Gender</div>
        <div className="col-span-5">Pathology Tags</div>
        <div className="col-span-1 text-right">Action</div>
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto bg-white rounded-b-lg border border-slate-200 shadow-sm">
        {filteredReports.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            No reports found matching your criteria.
          </div>
        ) : (
          filteredReports.map((report) => (
            <div key={report.id} className="border-b border-slate-100 last:border-0">
              <div 
                className="grid grid-cols-12 gap-4 p-4 hover:bg-blue-50 transition-colors cursor-pointer items-center"
                onClick={() => setExpandedId(expandedId === report.id ? null : report.id)}
              >
                <div className="col-span-2 text-sm text-slate-700">{report.reportDate}</div>
                <div className="col-span-2">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium 
                    ${report.modality === Modality.MRI ? 'bg-purple-100 text-purple-700' : 
                      report.modality === Modality.CT ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}>
                    {report.modality}
                  </span>
                </div>
                <div className="col-span-2 text-sm text-slate-600">
                  {report.patientAge ? `${report.patientAge}y` : 'N/A'} / {report.patientGender === 'Male' ? 'M' : report.patientGender === 'Female' ? 'F' : '?'}
                </div>
                <div className="col-span-5 flex flex-wrap gap-1">
                  {report.pathologies.length > 0 ? (
                    report.pathologies.map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded-full text-[10px] font-medium">
                        {tag}
                      </span>
                    ))
                  ) : <span className="text-slate-400 text-xs italic">Normal / Unremarkable</span>}
                </div>
                <div className="col-span-1 text-right">
                  {expandedId === report.id ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                </div>
              </div>

              {/* Expanded Detail View */}
              {expandedId === report.id && (
                <div className="bg-slate-50 p-6 border-t border-slate-100 grid grid-cols-2 gap-6 text-sm">
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2 border-b border-slate-200 pb-1">Findings</h4>
                    <p className="text-slate-600 whitespace-pre-wrap leading-relaxed font-mono text-xs">
                      {highlightKeyword(report.sections.findings || "No findings section extracted.", searchTerm)}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2 border-b border-slate-200 pb-1">Conclusion</h4>
                    <p className="text-slate-600 whitespace-pre-wrap leading-relaxed font-mono text-xs">
                      {highlightKeyword(report.sections.conclusion || "No conclusion section extracted.", searchTerm)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SearchView;
