require('dotenv').config({ path: 'D:\\clinic-queue-system\\backend\\.env' });
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth.routes');
const queueRoutes = require('./routes/queue.routes');
const authMiddleware = require('./middleware/auth.middleware');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

const PORT = process.env.PORT || 5000;

require('./config/db');

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/queue', queueRoutes);

app.get('/', (req, res) => {
    res.json({ message: "Clinic Queue API running" });
});

// Make io accessible everywhere
app.set('io', io);

// WebSocket connection
io.on('connection', (socket) => {
    console.log('A client connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});