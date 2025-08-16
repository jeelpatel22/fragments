const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    // Step 1: Load fragment by user and id
    const fragment = await Fragment.byId(req.user, req.params.id);
    
    if (!fragment) {
      logger.warn({ id: req.params.id, user: req.user }, 'Fragment not found');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }

    // Step 2: Get the actual fragment data
    const data = await fragment.getData();
    
    // Step 3: Return the raw data with the correct content type
    res.setHeader('Content-Type', fragment.type);
    return res.status(200).send(data);
  } catch (err) {
    logger.warn({ err }, 'Fragment not found or error retrieving data');
    return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
  }
};
