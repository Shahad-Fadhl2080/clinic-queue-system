const {
    createTicket,
    callNextTicket,
    completeTicket,
    getQueueStatus
} = require('../services/queue.service');

const checkIn = async (req, res) => {
    try {
        const { patientId, priorityType } = req.body;

        if (!patientId) {
            return res.status(400).json({ message: 'patientId is required' });
        }

        const ticket = await createTicket(patientId, priorityType);

        // Broadcast new ticket to all screens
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

        // Get the io instance and emit to all connected clients
        const io = req.app.get('io');
        io.emit('queue-updated', {
            event: 'ticket-called',
            ticket: ticket
        });

        res.json(ticket);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Complete a ticket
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

// Get current queue status
const getStatus = async (req, res) => {
    try {
        const queue = await getQueueStatus();

        res.json(queue);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    checkIn,
    callNext,    
    complete,
    getStatus
};