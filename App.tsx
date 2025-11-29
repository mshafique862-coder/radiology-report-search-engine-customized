import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import IngestView from './components/IngestView';
import SearchView from './components/SearchView';
import DashboardView from './components/DashboardView';
import CohortView from './components/CohortView';
import { ViewState, StructuredReport } from './types';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>('ingest');
  const [reports, setReports] = useState<StructuredReport[]>([]);

  const handleReportsAdded = (newReports: StructuredReport[]) => {
    setReports((prev) => [...prev, ...newReports]);
    // Optional: Switch to search view after ingestion to show results
    setView('search');
  };

  const renderView = () => {
    switch (currentView) {
      case 'ingest':
        return <IngestView onReportsAdded={handleReportsAdded} />;
      case 'search':
        return <SearchView reports={reports} />;
      case 'dashboard':
        return <DashboardView reports={reports} />;
      case 'cohort':
        return <CohortView reports={reports} />;
      default:
        return <IngestView onReportsAdded={handleReportsAdded} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} setView={setView} />
      <main className="ml-64 flex-1">
        {renderView()}
      </main>
    </div>
  );
};

export default App;