import React from 'react';
import { Filter, RotateCcw, ShieldAlert } from 'lucide-react';

export const Filters = ({ filters, onFilterChange, onReset }) => {
  const handlePriorityChange = (e) => {
    onFilterChange({ priority: e.target.value });
  };

  const handleBreachedChange = (e) => {
    // If checked, filter by breached=true, else clear the breached filter
    onFilterChange({ breached: e.target.checked ? 'true' : '' });
  };

  const isFiltered = filters.priority !== '' || filters.breached !== '';

  return (
    <div className="filter-bar">
      <div className="filters-group">
        <div className="filter-control">
          <Filter size={16} className="brand-icon" />
          <span className="filter-label">Filter Board:</span>
        </div>

        {/* Priority Dropdown */}
        <div className="filter-control">
          <select 
            value={filters.priority} 
            onChange={handlePriorityChange}
            className="select-input"
            aria-label="Filter by Priority"
          >
            <option value="">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
            <option value="urgent">Urgent Priority</option>
          </select>
        </div>

        {/* Breached Checkbox */}
        <div className="filter-control">
          <label className="checkbox-label">
            <input 
              type="checkbox"
              checked={filters.breached === 'true'}
              onChange={handleBreachedChange}
              className="checkbox-input"
            />
            <span className="checkbox-text-urgent">SLA Breached Only</span>
          </label>
        </div>
      </div>

      {/* Reset Button */}
      {isFiltered && (
        <button 
          onClick={onReset}
          className="btn btn-secondary"
          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
        >
          <RotateCcw size={13} />
          Reset Filters
        </button>
      )}
    </div>
  );
};

export default Filters;
