import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: `${API_BASE}/tickets`,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const ticketService = {
  /**
   * Fetches all tickets, supporting filters status, priority, breached
   * @param {Object} filters 
   */
  getTickets: (filters = {}) => {
    // Clean up empty filters
    const cleanFilters = {};
    Object.keys(filters).forEach(key => {
      if (filters[key] !== '' && filters[key] !== null && filters[key] !== undefined) {
        cleanFilters[key] = filters[key];
      }
    });
    return api.get('/', { params: cleanFilters });
  },

  /**
   * Fetches ticket triage board statistics
   */
  getStats: () => api.get('/stats'),

  /**
   * Creates a new support ticket
   * @param {Object} ticketData 
   */
  createTicket: (ticketData) => api.post('/', ticketData),

  /**
   * Updates an existing support ticket's details or status
   * @param {string} id 
   * @param {Object} updateData 
   */
  updateTicket: (id, updateData) => api.patch(`/${id}`, updateData),

  /**
   * Deletes a support ticket
   * @param {string} id 
   */
  deleteTicket: (id) => api.delete(`/${id}`)
};

export default ticketService;
