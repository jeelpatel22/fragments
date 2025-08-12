const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const MarkdownIt = require('markdown-it');
const md = new MarkdownIt();
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    logger.debug({ 
      params: req.params, 
      user: req.user, 
      url: req.url,
      path: req.path 
    }, 'GET request received');
    
    const fragment = await Fragment.byId(req.user, req.params.id);
    if (!fragment) {
      logger.warn({ id: req.params.id, user: req.user }, 'Fragment not found');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }
    
    const data = await fragment.getData();
    
    logger.debug({ 
      fragmentType: fragment.type, 
      dataLength: data.length,
      hasExt: !!req.params.ext,
      ext: req.params.ext 
    }, 'Fragment loaded');

    // If the request is for /fragments/:id (no extension), return the raw data with its original type
    if (!req.params.ext) {
      logger.debug('No extension found, returning raw data');
      res.setHeader('Content-Type', fragment.type);
      res.status(200).send(data);
      return;
    }

    // If the request is for /fragments/:id.html and the fragment is markdown, convert to HTML
    if (fragment.type === 'text/markdown' && req.params.ext === 'html') {
      logger.debug('Converting markdown to HTML');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(200).send(md.render(data.toString()));
      return;
    }

    // If we get here, it's an unsupported conversion
    logger.debug('Unsupported conversion, returning 415');
    res
      .status(415)
      .json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
  } catch (err) {
    logger.error({ err, params: req.params }, 'Error in get-id-ext');
    res
      .status(404)
      .json(createErrorResponse(404, 'Fragment not found'));
  }
};
