const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');

// GET /api/tickets - Get all tickets
router.get('/', ticketController.getAllTickets);

// POST /api/tickets - Create a new ticket
router.post('/', ticketController.createTicket);

module.exports = router;
