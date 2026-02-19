require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/hubs', require('./routes/hubs'));
app.use('/api/lots', require('./routes/lots'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/trips', require('./routes/trips'));
app.use('/api/dispatch', require('./routes/dispatch'));
app.use('/api/exceptions', require('./routes/exceptions'));
app.use('/api/quality', require('./routes/quality'));
app.use('/api/finance', require('./routes/finance'));
app.use('/api/sensors', require('./routes/sensors'));
app.use('/api/kpi', require('./routes/kpi'));
app.use('/api/audit', require('./routes/audit'));
app.use('/api/overview', require('./routes/overview'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('join-hub', (hubId) => {
    socket.join(`hub-${hubId}`);
  });

  socket.on('leave-hub', (hubId) => {
    socket.leave(`hub-${hubId}`);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Connect to DB and start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Operations Control Tower API running on port ${PORT}`);
  });
});

module.exports = { app, server, io };
