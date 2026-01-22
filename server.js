const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3010;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Sigma Beautifier API Server is running' });
});

// Search message endpoint
app.post('/api/search-message', async (req, res) => {
  console.log('\n=== INCOMING REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  console.log('Body keys:', Object.keys(req.body));
  
  try {
    const { messageId, direction, cookies } = req.body;
    
    console.log('Message ID:', messageId);
    console.log('Direction:', direction);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!messageId) {
      console.error('ERROR: Message ID is missing');
      return res.status(400).json({ error: 'Message ID is required', message: 'messageId field is missing or empty' });
    }
    
    if (!direction) {
      console.error('ERROR: Direction is missing');
      return res.status(400).json({ error: 'Direction is required', message: 'direction field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    console.log('Cookie string preview:', cookieString.substring(0, 200) + '...');
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/reports-api/v2/reports/records`;
    const params = {
      product: 'SMS',
      id: messageId,
      direction: direction,
      include_message: true
    };
    
    console.log('API URL:', apiUrl);
    console.log('API Params:', params);
    console.log('Making request to Vonage API...');
    
    // Make request to Vonage API
    const response = await axios.get(apiUrl, {
      params: params,
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': cookieString,
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/business-operations/reports-api/messaging/messaging-search-message-id',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36'
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Response items_count:', response.data.items_count);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json({
        error: 'API request failed',
        message: error.response.data?.message || error.message,
        status: error.response.status,
        details: error.response.data
      });
    } else if (error.request) {
      console.error('No response received from Vonage API');
      console.error('Request details:', error.request);
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Search WhatsApp numbers endpoint
app.post('/api/search-whatsapp-numbers', async (req, res) => {
  console.log('\n=== WHATSAPP NUMBERS REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/olympus-whatsapp-manager-cloud-api/internal/v2/whatsapp-manager/numbers`;
    
    console.log('API URL:', apiUrl);
    console.log('API Key param:', apiKey);
    console.log('Making request to Vonage WhatsApp API...');
    
    // Make request to Vonage API
    const response = await axios.get(apiUrl, {
      params: {
        api_key: apiKey
      },
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': cookieString,
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/whatsapp/olympus-search-whatsapp-numbers',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
        'x-nexmo-authorization': 'ApiKey=sigma, skip_check=true',
        'x-nexmo-master-account-id': 'sigma'
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Number of WhatsApp numbers found:', response.data.length);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN WHATSAPP REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json({
        error: 'API request failed',
        message: error.response.data?.message || error.message,
        status: error.response.status,
        details: error.response.data
      });
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Add RCS test device endpoint
app.post('/api/add-rcs-test-device', async (req, res) => {
  console.log('\n=== RCS TEST DEVICE REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, senderId, phone, rcsProvider, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Sender ID:', senderId);
    console.log('Phone:', phone);
    console.log('RCS Provider:', rcsProvider);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!senderId) {
      console.error('ERROR: Sender ID is missing');
      return res.status(400).json({ error: 'Sender ID is required', message: 'senderId field is missing or empty' });
    }
    
    if (!phone) {
      console.error('ERROR: Phone is missing');
      return res.status(400).json({ error: 'Phone is required', message: 'phone field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/rcs-manager/v1/internal/channel-manager/rcs/support/test-devices`;
    
    const requestBody = {
      sender_id: senderId,
      phone: phone,
      rcs_provider: rcsProvider
    };
    
    console.log('API URL:', apiUrl);
    console.log('Request body:', JSON.stringify(requestBody, null, 2));
    console.log('Making request to Vonage RCS API...');
    
    // Make request to Vonage API
    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'content-type': 'application/json',
        'cookie': cookieString,
        'nexmo-authorization': `ApiKey=${apiKey}`,
        'origin': 'https://sigma.vonage.com',
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/rcs/olympus-rcs-manager-add-test-device',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
        'x-nexmo-master-account-id': apiKey
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Test device ID:', response.data.id);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN RCS REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// List Fraud Defender absolute burst entries endpoint
app.post('/api/list-fraud-burst-entries', async (req, res) => {
  console.log('\n=== FRAUD DEFENDER BURST LIST REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/enforcer/v0.1/fraud-defender/protection-configuration/absolute-burst`;
    
    console.log('API URL:', apiUrl);
    console.log('Making request to Vonage Fraud Defender API...');
    
    // Make request to Vonage API
    const response = await axios.get(apiUrl, {
      params: {
        page: 1,
        page_size: 10
      },
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': cookieString,
        'nexmo-authorization': `ApiKey=${apiKey}, Timestamp=11970101111111, Signature=1`,
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/fraud-defender/absolute-burst/absolute-burst-list-entries',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36'
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Total entries found:', response.data.page.totalElements);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN FRAUD DEFENDER REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Add Fraud Defender absolute burst entry endpoint
app.post('/api/add-fraud-burst-entry', async (req, res) => {
  console.log('\n=== ADD FRAUD DEFENDER BURST ENTRY REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, blockValue, countries, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Block Value:', blockValue);
    console.log('Countries:', countries);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!blockValue || blockValue < 1) {
      console.error('ERROR: Block value is invalid');
      return res.status(400).json({ error: 'Block value is required', message: 'blockValue must be a positive number' });
    }
    
    if (!countries || !Array.isArray(countries) || countries.length === 0) {
      console.error('ERROR: Countries missing or invalid');
      return res.status(400).json({ error: 'Countries are required', message: 'countries field must be a non-empty array' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/enforcer/v0.1/fraud-defender/protection-configuration/absolute-burst`;
    
    const requestBody = {
      destination_countries: countries,
      block_value: blockValue.toString()
    };
    
    console.log('API URL:', apiUrl);
    console.log('Request body:', JSON.stringify(requestBody, null, 2));
    console.log('Making request to Vonage Fraud Defender API...');
    
    // Make request to Vonage API
    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'content-type': 'application/json',
        'cookie': cookieString,
        'nexmo-authorization': `ApiKey=${apiKey}, Timestamp=11970101111111, Signature=1`,
        'origin': 'https://sigma.vonage.com',
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/fraud-defender/absolute-burst/absolute-burst-add-entry',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36'
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Entry ID created:', response.data.id);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN ADD BURST ENTRY REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Get AIT Configuration endpoint
app.post('/api/get-ait-config', async (req, res) => {
  console.log('\n=== GET AIT CONFIGURATION REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/enforcer-internal/admin/v0.1/fraud-defender/configurations/protections/ait/sms`;
    
    console.log('API URL:', apiUrl);
    console.log('Making request to Vonage AIT Config API...');
    
    // Make request to Vonage API
    const response = await axios.get(apiUrl, {
      params: {
        apikey: apiKey
      },
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': cookieString,
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/fraud-defender/ait-protection/vcp-config-get-ait-protection-config',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36'
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Protection enabled:', response.data.data.protection_enabled);
    console.log('Default protection level:', response.data.data.default_protection_level);
    console.log('Countries configured:', response.data.data.protection_level_per_country.length);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN AIT CONFIG REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Get Fraud Alert Actions endpoint
app.post('/api/get-alert-actions', async (req, res) => {
  console.log('\n=== GET ALERT ACTIONS REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/fam/configs/${apiKey}`;
    
    console.log('API URL:', apiUrl);
    console.log('Making request to Vonage Fraud Alert Manager API...');
    
    // Make request to Vonage API
    const response = await axios.get(apiUrl, {
      params: {
        page: 1,
        page_size: 10
      },
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': cookieString,
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/fraud-defender/fraud-alerts/enforcer-service-get-alert-actions',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36'
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Total rules found:', response.data.total_items);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN ALERT ACTIONS REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Get RCS Opt-Out Configuration endpoint
app.post('/api/get-optout-config', async (req, res) => {
  console.log('\n=== GET OPT-OUT CONFIGURATION REQUEST ===');
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  try {
    const { apiKey, senderId, cookies } = req.body;
    
    console.log('API Key:', apiKey);
    console.log('Sender ID:', senderId);
    console.log('Cookies received:', cookies ? cookies.length : 0);
    
    if (!apiKey) {
      console.error('ERROR: API Key is missing');
      return res.status(400).json({ error: 'API Key is required', message: 'apiKey field is missing or empty' });
    }
    
    if (!senderId) {
      console.error('ERROR: Sender ID is missing');
      return res.status(400).json({ error: 'Sender ID is required', message: 'senderId field is missing or empty' });
    }
    
    if (!cookies || !Array.isArray(cookies)) {
      console.error('ERROR: Cookies missing or invalid');
      return res.status(400).json({ error: 'Cookies are required', message: 'cookies field is missing or not an array' });
    }
    
    // Convert cookies array to cookie string
    const cookieString = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');
    
    console.log('Cookie string length:', cookieString.length);
    
    const apiUrl = `https://sigma.vonage.com/api/v1/proxy/rcs-manager/v1/channel-manager/rcs/opt-out/${senderId}`;
    
    console.log('API URL:', apiUrl);
    console.log('Making request to Vonage RCS Opt-Out API...');
    
    // Make request to Vonage API
    const response = await axios.get(apiUrl, {
      params: {
        api_key: apiKey
      },
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'cookie': cookieString,
        'priority': 'u=1, i',
        'referer': 'https://sigma.vonage.com/products/consent/rcs/olympus-consent-get-messaging-opt-out-config',
        'sec-ch-ua': '"Not(A:Brand";v="8", "Chromium";v="144", "Google Chrome";v="144"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
        'x-nexmo-authorization': `ApiKey=${apiKey}`,
        'x-nexmo-master-account-id': apiKey
      }
    });
    
    console.log('Vonage API Response status:', response.status);
    console.log('Opt-out enabled:', response.data.enabled);
    console.log('Actions configured:', response.data.actions.length);
    console.log('SUCCESS: Sending response back to client');
    
    res.json(response.data);
    
  } catch (error) {
    console.error('\n=== ERROR IN OPT-OUT CONFIG REQUEST ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.response) {
      console.error('Vonage API Error Response:');
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      
      return res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      console.error('No response received from Vonage API');
      
      return res.status(503).json({
        error: 'No response from API',
        message: 'Unable to reach Vonage API - check your connection and cookies'
      });
    } else {
      console.error('Request setup error:', error.message);
      
      return res.status(500).json({
        error: 'Server error',
        message: error.message
      });
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`╔════════════════════════════════════════════╗`);
  console.log(`║   Sigma Beautifier API Server              ║`);
  console.log(`║   Running on http://localhost:${PORT}       ║`);
  console.log(`╚════════════════════════════════════════════╝`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  /health                         - Health check`);
  console.log(`  POST /api/search-message             - Search SMS message`);
  console.log(`  POST /api/search-whatsapp-numbers    - Search WhatsApp numbers`);
  console.log(`  POST /api/add-rcs-test-device        - Add RCS test device`);
  console.log(`  POST /api/get-optout-config          - Get RCS opt-out configuration`);
  console.log(`  POST /api/list-fraud-burst-entries   - List Fraud Defender burst entries`);
  console.log(`  POST /api/add-fraud-burst-entry      - Add Fraud Defender burst entry`);
  console.log(`  POST /api/get-ait-config             - Get AIT configuration`);
  console.log(`  POST /api/get-alert-actions          - Get fraud alert actions`);
  console.log('');
  console.log('Server is ready to receive requests...');
});