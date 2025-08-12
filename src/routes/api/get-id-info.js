const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    // Step 1: Load fragment metadata by user and id
    const fragment = await Fragment.byId(req.user, req.params.id);
    
    if (!fragment) {
      logger.warn({ id: req.params.id, user: req.user }, 'Fragment not found');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }

    // Step 2: Return fragment metadata (not raw data) wrapped under data.fragment
    return res.status(200).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.warn({ err }, 'Fragment not found or error retrieving info');
    return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
  }
};
