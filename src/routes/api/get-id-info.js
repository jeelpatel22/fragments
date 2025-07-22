const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    // Step 1: Load fragment metadata by user and id
    const fragment = await Fragment.byId(req.user, req.params.id);

    // Step 2: Load actual fragment data (content)
    const data = await fragment.getData();

    // Step 3: Set correct content type in response
    res.setHeader('Content-Type', fragment.type);

    // Step 4: Send raw data (not metadata)
    res.status(200).send(data);
  } catch (err) {
    logger.warn({ err }, 'Fragment not found or error retrieving info');
    res.status(404).json(createErrorResponse(404, 'Fragment not found'));
  }
};
