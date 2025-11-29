import React from 'react';
import { LayoutDashboard, FileText, Search, Database, Settings } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'ingest' as ViewState, label: 'Data Ingestion', icon: Database },
    { id: 'dashboard' as ViewState, label: 'Research Dash', icon: LayoutDashboard },
    { id: 'search' as ViewState, label: 'Advanced Search', icon: Search },
    { id: 'cohort' as ViewState, label: 'Cohort Utils', icon: FileText },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-50">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold tracking-wider text-blue-400">RadMiner</h1>
        <p className="text-xs text-slate-400 mt-1">Medical NLP Suite</p>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                currentView === item.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon size={18} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <Settings size={14} />
          <span>Localhost Mode (Offline)</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;