import { useState, useEffect, useCallback } from 'react';
import { ticketService } from '../services/api';

export const useTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({
    statusCounts: { open: 0, in_progress: 0, resolved: 0, closed: 0 },
    priorityCounts: { low: 0, medium: 0, high: 0, urgent: 0 },
    currentlyBreached: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    priority: '',
    breached: ''
  });

  // Fetch all tickets with current filters
  const fetchTickets = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketService.getTickets(activeFilters);
      setTickets(response.data);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError(err.response?.data?.error || 'Failed to load tickets. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch triage board metrics
  const fetchStats = useCallback(async () => {
    try {
      const response = await ticketService.getStats();
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, []);

  // Initial load and filter-driven fetching
  useEffect(() => {
    fetchTickets();
    fetchStats();
  }, [filters, fetchTickets, fetchStats]);

  // Handle filter changes
  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  // Reset filters to defaults
  const resetFilters = () => {
    setFilters({ priority: '', breached: '' });
  };

  // Create ticket operation
  const createTicket = async (ticketData) => {
    setError(null);
    try {
      const response = await ticketService.createTicket(ticketData);
      // Append new ticket and refresh board statistics
      setTickets(prev => [response.data, ...prev]);
      fetchStats();
      return { success: true };
    } catch (err) {
      console.error('Error creating ticket:', err);
      const validationErrors = err.response?.data?.errors;
      const apiError = err.response?.data?.error;
      return {
        success: false,
        errors: validationErrors || null,
        error: apiError || 'Failed to create ticket.'
      };
    }
  };

  // Update ticket status or attributes (with Optimistic UI updates)
  const updateTicket = async (id, updateData) => {
    setError(null);
    
    // Store original tickets and stats for potential rollback
    const originalTickets = [...tickets];
    const originalStats = { ...stats };

    const targetTicket = tickets.find(t => t.id === id || t._id === id);
    if (!targetTicket) return { success: false, error: 'Ticket not found' };

    // Apply Optimistic Update in UI
    let optimisticTickets = tickets.map(ticket => {
      if (ticket.id === id || ticket._id === id) {
        const updated = { ...ticket, ...updateData };
        // Optimistically set SLA side-effects if status is changing
        if (updateData.status && updateData.status !== ticket.status) {
          if (updateData.status === 'resolved') {
            updated.resolvedAt = new Date().toISOString();
          } else if (ticket.status === 'resolved' && updateData.status === 'in_progress') {
            updated.resolvedAt = null;
          }
        }
        return updated;
      }
      return ticket;
    });

    setTickets(optimisticTickets);

    // Optimistically update counts in Stats strip
    if (updateData.status && updateData.status !== targetTicket.status) {
      setStats(prev => {
        const newStatusCounts = { ...prev.statusCounts };
        if (newStatusCounts[targetTicket.status] > 0) {
          newStatusCounts[targetTicket.status]--;
        }
        newStatusCounts[updateData.status] = (newStatusCounts[updateData.status] || 0) + 1;
        return { ...prev, statusCounts: newStatusCounts };
      });
    }

    try {
      const response = await ticketService.updateTicket(id, updateData);
      // Synchronize state with exact database response
      setTickets(prev => prev.map(t => (t.id === id || t._id === id) ? response.data : t));
      fetchStats();
      return { success: true };
    } catch (err) {
      console.error('Error updating ticket:', err);
      // Revert optimistic updates on failure
      setTickets(originalTickets);
      setStats(originalStats);
      
      const apiError = err.response?.data?.error || 'Failed to update ticket.';
      return { success: false, error: apiError };
    }
  };

  // Delete ticket operation
  const deleteTicket = async (id) => {
    const originalTickets = [...tickets];
    const originalStats = { ...stats };

    // Optimistic UI delete
    setTickets(prev => prev.filter(t => t.id !== id && t._id !== id));

    try {
      await ticketService.deleteTicket(id);
      fetchStats();
      return { success: true };
    } catch (err) {
      console.error('Error deleting ticket:', err);
      // Revert on error
      setTickets(originalTickets);
      setStats(originalStats);
      return {
        success: false,
        error: err.response?.data?.error || 'Failed to delete ticket.'
      };
    }
  };

  return {
    tickets,
    stats,
    loading,
    error,
    filters,
    updateFilters,
    resetFilters,
    fetchTickets,
    fetchStats,
    createTicket,
    updateTicket,
    deleteTicket
  };
};

export default useTickets;
