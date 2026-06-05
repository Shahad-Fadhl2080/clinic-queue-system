const { createTicket, callNextTicket, completeTicket, getQueueStatus } = require('../services/queue.service');
const { notifyPatient } = require('../services/notification.service');
const pool = require('../config/db');

const checkIn = async (req, res) => {
    try {
        const { patientId, priorityType } = req.body;

        if (!patientId) {
            return res.status(400).json({ message: 'patientId is required' });
        }

        const ticket = await createTicket(patientId, priorityType);

        const io = req.app.get('io');
        io.emit('queue-updated', {
            event: 'ticket-created',
            ticket: ticket
        });

        res.status(201).json(ticket);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const callNext = async (req, res) => {
    try {
        const ticket = await callNextTicket();

        if (!ticket) {
            return res.status(404).json({ message: 'No waiting tickets' });
        }

        const io = req.app.get('io');
        io.emit('queue-updated', {
            event: 'ticket-called',
            ticket: ticket
        });

        // Notify next 3 waiting patients
        const waitingTickets = await pool.query(
            `SELECT id FROM queue_tickets
             WHERE status = 'waiting'
             AND queue_date = CURRENT_DATE
             ORDER BY ticket_number ASC
             LIMIT 3`
        );

        for (const t of waitingTickets.rows) {
            await notifyPatient(t.id).catch(err =>
                console.error('Notification failed FULL ERROR:', err)
            );
        }

        res.json(ticket);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const complete = async (req, res) => {
    try {
        const { ticketId } = req.params;
        const ticket = await completeTicket(ticketId);
        res.json(ticket);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getStatus = async (req, res) => {
    try {
        const queue = await getQueueStatus();
        res.json(queue);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { checkIn, callNext, complete, getStatus };