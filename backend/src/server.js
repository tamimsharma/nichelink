const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(helmet());
// support one or more client URLs (comma‑separated or hardcoded list)
const allowedOrigins = [];
if (process.env.CLIENT_ORIGIN) {
  // env var may include multiple origins separated by commas
  allowedOrigins.push(...process.env.CLIENT_ORIGIN.split(','));
}
// always allow the two common dev ports in case the frontend switches
allowedOrigins.push('http://localhost:5173', 'http://localhost:5175');

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (eg. mobile apps, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS policy forbids access from ${origin}`));
  },
  credentials: true,
}));
// Stripe webhooks need the raw body, so mount that route before json parsing
app.use('/api/billing/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'NicheLink API running' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/communities', require('./routes/communities'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/dm', require('./routes/dm'));
app.use('/api/users', require('./routes/users'));
app.use('/api/project-matches', require('./routes/projectMatches'));
app.use('/api/billing', require('./routes/billing'));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nichelink';

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error', err);
    if (process.env.DISABLE_MEMORY_DB === 'true') {
      process.exit(1);
    }
    try {
      console.log('Falling back to in-memory MongoDB for development...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log('Connected to in-memory MongoDB');
    } catch (memErr) {
      console.error('In-memory MongoDB failed to start', memErr);
      process.exit(1);
    }
  }

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });
  require('./socket')(io);

  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();

