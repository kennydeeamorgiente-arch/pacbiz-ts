const db = require('../config/database');

// GET /api/tickets - Get all tickets
const getAllTickets = async (req, res) => {
    try {
        const [tickets] = await db.query(`
            SELECT t.*, 
                   u1.full_name as created_by_name,
                   u2.full_name as assigned_to_name
            FROM tickets t
            LEFT JOIN users u1 ON t.created_by = u1.id
            LEFT JOIN users u2 ON t.assigned_to = u2.id
            ORDER BY t.created_at DESC
        `);
        
        res.json({
            success: true,
            data: tickets,
            count: tickets.length
        });
    } catch (error) {
        console.error('Error fetching tickets:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch tickets',
            error: error.message
        });
    }
};

// POST /api/tickets - Create a new ticket
const createTicket = async (req, res) => {
    try {
        const { title, description, priority, category, created_by } = req.body;
        
        // Generate ticket number
        const ticketNumber = `TKT-${String(Date.now()).slice(-4)}`;
        
        const [result] = await db.query(`
            INSERT INTO tickets (ticket_number, title, description, priority, category, created_by)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [ticketNumber, title, description, priority, category, created_by]);
        
        // Get the created ticket
        const [newTicket] = await db.query(`
            SELECT t.*, u.full_name as created_by_name
            FROM tickets t
            LEFT JOIN users u ON t.created_by = u.id
            WHERE t.id = ?
        `, [result.insertId]);
        
        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            data: newTicket[0]
        });
    } catch (error) {
        console.error('Error creating ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create ticket',
            error: error.message
        });
    }
};

module.exports = {
    getAllTickets,
    createTicket
};
