const express = require('express');
const router = express.Router();

const {
  createTicket,
  getTickets,
  updateTicket,
  deleteTicket,
  getStats
} = require('../controllers/ticketController');

const { validateTicket } = require('../middleware/validateRequest');

// Routes mapping
router.route('/')
  .post(validateTicket, createTicket)
  .get(getTickets);

router.route('/stats')
  .get(getStats);

router.route('/:id')
  .patch(updateTicket)
  .delete(deleteTicket);

module.exports = router;
