const express = require('express');
const router = express.Router();

const { checkIn, callNext, complete, getStatus } = require('../controllers/queue.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/checkin', authMiddleware, checkIn);
router.post('/call-next', authMiddleware, callNext);
router.put('/complete/:ticketId', authMiddleware, complete);
router.get('/status', authMiddleware, getStatus);

module.exports = router;