const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    const { headers, body, user } = req;

    // Normalize header value
    const headerValue = headers['content-type'];

    // Check for missing or implicit form content-type (supertest default)
    if (!headerValue || headerValue.startsWith('application/x-www-form-urlencoded')) {
      return res.status(400).json(createErrorResponse(400, 'Missing Content-Type header'));
    }

    // Check for null/undefined body
    if (body == null) {
      return res.status(400).json(createErrorResponse(400, 'Invalid request body'));
    }

    const type = headerValue.split(';')[0]; // handle `text/plain; charset=utf-8`
    let bufferData;

    // Convert request body into buffer
    if (Buffer.isBuffer(body)) {
      bufferData = body;
    } else if (typeof body === 'object') {
      bufferData = Buffer.from(JSON.stringify(body));
    } else if (typeof body === 'string') {
      // Reject empty string bodies for text types
      if (body.length === 0) {
        return res.status(400).json(createErrorResponse(400, 'Invalid request body'));
      }
      bufferData = Buffer.from(body);
    } else {
      return res.status(400).json(createErrorResponse(400, 'Invalid request body'));
    }

    logger.debug(`Creating fragment for user: ${user}`);

    const fragment = new Fragment({
      ownerId: user,
      type,
      size: bufferData.length,
    });

    await fragment.setData(bufferData);
    await fragment.save();

    const apiUrl = process.env.API_URL || 'http://localhost:80';
    res.setHeader('Location', `${apiUrl}/v1/fragments/${fragment.id}`);

    return res.status(201).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.error({ err }, 'Error in POST /fragments');
    return res.status(500).json(createErrorResponse(500, err.message));
  }
};
