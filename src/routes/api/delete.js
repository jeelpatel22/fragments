const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

/**
 * Delete a fragment by id for the current user
 */
module.exports = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user;

    logger.debug({ id, ownerId }, 'Attempting to delete fragment');

    // Try to get the fragment first to make sure it exists and belongs to this user
    const fragment = await Fragment.byId(ownerId, id);
    
    if (!fragment) {
      logger.warn({ id, ownerId }, 'Fragment not found for deletion');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }

    // Delete the fragment (this will delete both metadata and data)
    await Fragment.delete(ownerId, id);

    logger.info({ id, ownerId }, 'Fragment deleted successfully');

    // Return success response
    res.status(200).json(createSuccessResponse());
  } catch (err) {
    logger.error({ err, id: req.params.id, ownerId: req.user }, 'Error deleting fragment');
    res.status(500).json(createErrorResponse(500, 'Unable to delete fragment'));
  }
}; 