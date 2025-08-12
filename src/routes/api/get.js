const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    const ownerId = req.user?.email || req.user;
    if (!ownerId) {
      logger.warn('⚠️ No ownerId found on request');
      return res.status(401).json(createErrorResponse(401, 'Unauthorized'));
    }

    const expand = req.query.expand === '1';

    logger.info(`GET /fragments?expand=${expand} for user=${ownerId}`);

    const fragments = await Fragment.byUser(ownerId, expand);

    // For non-expanded requests, return a top-level JSON array of IDs
    if (!expand) {
      return res.status(200).json(fragments);
    }

    // For expanded requests, return a success response with fragments under data.fragments
    return res.status(200).json(createSuccessResponse({ fragments }));
  } catch (err) {
    logger.error({ err }, 'Error fetching fragments');
    return res.status(500).json(createErrorResponse(500, 'Internal Server Error'));
  }
};