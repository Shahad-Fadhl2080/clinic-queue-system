require('dotenv').config({ path: 'D:\\clinic-queue-system\\backend\\.env' });
const twilio = require('twilio');
const pool = require('../config/db');

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);


const sendSMS = async (phoneNumber, message) => {
    try {
        // Log notification for development
        console.log(`📱 SMS to ${phoneNumber}: ${message}`);
        
        const result = await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber
        });

        console.log('SMS sent:', result.sid);
        return result;

    } catch (error) {
        console.error('SMS failed:', error.message);
        throw error;
    }
};

const notifyPatient = async (ticketId) => {
    const ticketResult = await pool.query(
        `SELECT 
            qt.id,
            qt.ticket_number,
            qt.status,
            qt.patient_id,
            p.phone
         FROM queue_tickets qt
         JOIN patients p ON qt.patient_id = p.id
         WHERE qt.id = $1`,
        [ticketId]
    );

    if (ticketResult.rows.length === 0) {
        throw new Error('Ticket not found');
    }

    const ticket = ticketResult.rows[0];

    const aheadResult = await pool.query(
        `SELECT COUNT(*) AS count
         FROM queue_tickets
         WHERE status = 'waiting'
         AND ticket_number < $1
         AND queue_date = CURRENT_DATE`,
        [ticket.ticket_number]
    );

    const positionsAhead = parseInt(aheadResult.rows[0].count);

    let message = null;
    if (positionsAhead === 0) {
        message = `Ticket ${ticket.ticket_number}: You are next! Please proceed to the counter.`;
    } else if (positionsAhead >= 1 && positionsAhead <= 3) {
        message = `Ticket ${ticket.ticket_number}: You are ${positionsAhead} position(s) away.`;
    } else {
        return null;
    }

    const smsResult = await sendSMS(ticket.phone, message);

    await pool.query(
        `INSERT INTO notifications
         (patient_id, ticket_id, phone_number, message, status)
         VALUES ($1, $2, $3, $4, $5)`,
        [ticket.patient_id, ticketId, ticket.phone, message, 'sent']
    );

    return smsResult;
};

module.exports = { sendSMS, notifyPatient };