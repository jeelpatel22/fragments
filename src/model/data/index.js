// This file ensures that when you do require('./data'),
// it actually points to the in-memory database implementation
module.exports = require('./memory');
