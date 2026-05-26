import React from 'react';
import { Inbox, Clock, CheckCircle, Archive, AlertTriangle } from 'lucide-react';

export const StatsStrip = ({ stats }) => {
  const { statusCounts, priorityCounts, currentlyBreached } = stats;

  const items = [
    {
      label: 'Open',
      value: statusCounts?.open || 0,
      icon: Inbox,
      className: 'stat-open'
    },
    {
      label: 'In Progress',
      value: statusCounts?.in_progress || 0,
      icon: Clock,
      className: 'stat-progress'
    },
    {
      label: 'Resolved',
      value: statusCounts?.resolved || 0,
      icon: CheckCircle,
      className: 'stat-resolved'
    },
    {
      label: 'Closed',
      value: statusCounts?.closed || 0,
      icon: Archive,
      className: 'stat-closed'
    },
    {
      label: 'SLA Breached',
      value: currentlyBreached || 0,
      icon: AlertTriangle,
      className: 'stat-breached'
    }
  ];

  return (
    <div className="stats-strip">
      {items.map((item, idx) => {
        const IconComponent = item.icon;
        return (
          <div key={idx} className={`stat-card ${item.className}`}>
            <div className="stat-icon-wrapper">
              <IconComponent size={20} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{item.value}</span>
              <span className="stat-label">{item.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsStrip;
