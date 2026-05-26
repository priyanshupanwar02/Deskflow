import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Archive, 
  RotateCcw, 
  Trash2, 
  Mail, 
  AlertTriangle, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';

export const TicketCard = ({ ticket, onStatusTransition, onDelete }) => {
  const { _id, id, subject, description, customerEmail, priority, status, createdAt, resolvedAt, slaBreached } = ticket;
  const ticketId = _id || id;

  const [formattedAge, setFormattedAge] = useState('');

  // Helper to compute and format ticket age into "Xh Ym"
  const getAgeString = (created, resolved) => {
    const start = new Date(created);
    const end = resolved ? new Date(resolved) : new Date();
    const diffMs = Math.max(0, end - start);
    const totalMinutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  useEffect(() => {
    // Initial calculation
    setFormattedAge(getAgeString(createdAt, resolvedAt));

    // If ticket is unresolved, update age automatically every 30 seconds
    if (!resolvedAt) {
      const interval = setInterval(() => {
        setFormattedAge(getAgeString(createdAt, resolvedAt));
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [createdAt, resolvedAt]);

  const handleTransition = (nextStatus) => {
    onStatusTransition(ticketId, nextStatus);
  };

  return (
    <div className={`ticket-card ${slaBreached ? 'card-breached-border' : ''}`}>
      {/* Subject and Delete Section */}
      <div className="card-header-row">
        <h4 className="card-subject">{subject}</h4>
        <button 
          onClick={() => onDelete(ticketId)}
          className="btn-delete-icon"
          title="Delete Ticket"
          aria-label="Delete Ticket"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Description */}
      <p className="card-desc">{description}</p>

      {/* Email metadata & Priority badges */}
      <div className="card-metadata">
        <div className="badge-priority badge-low" style={{ borderColor: `var(--priority-${priority})`, color: `var(--priority-${priority})`, background: `rgba(from var(--priority-${priority}) r g b / 0.1)` }}>
          <span className={`badge-priority badge-${priority}`}>{priority}</span>
        </div>
        
        <span className="card-age-wrapper">
          <Clock size={12} style={{ marginRight: '0.15rem' }} />
          <span>{formattedAge}</span>
        </span>

        <span className="meta-email" title={customerEmail}>
          <Mail size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.2rem' }} />
          {customerEmail.length > 20 ? `${customerEmail.substring(0, 18)}...` : customerEmail}
        </span>
      </div>

      {/* SLA Alert banner */}
      {slaBreached && (
        <div className="card-breached-alert">
          <AlertTriangle size={13} />
          <span>SLA Breached ({priority})</span>
        </div>
      )}

      {/* Resolution Indicator */}
      {resolvedAt && (
        <div className="resolution-time">
          <CheckCircle2 size={12} />
          <span>Resolved in {getAgeString(createdAt, resolvedAt)}</span>
        </div>
      )}

      {/* Transition Action Buttons */}
      <div className="card-actions">
        <div className="transition-group">
          {status === 'open' && (
            <button 
              onClick={() => handleTransition('in_progress')}
              className="btn-transition btn-resolve"
            >
              Move to In Progress <ArrowRight size={12} />
            </button>
          )}

          {status === 'in_progress' && (
            <>
              <button 
                onClick={() => handleTransition('open')}
                className="btn-transition btn-back"
              >
                <ArrowLeft size={12} /> Back
              </button>
              <button 
                onClick={() => handleTransition('resolved')}
                className="btn-transition btn-resolve"
              >
                Resolve <Check size={12} />
              </button>
            </>
          )}

          {status === 'resolved' && (
            <>
              <button 
                onClick={() => handleTransition('in_progress')}
                className="btn-transition btn-back"
              >
                <ArrowLeft size={12} /> Back
              </button>
              <button 
                onClick={() => handleTransition('closed')}
                className="btn-transition btn-close"
              >
                Close <Archive size={12} />
              </button>
            </>
          )}

          {status === 'closed' && (
            <button 
              onClick={() => handleTransition('resolved')}
              className="btn-transition btn-resolve"
            >
              Reopen to Resolved <RotateCcw size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
