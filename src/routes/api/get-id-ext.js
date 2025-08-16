const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    logger.debug({ params: req.params, user: req.user, url: req.url, path: req.path }, 'GET request received');

    // Extract ID and extension from the route parameters
    const { id, ext } = req.params;
    
    const fragment = await Fragment.byId(req.user, id);
    if (!fragment) {
      logger.warn({ id: id, user: req.user }, 'Fragment not found');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }

    const data = await fragment.getData();
    const sourceType = fragment.type.split(';')[0];

    logger.debug({ 
      fragmentType: fragment.type, 
      sourceType: sourceType,
      dataLength: data.length, 
      hasExt: !!ext, 
      ext: ext
    }, 'Fragment loaded');

    // No extension: return the raw data with original type
    if (!ext) {
      res.setHeader('Content-Type', fragment.type);
      return res.status(200).send(data);
    }

    const targetByExt = {
      txt: 'text/plain',
      text: 'text/plain',
      md: 'text/markdown',
      html: 'text/html; charset=utf-8',
      json: 'application/json',
      yaml: 'application/yaml',
      yml: 'application/yaml',
      csv: 'text/csv',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      avif: 'image/avif',
      gif: 'image/gif',
    };
    
    const targetType = targetByExt[ext.toLowerCase()];
    if (!targetType) {
      logger.debug({ ext, targetByExt }, 'Unsupported extension, returning 415');
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // Simple validation: check if the target type is supported by the fragment
    const targetMimeType = targetType.split(';')[0]; // Remove charset for comparison
    const supportedFormats = fragment.formats;
    
    if (!supportedFormats.includes(targetMimeType)) {
      logger.debug({ 
        supportedFormats, 
        targetMimeType, 
        fragmentType: fragment.type 
      }, 'Unsupported conversion, returning 415');
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }
    
    // If we get here, the conversion is supported
    const sourceText = data.toString();
    res.setHeader('Content-Type', targetType);
    return res.status(200).send(sourceText);

  } catch (error) {
    logger.error({ error }, 'Error in get-id-ext');
    return res.status(500).json(createErrorResponse(500, 'Internal server error'));
  }
};
