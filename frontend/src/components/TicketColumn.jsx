import React from 'react';
import TicketCard from './TicketCard';
import { Inbox, PlayCircle, CheckCircle, CheckSquare, Sparkles } from 'lucide-react';

export const TicketColumn = ({ title, status, tickets, onStatusTransition, onDelete }) => {
  // Determine icon and styling depending on the column status
  const getColumnConfig = (colStatus) => {
    switch (colStatus) {
      case 'open':
        return {
          icon: Inbox,
          cssClass: 'column-open',
          color: 'var(--status-open)',
          emptyText: 'No open tickets left!'
        };
      case 'in_progress':
        return {
          icon: PlayCircle,
          cssClass: 'column-progress',
          color: 'var(--status-progress)',
          emptyText: 'No tickets in progress.'
        };
      case 'resolved':
        return {
          icon: CheckCircle,
          cssClass: 'column-resolved',
          color: 'var(--status-resolved)',
          emptyText: 'No resolved tickets yet.'
        };
      case 'closed':
        return {
          icon: CheckSquare,
          cssClass: 'column-closed',
          color: 'var(--status-closed)',
          emptyText: 'No closed tickets.'
        };
      default:
        return {
          icon: Inbox,
          cssClass: '',
          color: 'var(--text-muted)',
          emptyText: 'Empty'
        };
    }
  };

  const config = getColumnConfig(status);
  const IconComponent = config.icon;

  return (
    <div className={`board-column ${config.cssClass}`}>
      {/* Column Header */}
      <div className="column-header">
        <div className="column-title-group">
          <span className="column-dot"></span>
          <IconComponent size={16} style={{ color: config.color }} />
          <h3 className="column-title" style={{ color: config.color }}>{title}</h3>
        </div>
        <span className="column-badge">{tickets.length}</span>
      </div>

      {/* Cards List */}
      <div className="cards-container">
        {tickets.length > 0 ? (
          tickets.map(ticket => (
            <TicketCard 
              key={ticket.id || ticket._id} 
              ticket={ticket} 
              onStatusTransition={onStatusTransition}
              onDelete={onDelete}
            />
          ))
        ) : (
          <div className="empty-state">
            <Sparkles size={24} style={{ color: 'var(--text-dimmed)', opacity: 0.5 }} />
            <p className="empty-title">{config.emptyText}</p>
            <p className="empty-subtitle">Great job keeping up!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketColumn;
