const express = require('express');
const router = express.Router();
const pool = require('../config/db');

const { checkIn, callNext, complete, getStatus } = require('../controllers/queue.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/checkin', checkIn);
router.post('/call-next', authMiddleware, callNext);
router.put('/complete/:ticketId', authMiddleware, complete);
router.get('/status', getStatus);

router.post('/patients', async (req, res) => {
    try {
        const { fullName, icNumber, phone } = req.body;
        const result = await pool.query(
            `INSERT INTO patients (full_name, ic_number, phone)
             VALUES ($1, $2, $3)
             ON CONFLICT (ic_number) DO UPDATE 
             SET full_name = $1, phone = $3
             RETURNING *`,
            [fullName, icNumber, phone]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;