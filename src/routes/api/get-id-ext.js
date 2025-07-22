const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const MarkdownIt = require('markdown-it'); // Corrected import name
const md = new MarkdownIt(); // Initialized markdown parser

module.exports = async (req, res) => {
  try {
    const fragment = await Fragment.byId(req.user, req.params.id);
    const data = await fragment.getData();

    // Handle conversion of markdown to HTML
    if (fragment.type === 'text/markdown' && req.params.ext === 'html') {
      res.setHeader('Content-Type', 'text/html');
      res.status(200).send(md.render(data.toString()));
    } else {
      res
        .status(415)
        .json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }
  } catch (err) {
    res
      .status(404)
      .json(createErrorResponse(404, 'Fragment not found'));
  }
};
