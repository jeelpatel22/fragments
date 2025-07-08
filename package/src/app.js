const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const passport = require('passport');

const logger = require('./logger');
const { strategy } = require('./auth');
const pino = require('pino-http')({ logger });
const { createErrorResponse } = require('./response'); // ✅ NEW

const app = express();

// Middleware setup
app.use(pino);
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());

// Passport JWT or Basic Auth middleware
passport.use(strategy());
app.use(passport.initialize());

// Route handling
app.use('/', require('./routes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json(createErrorResponse(404, 'not found')); // ✅ updated
});

// General error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'unable to process request';

  if (status > 499) {
    logger.error({ err }, 'Error processing request');
  }

  res.status(status).json(createErrorResponse(status, message)); // ✅ updated
});

module.exports = app;
