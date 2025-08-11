const http = require('http');

// Test the application endpoints
async function testApp() {
  console.log('Testing application endpoints...');
  
  // Test health check
  try {
    const healthResponse = await makeRequest('GET', '/v1/health');
    console.log('Health check response:', healthResponse);
  } catch (error) {
    console.error('Health check failed:', error.message);
  }
  
  // Test fragments endpoint (should return 401 without auth)
  try {
    const fragmentsResponse = await makeRequest('GET', '/v1/fragments');
    console.log('Fragments response (no auth):', fragmentsResponse);
  } catch (error) {
    console.error('Fragments endpoint (no auth) failed:', error.message);
  }
  
  // Test fragments endpoint with auth
  try {
    const fragmentsResponse = await makeRequest('GET', '/v1/fragments', {
      'Authorization': 'Basic ' + Buffer.from('user1@email.com:Test123!').toString('base64')
    });
    console.log('Fragments response (with auth):', fragmentsResponse);
  } catch (error) {
    console.error('Fragments endpoint (with auth) failed:', error.message);
  }
}

function makeRequest(method, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8080,
      path: path,
      method: method,
      headers: headers
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.end();
  });
}

testApp().catch(console.error);


