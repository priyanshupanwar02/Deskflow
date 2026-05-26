const Ticket = require('../models/Ticket');
const { isValidTransition } = require('../utils/transitionValidator');

// @desc    Create a new support ticket
// @route   POST /tickets
// @access  Public
const createTicket = async (req, res, next) => {
  try {
    const { subject, description, customerEmail, priority } = req.body;

    const ticket = new Ticket({
      subject,
      description,
      customerEmail,
      priority,
      status: 'open' // Defaults to open as required
    });

    const savedTicket = await ticket.save();
    res.status(201).json(savedTicket);
  } catch (error) {
    next(error);
  }
};

// @desc    Get support tickets with filtering options
// @route   GET /tickets
// @access  Public
const getTickets = async (req, res, next) => {
  try {
    const { status, priority, breached } = req.query;
    
    // Construct database query criteria for persistent fields
    const queryObj = {};
    
    if (status) {
      queryObj.status = status;
    }
    
    if (priority) {
      queryObj.priority = priority;
    }

    // Fetch matching tickets sorted by newest first
    let tickets = await Ticket.find(queryObj).sort({ createdAt: -1 });

    // Handle breached filter in-memory since it relies on computed virtual property
    if (breached !== undefined) {
      const targetBreachState = breached === 'true';
      tickets = tickets.filter(ticket => ticket.slaBreached === targetBreachState);
    }

    res.status(200).json(tickets);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing support ticket
// @route   PATCH /tickets/:id
// @access  Public
const updateTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { subject, description, customerEmail, priority, status } = req.body;

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Handle state transitions with strict validation rules
    if (status && status !== ticket.status) {
      if (!isValidTransition(ticket.status, status)) {
        return res.status(400).json({
          error: `Cannot move ticket from ${ticket.status} to ${status}`
        });
      }

      // Handle SLA side effects
      if (status === 'resolved') {
        ticket.resolvedAt = new Date();
      } else if (ticket.status === 'resolved' && status === 'in_progress') {
        // Clear SLA timestamp if moving back from resolved
        ticket.resolvedAt = null;
      }
      
      ticket.status = status;
    }

    // Update other details if provided
    if (subject !== undefined) ticket.subject = subject;
    if (description !== undefined) ticket.description = description;
    if (customerEmail !== undefined) ticket.customerEmail = customerEmail;
    if (priority !== undefined) ticket.priority = priority;

    const updatedTicket = await ticket.save();
    res.status(200).json(updatedTicket);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a support ticket
// @route   DELETE /tickets/:id
// @access  Public
const deleteTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await Ticket.findByIdAndDelete(id);
    res.status(200).json({ message: 'Ticket deleted successfully', id });
  } catch (error) {
    next(error);
  }
};

// @desc    Get metrics and statistics
// @route   GET /tickets/stats
// @access  Public
const getStats = async (req, res, next) => {
  try {
    const allTickets = await Ticket.find({});
    
    const statusCounts = {
      open: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0
    };

    const priorityCounts = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0
    };

    let currentlyBreached = 0;

    allTickets.forEach(ticket => {
      // Increment status counts
      if (statusCounts[ticket.status] !== undefined) {
        statusCounts[ticket.status]++;
      }
      
      // Increment priority counts
      if (priorityCounts[ticket.priority] !== undefined) {
        priorityCounts[ticket.priority]++;
      }
      
      // Check if ticket is currently breached
      if (ticket.slaBreached) {
        currentlyBreached++;
      }
    });

    res.status(200).json({
      statusCounts,
      priorityCounts,
      currentlyBreached
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTicket,
  getTickets,
  updateTicket,
  deleteTicket,
  getStats
};
