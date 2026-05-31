const pool = require('../config/db');

const generateTicketNumber = async () => {
    const result = await pool.query(
        `SELECT COALESCE(MAX(ticket_number), 0) + 1 
         AS next_number FROM queue_tickets 
         WHERE queue_date = CURRENT_DATE`
    );
    return result.rows[0].next_number;
};

const createTicket = async (patientId, priorityType = 'normal') => {
    const ticketNumber = await generateTicketNumber();

    const result = await pool.query(
        `INSERT INTO queue_tickets
         (patient_id, ticket_number, priority_type, status)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [patientId, ticketNumber, priorityType, 'waiting']
    );

    return result.rows[0];
};

const callNextTicket = async () => {
    // Step 1 - find the next waiting ticket
    const next = await pool.query(
        `SELECT * FROM queue_tickets
         WHERE status = 'waiting'
         AND queue_date = CURRENT_DATE
         ORDER BY 
             CASE WHEN priority_type = 'priority' THEN 0 ELSE 1 END,
             ticket_number ASC
         LIMIT 1`
    );

    // Step 2 - if no tickets waiting, return null
    if (next.rows.length === 0) return null;

    const ticket = next.rows[0];

    // Step 3 - update status to 'called' and set called_at
    const result = await pool.query(
        `UPDATE queue_tickets
         SET status = $1, called_at = NOW()
         WHERE id = $2
         RETURNING *`,
        ['called', ticket.id]
    );

    return result.rows[0];
};

// Mark a ticket as completed
const completeTicket = async (ticketId) => {
    const result = await pool.query(
        `UPDATE queue_tickets
         SET status = $1, completed_at = NOW()
         WHERE id = $2
         RETURNING *`,
        ['completed', ticketId]
    );

    return result.rows[0];
};

// Get today's active queue
const getQueueStatus = async () => {
    const result = await pool.query(
        `SELECT * FROM queue_tickets
         WHERE queue_date = CURRENT_DATE
         AND status IN ('waiting', 'called')
         ORDER BY ticket_number ASC`
    );

    return result.rows;
};

module.exports = {
    generateTicketNumber,
    createTicket,
    callNextTicket,
    completeTicket,
    getQueueStatus
};