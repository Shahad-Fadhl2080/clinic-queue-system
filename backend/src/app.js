require('dotenv').config({ path: 'D:\\clinic-queue-system\\backend\\.env' });
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const authMiddleware = require('./middleware/auth.middleware');
const queueRoutes = require('./routes/queue.routes');

const app = express();
const PORT = process.env.PORT || 5000;

require('./config/db');

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/queue', queueRoutes);

app.get('/', (req, res) => {
    res.json({ message: "Clinic Queue API running" });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


// Protected test route
app.get('/api/protected', authMiddleware, (req, res) => {
    res.json({ 
        message: 'You have access!',
        user: req.user 
    });
});