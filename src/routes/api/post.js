const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    const { headers, body, user } = req;

    if (!headers['content-type']) {
      return res.status(400).json(createErrorResponse(400, 'Missing Content-Type header'));
    }

    const type = headers['content-type'].split(';')[0]; // handle `text/plain; charset=utf-8`
    let bufferData;

    // Convert request body into buffer
    if (Buffer.isBuffer(body)) {
      bufferData = body;
    } else if (typeof body === 'object') {
      bufferData = Buffer.from(JSON.stringify(body));
    } else if (typeof body === 'string') {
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

    const apiUrl = process.env.API_URL || 'http://localhost:8080';
    res.setHeader('Location', `${apiUrl}/v1/fragments/${fragment.id}`);

    return res.status(201).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.error({ err }, 'Error in POST /fragments');
    return res.status(500).json(createErrorResponse(500, err.message));
  }
};
