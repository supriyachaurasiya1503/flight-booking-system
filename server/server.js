require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/auth');
const flightRoutes = require('./routes/flights');
const bookingRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');

const app = express();

// Middlewares
app.use(helmet({
  contentSecurityPolicy: false // Allow React loading fonts/scripts locally
}));
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Connect to Database (gracefully handles errors/fallbacks)
connectDB();

// API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

// Production Static assets handler
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client', 'dist', 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('NextStop API is running in development mode...');
  });
}

// Error middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n\x1b[36m[Server Running]: Port ${PORT}\x1b[0m`);
  console.log(`\x1b[36m[Environment]: ${process.env.NODE_ENV || 'development'}\x1b[0m\n`);
});
