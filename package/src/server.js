// src/server.js

const stoppable = require('stoppable'); // Allows graceful shutdown
const logger = require('./logger');     // Your Pino logger
const app = require('./app');           // Your Express app

// Use PORT from environment or default to 8080
const port = parseInt(process.env.PORT || '8080', 10);

// Start the server
const server = stoppable(
  app.listen(port, () => {
    logger.info(`Server started on port ${port}`);
  })
);

// Export the server in case you need it later (for testing, etc.)
module.exports = server;
