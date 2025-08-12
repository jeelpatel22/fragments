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

// Middleware setup
app.use(pino);
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:1234', 'http://localhost:3000', 'http://localhost:80'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Raw parsers for binary uploads
app.use(express.raw({ type: 'application/octet-stream' }));
app.use(express.raw({ type: 'image/*' }));
// Support text bodies
app.use(express.text({ type: 'text/*' }));
// Support YAML bodies as plain text
app.use(express.text({ type: ['application/yaml', 'application/x-yaml'] }));

// Passport JWT or Basic Auth middleware
passport.use(strategy());
app.use(passport.initialize());

// Route handling
app.use('/v1', require('./routes/api'));
app.use('/', require('./routes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json(createErrorResponse(404, 'Not found'));
});

// General error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Unable to process request';

  if (status >= 500) {
    logger.error({ err }, 'Server error');
  }

  res.status(status).json(createErrorResponse(status, message));
});

module.exports = app;
