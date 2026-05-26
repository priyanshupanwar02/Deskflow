import React, { useState } from 'react';
import useTickets from '../hooks/useTickets';
import StatsStrip from './StatsStrip';
import Filters from './Filters';
import TicketColumn from './TicketColumn';
import TicketForm from './TicketForm';
import { PlusCircle, RefreshCw, AlertCircle } from 'lucide-react';

export const TicketBoard = () => {
  const {
    tickets,
    stats,
    loading,
    error,
    filters,
    updateFilters,
    resetFilters,
    fetchTickets,
    createTicket,
    updateTicket,
    deleteTicket
  } = useTickets();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [transitionError, setTransitionError] = useState('');

  // Categorize tickets into status buckets
  const openTickets = tickets.filter(t => t.status === 'open');
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved');
  const closedTickets = tickets.filter(t => t.status === 'closed');

  const handleStatusTransition = async (ticketId, nextStatus) => {
    setTransitionError('');
    const result = await updateTicket(ticketId, { status: nextStatus });
    if (!result.success) {
      // Set transition error to be displayed beautifully at board header level
      setTransitionError(result.error);
      // Auto clear transition error after 4 seconds
      setTimeout(() => {
        setTransitionError('');
      }, 4000);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this ticket?');
    if (confirmDelete) {
      await deleteTicket(ticketId);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top action header and stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Triage Control Room</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Real-time SLA status monitoring and ticket processing dashboard.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={() => fetchTickets()} 
            className="btn btn-secondary" 
            title="Refresh Board State"
            aria-label="Refresh Board"
          >
            <RefreshCw size={15} className={loading ? 'spinner' : ''} />
            Sync
          </button>
          
          <button 
            onClick={() => setIsFormOpen(true)} 
            className="btn btn-primary"
          >
            <PlusCircle size={15} />
            New Ticket
          </button>
        </div>
      </div>

      {/* SLA Triage Stats KPI bar */}
      <StatsStrip stats={stats} />

      {/* Filters & Actions controls */}
      <Filters 
        filters={filters} 
        onFilterChange={updateFilters} 
        onReset={resetFilters} 
      />

      {/* Global Board Notices: Server down or Transition validation failed */}
      {error && (
        <div className="alert-error">
          <AlertCircle size={18} />
          <div>
            <strong>Service Unreachable: </strong> {error}
          </div>
        </div>
      )}

      {transitionError && (
        <div className="alert-error" style={{ animation: 'shake 0.3s' }}>
          <AlertCircle size={18} />
          <div>
            <strong>Workflow Constraint: </strong> {transitionError}
          </div>
        </div>
      )}

      {/* The Kanban Board grid */}
      <div className="triage-board">
        {loading && tickets.length === 0 ? (
          <div className="loading-board-overlay">
            <span className="spinner" style={{ width: '28px', height: '28px' }}></span>
            <span>Fetching triage board records...</span>
          </div>
        ) : (
          <>
            <TicketColumn 
              title="Open" 
              status="open" 
              tickets={openTickets}
              onStatusTransition={handleStatusTransition}
              onDelete={handleDeleteTicket}
            />
            
            <TicketColumn 
              title="In Progress" 
              status="in_progress" 
              tickets={inProgressTickets}
              onStatusTransition={handleStatusTransition}
              onDelete={handleDeleteTicket}
            />
            
            <TicketColumn 
              title="Resolved" 
              status="resolved" 
              tickets={resolvedTickets}
              onStatusTransition={handleStatusTransition}
              onDelete={handleDeleteTicket}
            />
            
            <TicketColumn 
              title="Closed" 
              status="closed" 
              tickets={closedTickets}
              onStatusTransition={handleStatusTransition}
              onDelete={handleDeleteTicket}
            />
          </>
        )}
      </div>

      {/* New Ticket Form Modal */}
      <TicketForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSubmitTicket={createTicket} 
      />
    </div>
  );
};

export default TicketBoard;
