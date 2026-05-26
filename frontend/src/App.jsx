import React from 'react';
import TicketBoard from './components/TicketBoard';
import { Layers } from 'lucide-react';

function App() {
  return (
    <div className="app-container">
      {/* Top Main Navigation Header */}
      <header className="app-header">
        <div className="brand-section">
          <Layers className="brand-icon" size={28} />
          <h1 className="brand-title">DeskFlow</h1>
          <span className="brand-tag">Triage Board</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-resolved)', boxShadow: '0 0 6px var(--status-resolved)' }}></div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>SLA Engine Active</span>
        </div>
      </header>

      {/* Main Core Kanban Workspace */}
      <main>
        <TicketBoard />
      </main>
    </div>
  );
}

export default App;
