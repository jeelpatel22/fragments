const { Fragment } = require('../../model/fragment');
const { createErrorResponse } = require('../../response');
const MarkdownIt = require('markdown-it');
const md = new MarkdownIt();
const YAML = require('yaml');
const sharp = require('sharp');
const logger = require('../../logger');

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '');
}

function csvToJson(csv) {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length === 0) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).filter((l) => l.trim().length > 0);
  return rows.map((line) => {
    const cols = line.split(',');
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (cols[i] ?? '').trim();
    });
    return obj;
  });
}

module.exports = async (req, res) => {
  try {
    logger.debug({ params: req.params, user: req.user, url: req.url, path: req.path }, 'GET request received');

    const fragment = await Fragment.byId(req.user, req.params.id);
    if (!fragment) {
      logger.warn({ id: req.params.id, user: req.user }, 'Fragment not found');
      return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
    }

    const data = await fragment.getData();
    const sourceType = fragment.type.split(';')[0];
    const ext = req.params.ext;

    logger.debug({ 
      fragmentType: fragment.type, 
      sourceType: sourceType,
      dataLength: data.length, 
      hasExt: !!ext, 
      ext: ext,
      params: req.params,
      url: req.url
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
      // gif output not supported
    };
    

    
    logger.debug({ 
      ext: ext, 
      extLower: ext.toLowerCase(), 
      targetByExt: targetByExt,
      foundTarget: targetByExt[ext.toLowerCase()]
    }, 'Extension mapping check');
    
    const targetType = targetByExt[ext.toLowerCase()];
    if (!targetType) {
      logger.debug({ ext, targetByExt }, 'Unsupported conversion, returning 415');
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    const sourceText = data.toString();

    // Text/plain conversions - allow more flexible conversions
    if (sourceType === 'text/plain') {
      if (ext === 'txt' || ext === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'html') {
        // Convert plain text to HTML by wrapping in appropriate tags
        const htmlContent = `<html><body><pre>${sourceText}</pre></body></html>`;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(htmlContent);
      }
      if (ext === 'md') {
        // Convert plain text to markdown (treat as code block)
        const markdownContent = `\`\`\`\n${sourceText}\n\`\`\``;
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(markdownContent);
      }
      if (ext === 'json') {
        // Convert plain text to JSON by wrapping in quotes
        const jsonContent = JSON.stringify(sourceText);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).send(jsonContent);
      }
      if (ext === 'csv') {
        // Convert plain text to CSV by treating as single column
        const csvContent = `content\n"${sourceText.replace(/"/g, '""')}"`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        return res.status(200).send(csvContent);
      }
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // Markdown conversions
    if (sourceType === 'text/markdown') {
      if (ext === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(md.render(sourceText));
      }
      if (ext === 'txt' || ext === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'md') {
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      
      if (ext === 'csv') {
        // Convert markdown to CSV (treat as single column)
        const csvContent = `content\n"${sourceText.replace(/"/g, '""')}"`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        return res.status(200).send(csvContent);
      }
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // HTML conversions
    if (sourceType === 'text/html') {
      if (ext === 'txt' || ext === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.status(200).send(stripHtml(sourceText));
      }
      if (ext === 'html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'md') {
        // Convert HTML to markdown (basic conversion)
        const markdownContent = `\`\`\`html\n${sourceText}\n\`\`\``;
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(markdownContent);
      }
      if (ext === 'json') {
        // Convert HTML to JSON by wrapping in quotes
        const jsonContent = JSON.stringify(sourceText);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).send(jsonContent);
      }
      if (ext === 'csv') {
        // Convert HTML to CSV (treat as single column)
        const csvContent = `content\n"${sourceText.replace(/"/g, '""')}"`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        return res.status(200).send(csvContent);
      }
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // JSON conversions
    if (sourceType === 'application/json') {
      let obj;
      try {
        obj = JSON.parse(sourceText);
      } catch (e) {
        logger.warn({ e }, 'Invalid JSON data');
        return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
      }
      if (ext === 'yaml' || ext === 'yml') {
        res.setHeader('Content-Type', 'application/yaml; charset=utf-8');
        return res.status(200).send(YAML.stringify(obj));
      }
      if (ext === 'txt' || ext === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.status(200).send(JSON.stringify(obj, null, 2));
      }
      if (ext === 'json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).send(JSON.stringify(obj));
      }
      if (ext === 'html') {
        // Convert JSON to HTML with pretty formatting
        const htmlContent = `<html><body><pre>${JSON.stringify(obj, null, 2)}</pre></body></html>`;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(htmlContent);
      }
      if (ext === 'md') {
        // Convert JSON to markdown code block
        const markdownContent = `\`\`\`json\n${JSON.stringify(obj, null, 2)}\n\`\`\``;
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(markdownContent);
      }
      if (ext === 'csv') {
        // Convert JSON array to CSV
        if (Array.isArray(obj) && obj.length > 0) {
          const headers = Object.keys(obj[0]);
          let csvContent = headers.join(',') + '\n';
          obj.forEach(item => {
            const row = headers.map(h => `"${String(item[h] || '').replace(/"/g, '""')}"`);
            csvContent += row.join(',') + '\n';
          });
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          return res.status(200).send(csvContent);
        } else {
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          return res.status(200).send('data\n"Not a valid array"');
        }
      }
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // YAML conversions
    if (sourceType === 'application/yaml') {
      let obj;
      try {
        obj = YAML.parse(sourceText);
      } catch (e) {
        logger.warn({ e }, 'Invalid YAML data');
        return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
      }
      if (ext === 'json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).send(JSON.stringify(obj));
      }
      if (ext === 'txt' || ext === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'yaml' || ext === 'yml') {
        res.setHeader('Content-Type', 'application/yaml; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'html') {
        // Convert YAML to HTML with pretty formatting
        const htmlContent = `<html><body><pre>${sourceText}</pre></body></html>`;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(htmlContent);
      }
      if (ext === 'md') {
        // Convert YAML to markdown code block
        const markdownContent = `\`\`\`yaml\n${sourceText}\n\`\`\``;
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(markdownContent);
      }
      if (ext === 'csv') {
        // Convert YAML to CSV (treat as single column)
        const csvContent = `content\n"${sourceText.replace(/"/g, '""')}"`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        return res.status(200).send(csvContent);
      }
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // CSV conversions
    if (sourceType === 'text/csv') {
      if (ext === 'json') {
        const arr = csvToJson(sourceText);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.status(200).send(JSON.stringify(arr));
      }
      if (ext === 'txt' || ext === 'text') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        return res.status(200).send(sourceText);
      }
      if (ext === 'html') {
        // Convert CSV to HTML table
        const lines = sourceText.trim().split(/\r?\n/);
        if (lines.length === 0) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return res.status(200).send('<html><body><p>Empty CSV</p></body></html>');
        }
        const headers = lines[0].split(',').map((h) => h.trim());
        const rows = lines.slice(1).filter((l) => l.trim().length > 0);
        
        let htmlTable = '<html><body><table border="1">';
        htmlTable += '<thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead>';
        htmlTable += '<tbody>';
        rows.forEach(row => {
          const cols = row.split(',').map(c => c.trim());
          htmlTable += '<tr>' + cols.map(c => `<td>${c}</td>`).join('') + '</tr>';
        });
        htmlTable += '</tbody></table></body></html>';
        
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(htmlTable);
      }
      if (ext === 'md') {
        // Convert CSV to markdown table
        const lines = sourceText.trim().split(/\r?\n/);
        if (lines.length === 0) {
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
          return res.status(200).send('Empty CSV');
        }
        const headers = lines[0].split(',').map((h) => h.trim());
        const rows = lines.slice(1).filter((l) => l.trim().length > 0);
        
        let markdownTable = '| ' + headers.join(' | ') + ' |\n';
        markdownTable += '| ' + headers.map(() => '---').join(' | ') + ' |\n';
        rows.forEach(row => {
          const cols = row.split(',').map(c => c.trim());
          markdownTable += '| ' + cols.join(' | ') + ' |\n';
        });
        
        res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
        return res.status(200).send(markdownTable);
      }
      return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
    }

    // Image conversions via sharp
    if (sourceType.startsWith('image/')) {
      const target = ext.toLowerCase();
      const formatMap = {
        png: { contentType: 'image/png', fn: (img) => img.png() },
        jpg: { contentType: 'image/jpeg', fn: (img) => img.jpeg() },
        jpeg: { contentType: 'image/jpeg', fn: (img) => img.jpeg() },
        webp: { contentType: 'image/webp', fn: (img) => img.webp() },
        avif: { contentType: 'image/avif', fn: (img) => img.avif() },
      };
      const targetCfg = formatMap[target];
      if (!targetCfg) {
        return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
      }
      try {
        const img = sharp(data);
        const outBuffer = await targetCfg.fn(img).toBuffer();
        res.setHeader('Content-Type', targetCfg.contentType);
        return res.status(200).send(outBuffer);
      } catch (e) {
        logger.error({ e }, 'Image conversion failed');
        return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
      }
    }

    logger.debug('Unsupported conversion, returning 415');
    return res.status(415).json(createErrorResponse(415, 'Unsupported conversion type for this fragment'));
  } catch (err) {
    logger.error({ err, params: req.params }, 'Error in get-id-ext');
    return res.status(404).json(createErrorResponse(404, 'Fragment not found'));
  }
};
