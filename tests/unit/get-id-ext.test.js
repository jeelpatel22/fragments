const request = require('supertest');
const app = require('../../src/app');
const { Fragment } = require('../../src/model/fragment');

// Mock Fragment.byId and getData for testing
jest.mock('../../src/model/fragment');

describe('GET /fragments/:id.ext', () => {
  let mockFragment;
  let mockData;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create mock fragment
    mockFragment = {
      id: 'test-id',
      ownerId: 'test-user',
      type: 'text/plain',
      isText: true,
      getData: jest.fn()
    };
    
    mockData = Buffer.from('Hello World');
    mockFragment.getData.mockResolvedValue(mockData);
    
    // Mock Fragment.byId
    Fragment.byId.mockResolvedValue(mockFragment);
  });

  describe('Authentication', () => {
    test('unauthenticated requests are denied', () => {
      return request(app).get('/v1/fragments/test-id.txt').expect(401);
    });

    test('incorrect credentials are denied', () => {
      return request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('wrong@email.com', 'incorrect')
        .expect(401);
    });
  });

  describe('Basic functionality', () => {
    test('returns 404 when fragment not found', async () => {
      Fragment.byId.mockRejectedValue(new Error('Fragment not found'));
      
      const res = await request(app)
        .get('/v1/fragments/nonexistent-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(404);
      expect(res.body.status).toBe('error');
      expect(res.body.error.message).toBe('Fragment not found');
    });

    test('returns 404 when fragment.getData fails', async () => {
      mockFragment.getData.mockRejectedValue(new Error('Data access failed'));
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(404);
      expect(res.body.status).toBe('error');
    });
  });

  describe('No extension requests', () => {
    test('returns raw data when no extension is provided', async () => {
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain');
      expect(res.text).toBe('Hello World');
    });
  });

  describe('Markdown to HTML conversion', () => {
    test('converts markdown to HTML when .html extension is requested', async () => {
      mockFragment.type = 'text/markdown';
      mockFragment.isText = true;
      mockData = Buffer.from('# Hello World\n\nThis is **markdown**');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.html')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8');
      expect(res.text).toContain('<h1>Hello World</h1>');
      expect(res.text).toContain('<strong>markdown</strong>');
    });

    test('handles markdown conversion errors gracefully', async () => {
      mockFragment.type = 'text/markdown';
      mockFragment.isText = true;
      mockData = Buffer.from('Invalid markdown with <script>alert("xss")</script>');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.html')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8');
      // Should escape HTML in markdown
      expect(res.text).toContain('&lt;script&gt;');
    });
  });

  describe('Unsupported conversions', () => {
    test('returns 415 for unsupported text type conversions', async () => {
      mockFragment.type = 'text/plain';
      mockFragment.isText = true;
      
      const res = await request(app)
        .get('/v1/fragments/test-id.pdf')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(415);
      expect(res.body.status).toBe('error');
      expect(res.body.error.code).toBe(415);
      expect(res.body.error.message).toBe('Unsupported conversion type for this fragment');
    });

    test('returns 415 for unsupported image type conversions', async () => {
      mockFragment.type = 'image/png';
      mockFragment.isText = false;
      
      const res = await request(app)
        .get('/v1/fragments/test-id.bmp')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(415);
      expect(res.body.status).toBe('error');
      expect(res.body.error.code).toBe(415);
    });

    test('returns 415 for unsupported application type conversions', async () => {
      mockFragment.type = 'application/json';
      mockFragment.isText = true;
      
      const res = await request(app)
        .get('/v1/fragments/test-id.xml')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(415);
      expect(res.body.status).toBe('error');
      expect(res.body.error.code).toBe(415);
    });
  });

  describe('Edge cases', () => {
    test('handles empty data buffer', async () => {
      mockData = Buffer.from('');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.text).toBe('');
    });

    test('handles large data buffer', async () => {
      const largeData = Buffer.alloc(1024 * 1024, 'A'); // 1MB
      mockFragment.getData.mockResolvedValue(largeData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.text.length).toBe(1048576); // Check actual data length instead of header
    });

    test('handles special characters in fragment type', async () => {
      mockFragment.type = 'text/plain; charset=utf-8';
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
    });
  });

  describe('Error handling', () => {
    test('handles Fragment.byId throwing non-Error objects', async () => {
      Fragment.byId.mockRejectedValue('String error');
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(404);
      expect(res.body.status).toBe('error');
    });

    test('handles getData throwing non-Error objects', async () => {
      mockFragment.getData.mockRejectedValue('Data error');
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(404);
      expect(res.body.status).toBe('error');
    });
  });

  describe('Additional coverage tests', () => {
    test('handles different text types without extension', async () => {
      mockFragment.type = 'text/html';
      mockFragment.isText = true;
      mockData = Buffer.from('<h1>Hello</h1>');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html');
      expect(res.text).toBe('<h1>Hello</h1>');
    });

    test('handles application/json type without extension', async () => {
      mockFragment.type = 'application/json';
      mockFragment.isText = true;
      mockData = Buffer.from('{"key": "value"}');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('application/json');
      expect(res.text).toBe('{"key": "value"}');
    });

    test('handles image type without extension', async () => {
      mockFragment.type = 'image/png';
      mockFragment.isText = false;
      mockData = Buffer.from('fake-png-data');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('image/png');
      expect(res.body).toEqual(mockData);
    });

    test('handles CSV type without extension', async () => {
      mockFragment.type = 'text/csv';
      mockFragment.isText = true;
      mockData = Buffer.from('name,age\nJohn,30');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/csv');
      expect(res.text).toBe('name,age\nJohn,30');
    });
  });

  // Additional tests to improve coverage
  describe('Extended coverage tests', () => {
    test('handles markdown to text conversion', async () => {
      mockFragment.type = 'text/markdown';
      mockFragment.isText = true;
      mockData = Buffer.from('# Hello World');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
      expect(res.text).toBe('# Hello World');
    });

    test('handles HTML to text conversion', async () => {
      mockFragment.type = 'text/html';
      mockFragment.isText = true;
      mockData = Buffer.from('<h1>Hello</h1>');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
      expect(res.text).toBe('Hello');
    });

    test('handles JSON to text conversion', async () => {
      mockFragment.type = 'application/json';
      mockFragment.isText = true;
      mockData = Buffer.from('{"key": "value"}');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
      expect(res.text).toContain('"key"');
      expect(res.text).toContain('"value"');
    });

    test('handles YAML to text conversion', async () => {
      mockFragment.type = 'application/yaml';
      mockFragment.isText = true;
      mockData = Buffer.from('key: value');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
      expect(res.text).toBe('key: value');
    });

    test('handles CSV to text conversion', async () => {
      mockFragment.type = 'text/csv';
      mockFragment.isText = true;
      mockData = Buffer.from('name,age\nJohn,30');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.txt')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
      expect(res.text).toBe('name,age\nJohn,30');
    });

    test('handles plain text to HTML conversion', async () => {
      mockFragment.type = 'text/plain';
      mockFragment.isText = true;
      mockData = Buffer.from('Hello World');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.html')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8');
      expect(res.text).toContain('<pre>Hello World</pre>');
    });

    test('handles plain text to markdown conversion', async () => {
      mockFragment.type = 'text/plain';
      mockFragment.isText = true;
      mockData = Buffer.from('Hello World');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.md')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(res.text).toContain('```');
      expect(res.text).toContain('Hello World');
    });

    test('handles plain text to CSV conversion', async () => {
      mockFragment.type = 'text/plain';
      mockFragment.isText = true;
      mockData = Buffer.from('Hello World');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.csv')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
      expect(res.text).toContain('content');
      expect(res.text).toContain('"Hello World"');
    });

    test('handles HTML to markdown conversion', async () => {
      mockFragment.type = 'text/html';
      mockFragment.isText = true;
      mockData = Buffer.from('<h1>Hello</h1>');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.md')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(res.text).toContain('```html');
    });

    test('handles HTML to CSV conversion', async () => {
      mockFragment.type = 'text/html';
      mockFragment.isText = true;
      mockData = Buffer.from('<h1>Hello</h1>');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.csv')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
      expect(res.text).toContain('content');
    });

    test('handles JSON to HTML conversion', async () => {
      mockFragment.type = 'application/json';
      mockFragment.isText = true;
      mockData = Buffer.from('{"key": "value"}');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.html')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8');
      expect(res.text).toContain('<pre>');
    });

    test('handles JSON to markdown conversion', async () => {
      mockFragment.type = 'application/json';
      mockFragment.isText = true;
      mockData = Buffer.from('{"key": "value"}');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.md')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(res.text).toContain('```json');
    });

    test('handles YAML to HTML conversion', async () => {
      mockFragment.type = 'application/yaml';
      mockFragment.isText = true;
      mockData = Buffer.from('key: value');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.html')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8');
      expect(res.text).toContain('<pre>');
    });

    test('handles YAML to markdown conversion', async () => {
      mockFragment.type = 'application/yaml';
      mockFragment.isText = true;
      mockData = Buffer.from('key: value');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.md')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(res.text).toContain('```yaml');
    });

    test('handles CSV to HTML conversion', async () => {
      mockFragment.type = 'text/csv';
      mockFragment.isText = true;
      mockData = Buffer.from('name,age\nJohn,30');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.html')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/html; charset=utf-8');
      expect(res.text).toContain('<table');
      expect(res.text).toContain('<th>name</th>');
      expect(res.text).toContain('<td>John</td>');
    });

    test('handles CSV to markdown conversion', async () => {
      mockFragment.type = 'text/csv';
      mockFragment.isText = true;
      mockData = Buffer.from('name,age\nJohn,30');
      mockFragment.getData.mockResolvedValue(mockData);
      
      const res = await request(app)
        .get('/v1/fragments/test-id.md')
        .auth('user1@email.com', 'Test123!');
      
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(res.text).toContain('| name | age |');
      expect(res.text).toContain('| --- | --- |');
      expect(res.text).toContain('| John | 30 |');
    });
  });
});
