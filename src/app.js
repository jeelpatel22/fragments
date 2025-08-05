const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const passport = require('passport');

const logger = require('./logger');
const { strategy } = require('./auth');
const pino = require('pino-http')({ logger });
const { createErrorResponse } = require('./response');

const app = express();

// 🛡️ Middleware setup
app.use(pino); // logging
app.use(helmet()); // security headers
app.use(cors({
  origin: ['http://localhost:1234', 'http://localhost:3000', 'http://localhost:8080'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
})); // enable CORS
app.use(compression()); // gzip compression

// 🧠 Body parsers (IMPORTANT!)
app.use(express.json()); // for application/json
app.use(express.urlencoded({ extended: true })); // for form data
app.use(express.text({ type: 'text/*' })); // for text types ONLY

// 🔐 Passport strategy (Basic or JWT)
passport.use(strategy());
app.use(passport.initialize());

// 📦 All routes
app.use('/v1', require('./routes/api'));
app.use('/', require('./routes'));

// 🚫 404 handler
app.use((req, res) => {
  res.status(404).json(createErrorResponse(404, 'Not found'));
});

// 🛠️ Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Unable to process request';

  if (status >= 500) {
    logger.error({ err }, 'Server error');
  }

  res.status(status).json(createErrorResponse(status, message));
});

module.exports = app;
