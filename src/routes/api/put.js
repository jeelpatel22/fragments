const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

/**
 * Update a fragment by id for the current user
 */
module.exports = async (req, res) => {
  try {
    const { id } = req.params;
    const { headers, body, user } = req;
    const ownerId = user;

    logger.debug({ id, ownerId }, 'Attempting to update fragment');

    // Normalize header value
    const headerValue = headers['content-type'];

    // Check if Content-Type header is provided or implicitly set to form-urlencoded
    if (!headerValue || headerValue.startsWith('application/x-www-form-urlencoded')) {
      return res.status(400).json(createErrorResponse(400, 'Missing Content-Type header'));
    }

    const type = headerValue.split(';')[0]; // handle `text/plain; charset=utf-8`
    let bufferData;

    // Reject null/undefined explicitly
    if (body == null) {
      return res.status(400).json(createErrorResponse(400, 'Invalid request body'));
    }

    // Convert request body into buffer
    if (Buffer.isBuffer(body)) {
      bufferData = body;
    } else if (typeof body === 'object') {
      // Guard against null already handled above
      bufferData = Buffer.from(JSON.stringify(body));
    } else if (typeof body === 'string') {
      const trimmed = body.trim();
      // Treat empty or placeholder strings as invalid input
      if (trimmed.length === 0 || trimmed === 'null' || trimmed === 'undefined') {
        return res.status(400).json(createErrorResponse(400, 'Invalid request body'));
      }
      bufferData = Buffer.from(body);
    } else {
      return res.status(400).json(createErrorResponse(400, 'Invalid request body'));
    }

    // Try to get the fragment first to make sure it exists and belongs to this user
    const fragment = await Fragment.byId(ownerId, id);
    
    if (!fragment) {
      logger.warn({ id, ownerId }, 'Fragment not found for update');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }

    // Check if the new type is supported
    if (!Fragment.isSupportedType(type)) {
      logger.warn({ id, ownerId, type }, 'Unsupported content type for update');
      return res.status(400).json(createErrorResponse(400, `Unsupported content type: ${type}`));
    }

    // Update the fragment with new data and type
    fragment.type = type;
    await fragment.setData(bufferData);
    await fragment.save();

    logger.info({ id, ownerId, type, size: bufferData.length }, 'Fragment updated successfully');

    // Return success response with updated fragment wrapped under data.fragment
    return res.status(200).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.error({ err, id: req.params.id, ownerId: req.user }, 'Error updating fragment');
    return res.status(500).json(createErrorResponse(500, 'Unable to update fragment'));
  }
};
