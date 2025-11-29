import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { StructuredReport, Modality } from '../types';

interface DashboardViewProps {
  reports: StructuredReport[];
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const DashboardView: React.FC<DashboardViewProps> = ({ reports }) => {
  // 1. Modality Stats
  const modalityData = Object.values(Modality).map(mod => ({
    name: mod,
    count: reports.filter(r => r.modality === mod).length
  })).filter(d => d.count > 0);

  // 2. Pathology Stats
  const pathologyCounts: Record<string, number> = {};
  reports.forEach(r => {
    r.pathologies.forEach(p => {
      pathologyCounts[p] = (pathologyCounts[p] || 0) + 1;
    });
  });

  const pathologyData = Object.keys(pathologyCounts)
    .map(k => ({ name: k, count: pathologyCounts[k] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8); // Top 8

  // 3. Time Series Data (Reports by Month/Year)
  const timelineDataMap: Record<string, number> = {};
  reports.forEach(r => {
    // format YYYY-MM
    const date = r.reportDate.substring(0, 7); 
    timelineDataMap[date] = (timelineDataMap[date] || 0) + 1;
  });
  
  const timelineData = Object.keys(timelineDataMap).sort().map(date => ({
    date,
    count: timelineDataMap[date]
  }));

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Research Analytics Dashboard</h2>
          <p className="text-slate-500">Real-time visualization of the structured SQL database.</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-500">Total Cohort</div>
          <div className="text-3xl font-bold text-blue-600">{reports.length}</div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Avg Age</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">
            {reports.length > 0 
              ? Math.round(reports.reduce((acc, r) => acc + (r.patientAge || 0), 0) / reports.length) 
              : 0}
            <span className="text-sm font-normal text-slate-400 ml-1">yrs</span>
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Positive Findings</p>
          <p className="text-2xl font-bold text-red-500 mt-1">
             {((reports.filter(r => r.pathologies.length > 0).length / Math.max(reports.length, 1)) * 100).toFixed(1)}%
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">CT Scans</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">
            {reports.filter(r => r.modality === Modality.CT).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">MRI Scans</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">
            {reports.filter(r => r.modality === Modality.MRI).length}
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Modality Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Modality Mix</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={modalityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="count"
                  label
                >
                  {modalityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Pathologies */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Top Detected Pathologies (Prevalence)</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pathologyData} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={110} tick={{fontSize: 11}} interval={0} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Time Series */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">Dataset Volume Over Time (Retrospective)</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{fontSize: 12}} tickFormatter={(val) => val.slice(0, 4)} minTickGap={30} />
              <YAxis />
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Area type="monotone" dataKey="count" stroke="#3B82F6" fillOpacity={1} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
