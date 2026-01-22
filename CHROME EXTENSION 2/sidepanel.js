// Sigma Beautifier - Side Panel Script

// ========================================
// ENVIRONMENT CONFIGURATION
// ========================================
// Set to 'DEV' or 'PROD'
const ENVIRONMENT = 'PROD';

const API_URLS = {
  DEV: 'http://localhost:3010',
  PROD: 'https://server.com/sigma-expert'
};

const API_BASE_URL = API_URLS[ENVIRONMENT];

console.log(`🚀 Sigma Beautifier - Running in ${ENVIRONMENT} mode`);
console.log(`📡 API Base URL: ${API_BASE_URL}`);
// ========================================

let allCookies = [];
let filteredCookies = [];
let customers = [];
let editingCustomerId = null;

// Load customers from localStorage on startup
function loadCustomers() {
  const stored = localStorage.getItem('sigma_customers');
  if (stored) {
    customers = JSON.parse(stored);
  }
  return customers;
}

// Save customers to localStorage
function saveCustomersToStorage() {
  localStorage.setItem('sigma_customers', JSON.stringify(customers));
}

// Customer Management Functions
function showManageCustomers() {
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('customerView').style.display = 'block';
  displayCustomersList();
  populateCustomerSelect();
}

function displayCustomersList() {
  const container = document.getElementById('customersList');
  
  if (customers.length === 0) {
    container.innerHTML = `
      <div class="empty-customers">
        <div class="empty-customers-icon">👥</div>
        <div class="empty-text">No customers added yet</div>
        <div class="empty-subtext">Add a customer using the form above</div>
      </div>
    `;
    return;
  }
  
  container.innerHTML = customers.map((customer, index) => `
    <div class="customer-item">
      <div class="customer-info">
        <div class="customer-name-display">${escapeHtml(customer.name)}</div>
        <div class="customer-key-display">API Key: ${escapeHtml(customer.apiKey)}</div>
      </div>
      <div class="customer-actions">
        <button class="edit-btn" data-customer-id="${index}">Edit</button>
        <button class="delete-btn" data-customer-id="${index}">Delete</button>
      </div>
    </div>
  `).join('');
  
  // Add event listeners to edit/delete buttons
  container.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.getAttribute('data-customer-id'));
      editCustomer(id);
    });
  });
  
  container.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.getAttribute('data-customer-id'));
      deleteCustomer(id);
    });
  });
}

function saveCustomer() {
  const apiKey = document.getElementById('customerApiKey').value.trim();
  const name = document.getElementById('customerName').value.trim();
  
  if (!apiKey) {
    showCustomerStatus('Please enter an API key', 'error');
    return;
  }
  
  if (!name) {
    showCustomerStatus('Please enter a customer name', 'error');
    return;
  }
  
  if (editingCustomerId !== null) {
    // Update existing customer
    customers[editingCustomerId] = { apiKey, name };
    editingCustomerId = null;
    document.getElementById('saveCustomerBtn').textContent = 'Save Customer';
    showCustomerStatus('Customer updated successfully!', 'success');
  } else {
    // Add new customer
    customers.push({ apiKey, name });
    showCustomerStatus('Customer added successfully!', 'success');
  }
  
  saveCustomersToStorage();
  displayCustomersList();
  populateCustomerSelect();
  
  // Clear form
  document.getElementById('customerApiKey').value = '';
  document.getElementById('customerName').value = '';
  
  setTimeout(() => hideCustomerStatus(), 2000);
}

function editCustomer(id) {
  const customer = customers[id];
  document.getElementById('customerApiKey').value = customer.apiKey;
  document.getElementById('customerName').value = customer.name;
  document.getElementById('saveCustomerBtn').textContent = 'Update Customer';
  editingCustomerId = id;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteCustomer(id) {
  if (confirm(`Delete customer "${customers[id].name}"?`)) {
    customers.splice(id, 1);
    saveCustomersToStorage();
    displayCustomersList();
    populateCustomerSelect();
    showCustomerStatus('Customer deleted', 'success');
    setTimeout(() => hideCustomerStatus(), 2000);
  }
}

function populateCustomerSelect() {
  const select = document.getElementById('customerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

function showCustomerStatus(message, type) {
  const statusEl = document.getElementById('customerStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideCustomerStatus() {
  const statusEl = document.getElementById('customerStatus');
  statusEl.className = 'search-status';
}

// WhatsApp Functions
function showSearchNumbers() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('whatsappView').style.display = 'block';
  populateCustomerSelect();
}

async function searchWhatsappNumbers() {
  const apiKey = document.getElementById('customerSelect').value;
  
  if (!apiKey) {
    showWhatsappStatus('Please select a customer', 'error');
    return;
  }
  
  showWhatsappStatus('Searching WhatsApp numbers...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== WHATSAPP SEARCH DEBUG ===');
    console.log('API Key:', apiKey);
    console.log('Essential cookies:', cookies.length);
    
    const response = await fetch(`${API_BASE_URL}/api/search-whatsapp-numbers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      throw new Error(errorData.message || errorData.error || 'Search failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('WhatsApp numbers found:', data.length);
    
    if (data.length === 0) {
      showWhatsappStatus('No WhatsApp numbers found', 'error');
      return;
    }
    
    showWhatsappStatus(`Found ${data.length} WhatsApp number(s)`, 'success');
    displayWhatsappResults(data);
    
  } catch (error) {
    console.error('WhatsApp search error:', error);
    showWhatsappStatus(`Error: ${error.message}`, 'error');
  }
}

function displayWhatsappResults(numbers) {
  const container = document.getElementById('whatsappResultsContainer');
  container.style.display = 'block';
  
  container.innerHTML = numbers.map(number => {
    const stateClass = number.state.toLowerCase();
    
    return `
      <div class="whatsapp-number-card">
        <div class="number-header">
          <div class="phone-number">+${escapeHtml(number.phone_number)}</div>
          <div class="state-badge ${stateClass}">${escapeHtml(number.state)}</div>
        </div>
        
        <div class="result-grid">
          <div class="result-field">
            <div class="field-label">Name</div>
            <div class="field-value highlight">${escapeHtml(number.name)}</div>
          </div>
          
          <div class="result-field">
            <div class="field-label">API Key</div>
            <div class="field-value">${escapeHtml(number.api_key)}</div>
          </div>
          
          <div class="result-field">
            <div class="field-label">WABA Name</div>
            <div class="field-value">${escapeHtml(number.waba_name)}</div>
          </div>
          
          <div class="result-field">
            <div class="field-label">Currency</div>
            <div class="field-value">${escapeHtml(number.waba_currency)}</div>
          </div>
          
          <div class="result-field">
            <div class="field-label">Created At</div>
            <div class="field-value">${escapeHtml(number.created_at)}</div>
          </div>
          
          <div class="result-field">
            <div class="field-label">Updated At</div>
            <div class="field-value">${escapeHtml(number.updated_at)}</div>
          </div>
          
          <div class="result-field full-width">
            <div class="field-label">WABA ID</div>
            <div class="field-value">${escapeHtml(number.waba_id)}</div>
          </div>
          
          <div class="result-field full-width">
            <div class="field-label">Master API Key</div>
            <div class="field-value">${escapeHtml(number.master_api_key)}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showWhatsappStatus(message, type) {
  const statusEl = document.getElementById('whatsappStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideWhatsappStatus() {
  const statusEl = document.getElementById('whatsappStatus');
  statusEl.className = 'search-status';
}

// RCS Functions
function showAddTestPhone() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('rcsView').style.display = 'block';
  populateRcsCustomerSelect();
}

function populateRcsCustomerSelect() {
  const select = document.getElementById('rcsCustomerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

async function submitRcsTestPhone() {
  const apiKey = document.getElementById('rcsCustomerSelect').value;
  const senderId = document.getElementById('rcsSenderId').value.trim();
  const phone = document.getElementById('rcsPhone').value.trim();
  const rcsProvider = document.getElementById('rcsProvider').value;
  
  if (!apiKey) {
    showRcsStatus('Please select a customer', 'error');
    return;
  }
  
  if (!senderId) {
    showRcsStatus('Please enter a Sender ID', 'error');
    return;
  }
  
  if (!phone) {
    showRcsStatus('Please enter a phone number', 'error');
    return;
  }
  
  // Validate phone format
  if (!phone.match(/^\+[1-9][0-9]+$/)) {
    showRcsStatus('Phone number must be in E.164 format (e.g., +447375637447)', 'error');
    return;
  }
  
  showRcsStatus('Submitting test device...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== RCS TEST PHONE DEBUG ===');
    console.log('API Key:', apiKey);
    console.log('Sender ID:', senderId);
    console.log('Phone:', phone);
    console.log('Provider:', rcsProvider);
    
    const response = await fetch(`${API_BASE_URL}/api/add-rcs-test-device`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        senderId: senderId,
        phone: phone,
        rcsProvider: rcsProvider,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      
      // Check for validation errors
      if (errorData._embedded && errorData._embedded.errors) {
        const errorMsg = errorData._embedded.errors[0].message;
        try {
          const parsedError = JSON.parse(errorMsg);
          if (parsedError.invalid_parameters) {
            const invalidParam = parsedError.invalid_parameters[0];
            throw new Error(`${invalidParam.name}: ${invalidParam.reason}`);
          }
        } catch (e) {
          // If parsing fails, use the original error
        }
      }
      
      throw new Error(errorData.message || errorData.error || 'Submission failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('RCS test device added:', data);
    
    showRcsStatus('Test device added successfully!', 'success');
    displayRcsResult(data);
    
  } catch (error) {
    console.error('RCS submission error:', error);
    showRcsStatus(`Error: ${error.message}`, 'error');
  }
}

function displayRcsResult(data) {
  const container = document.getElementById('rcsResultContainer');
  container.style.display = 'block';
  
  const statusClass = data.status === 'ACCEPTED' ? 'success' : 'pending';
  
  container.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <div class="result-title">Test Device Added</div>
        <div class="status-badge ${statusClass}">${escapeHtml(data.status)}</div>
      </div>
      
      <div class="result-grid">
        <div class="result-field full-width">
          <div class="field-label">Device ID</div>
          <div class="field-value highlight">${escapeHtml(data.id)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Phone Number</div>
          <div class="field-value highlight">${escapeHtml(data.phone)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Created At</div>
          <div class="field-value">${escapeHtml(data.created_at)}</div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Status</div>
          <div class="field-value">${escapeHtml(data.status)}</div>
        </div>
      </div>
    </div>
  `;
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showRcsStatus(message, type) {
  const statusEl = document.getElementById('rcsStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideRcsStatus() {
  const statusEl = document.getElementById('rcsStatus');
  statusEl.className = 'search-status';
}

// Fraud Defender Functions
function showListBurstEntries() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('fraudDefenderView').style.display = 'block';
  populateFraudCustomerSelect();
}

function populateFraudCustomerSelect() {
  const select = document.getElementById('fraudCustomerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

async function listBurstEntries() {
  const apiKey = document.getElementById('fraudCustomerSelect').value;
  
  if (!apiKey) {
    showFraudStatus('Please select a customer', 'error');
    return;
  }
  
  showFraudStatus('Loading absolute burst entries...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== FRAUD DEFENDER BURST LIST DEBUG ===');
    console.log('API Key:', apiKey);
    console.log('Essential cookies:', cookies.length);
    
    const response = await fetch(`${API_BASE_URL}/api/list-fraud-burst-entries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      throw new Error(errorData.message || errorData.error || 'Request failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('Fraud Defender entries:', data);
    
    const totalEntries = data.page.totalElements;
    
    if (totalEntries === 0) {
      showFraudStatus('No absolute burst entries found', 'error');
      return;
    }
    
    showFraudStatus(`Found ${totalEntries} entry/entries`, 'success');
    displayFraudResults(data);
    
  } catch (error) {
    console.error('Fraud Defender error:', error);
    showFraudStatus(`Error: ${error.message}`, 'error');
  }
}

function displayFraudResults(data) {
  const container = document.getElementById('fraudResultsContainer');
  container.style.display = 'block';
  
  const entries = data._embedded.entries;
  
  container.innerHTML = `
    <div style="padding: 20px 0; border-bottom: 1px solid var(--border); margin-bottom: 16px;">
      <div style="display: flex; gap: 24px; font-size: 13px; color: var(--text-secondary);">
        <div>
          <span style="color: var(--text-muted);">Page:</span> 
          <span style="color: var(--text-primary); font-weight: 600;">${data.page.number} of ${data.page.totalPages}</span>
        </div>
        <div>
          <span style="color: var(--text-muted);">Total Entries:</span> 
          <span style="color: var(--text-primary); font-weight: 600;">${data.page.totalElements}</span>
        </div>
        <div>
          <span style="color: var(--text-muted);">Page Size:</span> 
          <span style="color: var(--text-primary); font-weight: 600;">${data.page.size}</span>
        </div>
      </div>
    </div>
    
    ${entries.map(entry => `
      <div class="result-card">
        <div class="result-header">
          <div class="result-title">Entry ID: ${entry.id}</div>
          <div class="status-badge success">Block: ${entry.block_value}</div>
        </div>
        
        <div class="result-grid">
          <div class="result-field full-width">
            <div class="field-label">Entry ID</div>
            <div class="field-value highlight">${entry.id}</div>
          </div>
          
          <div class="result-field full-width">
            <div class="field-label">Block Value</div>
            <div class="field-value highlight">${entry.block_value} messages</div>
          </div>
          
          <div class="result-field full-width">
            <div class="field-label">Destination Countries (${entry.destination_countries.length})</div>
            <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
              ${entry.destination_countries.map(country => `
                <span style="background: var(--bg-tertiary); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid var(--border);">
                  ${escapeHtml(country)}
                </span>
              `).join('')}
            </div>
          </div>
          
          <div class="result-field full-width">
            <div class="field-label">API Link</div>
            <div class="field-value" style="font-size: 11px; word-break: break-all;">
              ${escapeHtml(entry._links.self.href)}
            </div>
          </div>
        </div>
      </div>
    `).join('')}
  `;
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showFraudStatus(message, type) {
  const statusEl = document.getElementById('fraudStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideFraudStatus() {
  const statusEl = document.getElementById('fraudStatus');
  statusEl.className = 'search-status';
}

// Add Burst Country Functions
function showAddBurstCountry() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('addBurstView').style.display = 'block';
  populateBurstCustomerSelect();
}

function populateBurstCustomerSelect() {
  const select = document.getElementById('burstCustomerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

async function submitBurstEntry() {
  const apiKey = document.getElementById('burstCustomerSelect').value;
  const blockValue = document.getElementById('burstBlockValue').value.trim();
  const countriesSelect = document.getElementById('burstCountries');
  const selectedCountries = Array.from(countriesSelect.selectedOptions).map(opt => opt.value);
  
  if (!apiKey) {
    showBurstStatus('Please select a customer', 'error');
    return;
  }
  
  if (!blockValue || blockValue < 1) {
    showBurstStatus('Please enter a valid SMS amount (minimum 1)', 'error');
    return;
  }
  
  if (selectedCountries.length === 0) {
    showBurstStatus('Please select at least one country', 'error');
    return;
  }
  
  showBurstStatus('Adding burst entry...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== ADD BURST COUNTRY DEBUG ===');
    console.log('API Key:', apiKey);
    console.log('Block Value:', blockValue);
    console.log('Countries:', selectedCountries);
    
    const response = await fetch(`${API_BASE_URL}/api/add-fraud-burst-entry`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        blockValue: parseInt(blockValue),
        countries: selectedCountries,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      throw new Error(errorData.message || errorData.error || 'Failed to add entry');
    }
    
    const data = JSON.parse(responseText);
    console.log('Burst entry added:', data);
    
    showBurstStatus('Entry added successfully!', 'success');
    displayBurstResult(data);
    
  } catch (error) {
    console.error('Add burst entry error:', error);
    showBurstStatus(`Error: ${error.message}`, 'error');
  }
}

function displayBurstResult(data) {
  const container = document.getElementById('burstResultContainer');
  container.style.display = 'block';
  
  container.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <div class="result-title">Entry Added Successfully</div>
        <div class="status-badge success">ID: ${data.id}</div>
      </div>
      
      <div class="result-grid">
        <div class="result-field full-width">
          <div class="field-label">Entry ID</div>
          <div class="field-value highlight">${data.id}</div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Block Value</div>
          <div class="field-value highlight">${data.block_value} SMS / 10 minutes</div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Destination Countries (${data.destination_countries.length})</div>
          <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
            ${data.destination_countries.map(country => `
              <span style="background: var(--bg-tertiary); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid var(--border);">
                ${escapeHtml(country)}
              </span>
            `).join('')}
          </div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">API Link</div>
          <div class="field-value" style="font-size: 11px; word-break: break-all;">
            ${escapeHtml(data._links.self.href)}
          </div>
        </div>
      </div>
    </div>
  `;
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showBurstStatus(message, type) {
  const statusEl = document.getElementById('burstStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideBurstStatus() {
  const statusEl = document.getElementById('burstStatus');
  statusEl.className = 'search-status';
}

// Get AIT Configuration Functions
function showGetAitConfig() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('aitConfigView').style.display = 'block';
  populateAitCustomerSelect();
}

function populateAitCustomerSelect() {
  const select = document.getElementById('aitCustomerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

async function getAitConfiguration() {
  const apiKey = document.getElementById('aitCustomerSelect').value;
  
  if (!apiKey) {
    showAitStatus('Please select a customer', 'error');
    return;
  }
  
  showAitStatus('Loading AIT configuration...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== GET AIT CONFIG DEBUG ===');
    console.log('API Key:', apiKey);
    
    const response = await fetch(`${API_BASE_URL}/api/get-ait-config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      throw new Error(errorData.message || errorData.error || 'Request failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('AIT Config:', data);
    
    showAitStatus('Configuration loaded successfully', 'success');
    displayAitConfig(data);
    
  } catch (error) {
    console.error('Get AIT config error:', error);
    showAitStatus(`Error: ${error.message}`, 'error');
  }
}

function displayAitConfig(response) {
  const container = document.getElementById('aitResultsContainer');
  container.style.display = 'block';
  
  const config = response.data;
  const enabledClass = config.protection_enabled ? 'success' : 'failed';
  const enabledText = config.protection_enabled ? 'Enabled' : 'Disabled';
  
  // Sort countries by protection level for better organization
  const highProtection = config.protection_level_per_country.filter(c => c.protection_level === 'high');
  const standardProtection = config.protection_level_per_country.filter(c => c.protection_level === 'standard');
  const lowProtection = config.protection_level_per_country.filter(c => c.protection_level === 'low');
  
  container.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <div class="result-title">AIT Protection Configuration</div>
        <div class="status-badge ${enabledClass}">${enabledText}</div>
      </div>
      
      <div class="result-grid">
        <div class="result-field full-width">
          <div class="field-label">Protection Status</div>
          <div class="field-value highlight" style="color: ${config.protection_enabled ? '#4ade80' : '#f87171'}">
            ${config.protection_enabled ? '✓ Protection Enabled' : '✗ Protection Disabled'}
          </div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Default Protection Level</div>
          <div class="field-value highlight" style="text-transform: uppercase;">
            ${escapeHtml(config.default_protection_level)}
          </div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Total Countries Configured</div>
          <div class="field-value">${config.protection_level_per_country.length} countries</div>
        </div>
      </div>
    </div>
    
    ${highProtection.length > 0 ? `
    <div class="result-card" style="border-left-color: #f87171;">
      <div class="result-header">
        <div class="result-title">High Protection (${highProtection.length})</div>
        <div class="status-badge" style="background: rgba(248, 113, 113, 0.1); color: #f87171;">HIGH</div>
      </div>
      <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
        ${highProtection.map(c => `
          <span style="background: rgba(248, 113, 113, 0.1); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid rgba(248, 113, 113, 0.3); color: #f87171;">
            ${escapeHtml(c.country)}
          </span>
        `).join('')}
      </div>
    </div>
    ` : ''}
    
    ${standardProtection.length > 0 ? `
    <div class="result-card" style="border-left-color: #fbbf24;">
      <div class="result-header">
        <div class="result-title">Standard Protection (${standardProtection.length})</div>
        <div class="status-badge" style="background: rgba(251, 191, 36, 0.1); color: #fbbf24;">STANDARD</div>
      </div>
      <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
        ${standardProtection.map(c => `
          <span style="background: rgba(251, 191, 36, 0.1); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid rgba(251, 191, 36, 0.3); color: #fbbf24;">
            ${escapeHtml(c.country)}
          </span>
        `).join('')}
      </div>
    </div>
    ` : ''}
    
    ${lowProtection.length > 0 ? `
    <div class="result-card" style="border-left-color: #4ade80;">
      <div class="result-header">
        <div class="result-title">Low Protection (${lowProtection.length})</div>
        <div class="status-badge" style="background: rgba(74, 222, 128, 0.1); color: #4ade80;">LOW</div>
      </div>
      <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
        ${lowProtection.map(c => `
          <span style="background: rgba(74, 222, 128, 0.1); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid rgba(74, 222, 128, 0.3); color: #4ade80;">
            ${escapeHtml(c.country)}
          </span>
        `).join('')}
      </div>
    </div>
    ` : ''}
  `;
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showAitStatus(message, type) {
  const statusEl = document.getElementById('aitStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideAitStatus() {
  const statusEl = document.getElementById('aitStatus');
  statusEl.className = 'search-status';
}

// RCS Opt-Out Configuration Functions
function showGetOptOutConfig() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('optoutConfigView').style.display = 'block';
  populateOptOutCustomerSelect();
}

function populateOptOutCustomerSelect() {
  const select = document.getElementById('optoutCustomerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

async function getOptOutConfiguration() {
  const apiKey = document.getElementById('optoutCustomerSelect').value;
  const senderId = document.getElementById('optoutSenderId').value.trim();
  
  if (!apiKey) {
    showOptOutStatus('Please select a customer', 'error');
    return;
  }
  
  if (!senderId) {
    showOptOutStatus('Please enter a Sender ID', 'error');
    return;
  }
  
  showOptOutStatus('Loading opt-out configuration...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== GET OPT-OUT CONFIG DEBUG ===');
    console.log('API Key:', apiKey);
    console.log('Sender ID:', senderId);
    
    const response = await fetch(`${API_BASE_URL}/api/get-optout-config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        senderId: senderId,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      throw new Error(errorData.message || errorData.error || 'Request failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('Opt-Out Config:', data);
    
    showOptOutStatus('Configuration loaded successfully', 'success');
    displayOptOutConfig(data);
    
  } catch (error) {
    console.error('Get opt-out config error:', error);
    showOptOutStatus(`Error: ${error.message}`, 'error');
  }
}

function displayOptOutConfig(config) {
  const container = document.getElementById('optoutResultsContainer');
  container.style.display = 'block';
  
  const enabledClass = config.enabled ? 'success' : 'failed';
  const enabledText = config.enabled ? 'Enabled' : 'Disabled';
  
  container.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <div class="result-title">Opt-Out Service Status</div>
        <div class="status-badge ${enabledClass}">${enabledText}</div>
      </div>
      
      <div class="result-grid">
        <div class="result-field full-width">
          <div class="field-label">Service Status</div>
          <div class="field-value highlight" style="color: ${config.enabled ? '#4ade80' : '#f87171'}">
            ${config.enabled ? '✓ Opt-Out Service Active' : '✗ Opt-Out Service Inactive'}
          </div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Total Actions Configured</div>
          <div class="field-value">${config.actions.length} keyword action(s)</div>
        </div>
      </div>
    </div>
    
    ${config.actions.map((action, index) => {
      const actionColor = action.action === 'STOP' ? '#f87171' : '#4a9eff';
      const actionBg = action.action === 'STOP' ? 'rgba(248, 113, 113, 0.1)' : 'rgba(74, 158, 255, 0.1)';
      
      return `
        <div class="result-card">
          <div class="result-header">
            <div class="result-title">Action ${index + 1}</div>
            <div class="status-badge" style="background: ${actionBg}; color: ${actionColor};">
              ${escapeHtml(action.action)}
            </div>
          </div>
          
          <div class="result-grid">
            <div class="result-field full-width">
              <div class="field-label">Action Type</div>
              <div class="field-value highlight">${escapeHtml(action.action)}</div>
            </div>
            
            <div class="result-field full-width">
              <div class="field-label">Keywords (${action.keywords.length})</div>
              <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
                ${action.keywords.map(keyword => `
                  <span style="background: ${actionBg}; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid ${actionColor}30; color: ${actionColor}; text-transform: uppercase;">
                    ${escapeHtml(keyword)}
                  </span>
                `).join('')}
              </div>
            </div>
          </div>
          
          <div class="message-body" style="margin-top: 16px;">
            <div class="message-label">Auto-Reply Message</div>
            <div class="message-text" style="white-space: pre-wrap;">${escapeHtml(action['auto-reply'])}</div>
          </div>
        </div>
      `;
    }).join('')}
  `;
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showOptOutStatus(message, type) {
  const statusEl = document.getElementById('optoutStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideOptOutStatus() {
  const statusEl = document.getElementById('optoutStatus');
  statusEl.className = 'search-status';
}

// Fraud Alerts: Get Alert Actions Functions
function showGetAlertActions() {
  if (customers.length === 0) {
    alert('Please add at least one customer first!');
    showManageCustomers();
    return;
  }
  
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('alertActionsView').style.display = 'block';
  populateAlertActionsCustomerSelect();
}

function populateAlertActionsCustomerSelect() {
  const select = document.getElementById('alertActionsCustomerSelect');
  select.innerHTML = '<option value="">-- Select a customer --</option>';
  
  customers.forEach((customer, index) => {
    const option = document.createElement('option');
    option.value = customer.apiKey;
    option.textContent = customer.name;
    select.appendChild(option);
  });
}

async function getAlertActions() {
  const apiKey = document.getElementById('alertActionsCustomerSelect').value;
  
  if (!apiKey) {
    showAlertActionsStatus('Please select a customer', 'error');
    return;
  }
  
  showAlertActionsStatus('Loading alert actions...', 'loading');
  
  try {
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== GET ALERT ACTIONS DEBUG ===');
    console.log('API Key:', apiKey);
    
    const response = await fetch(`${API_BASE_URL}/api/get-alert-actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        apiKey: apiKey,
        cookies: cookies
      })
    });
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      throw new Error(errorData.message || errorData.error || 'Request failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('Alert Actions:', data);
    
    const totalItems = data.total_items;
    
    if (totalItems === 0) {
      showAlertActionsStatus('No alert actions found', 'error');
      return;
    }
    
    showAlertActionsStatus(`Found ${totalItems} alert rule(s)`, 'success');
    displayAlertActions(data);
    
  } catch (error) {
    console.error('Get alert actions error:', error);
    showAlertActionsStatus(`Error: ${error.message}`, 'error');
  }
}

function displayAlertActions(response) {
  const container = document.getElementById('alertActionsResultsContainer');
  container.style.display = 'block';
  
  const rules = response._embedded.rules;
  
  container.innerHTML = `
    <div style="padding: 20px 0; border-bottom: 1px solid var(--border); margin-bottom: 16px;">
      <div style="display: flex; gap: 24px; font-size: 13px; color: var(--text-secondary);">
        <div>
          <span style="color: var(--text-muted);">Page:</span> 
          <span style="color: var(--text-primary); font-weight: 600;">${response.page} of ${response.total_pages}</span>
        </div>
        <div>
          <span style="color: var(--text-muted);">Total Rules:</span> 
          <span style="color: var(--text-primary); font-weight: 600;">${response.total_items}</span>
        </div>
        <div>
          <span style="color: var(--text-muted);">Page Size:</span> 
          <span style="color: var(--text-primary); font-weight: 600;">${response.page_size}</span>
        </div>
      </div>
    </div>
    
    ${rules.map((rule, index) => {
      const data = rule.data;
      const actionColor = data.action_type === 'block' ? '#f87171' : data.action_type === 'review' ? '#fbbf24' : '#4ade80';
      const actionBg = data.action_type === 'block' ? 'rgba(248, 113, 113, 0.1)' : data.action_type === 'review' ? 'rgba(251, 191, 36, 0.1)' : 'rgba(74, 222, 128, 0.1)';
      const ruleTypeColor = data.rule_type === 'custom' ? '#4a9eff' : '#a0a0b8';
      
      return `
        <div class="result-card" style="border-left-color: ${actionColor};">
          <div class="result-header">
            <div class="result-title">Rule ${index + 1}</div>
            <div style="display: flex; gap: 8px;">
              <div class="status-badge" style="background: ${actionBg}; color: ${actionColor}; text-transform: uppercase;">
                ${escapeHtml(data.action_type)}
              </div>
              <div class="status-badge" style="background: rgba(74, 158, 255, 0.1); color: ${ruleTypeColor}; text-transform: uppercase;">
                ${escapeHtml(data.rule_type)}
              </div>
            </div>
          </div>
          
          <div class="result-grid">
            <div class="result-field">
              <div class="field-label">Rule ID</div>
              <div class="field-value" style="font-size: 11px; word-break: break-all;">${escapeHtml(rule.file_name)}</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Version</div>
              <div class="field-value">${escapeHtml(rule.version)}</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Product</div>
              <div class="field-value highlight" style="text-transform: uppercase;">${escapeHtml(data.product)}</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Alert Type</div>
              <div class="field-value">${escapeHtml(data.fraud_alert_type.replace(/_/g, ' '))}</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Threshold Value</div>
              <div class="field-value highlight">${data.value}</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Monitoring Interval</div>
              <div class="field-value">${data.monitoring_interval_in_minutes} minutes</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Notification Level</div>
              <div class="field-value" style="text-transform: capitalize;">${escapeHtml(data.notification_level)}</div>
            </div>
            
            <div class="result-field">
              <div class="field-label">Action Type</div>
              <div class="field-value" style="color: ${actionColor}; font-weight: 600; text-transform: uppercase;">
                ${escapeHtml(data.action_type)}
              </div>
            </div>
            
            <div class="result-field full-width">
              <div class="field-label">Countries (${data.countries.length})</div>
              <div class="field-value" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
                ${data.countries.map(country => `
                  <span style="background: var(--bg-tertiary); padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; border: 1px solid var(--border);">
                    ${escapeHtml(country)}
                  </span>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('')}
  `;
  
  container.scrollIntoView({ behavior: 'smooth' });
}

function showAlertActionsStatus(message, type) {
  const statusEl = document.getElementById('alertActionsStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideAlertActionsStatus() {
  const statusEl = document.getElementById('alertActionsStatus');
  statusEl.className = 'search-status';
}

// Menu Navigation
function toggleSection(sectionId) {
  const content = document.getElementById(sectionId);
  const header = content.previousElementSibling;
  
  if (content.classList.contains('open')) {
    content.classList.remove('open');
    header.classList.remove('active');
  } else {
    content.classList.add('open');
    header.classList.add('active');
  }
}

function showSearchMessageId() {
  document.getElementById('mainMenu').style.display = 'none';
  document.getElementById('searchView').style.display = 'block';
}

function showMainMenu() {
  document.getElementById('mainMenu').style.display = 'block';
  document.getElementById('searchView').style.display = 'none';
  document.getElementById('customerView').style.display = 'none';
  document.getElementById('whatsappView').style.display = 'none';
  document.getElementById('rcsView').style.display = 'none';
  document.getElementById('optoutConfigView').style.display = 'none';
  document.getElementById('fraudDefenderView').style.display = 'none';
  document.getElementById('addBurstView').style.display = 'none';
  document.getElementById('aitConfigView').style.display = 'none';
  document.getElementById('alertActionsView').style.display = 'none';
  document.getElementById('resultsContainer').style.display = 'none';
  document.getElementById('resultsContainer').innerHTML = '';
  document.getElementById('whatsappResultsContainer').style.display = 'none';
  document.getElementById('whatsappResultsContainer').innerHTML = '';
  document.getElementById('rcsResultContainer').style.display = 'none';
  document.getElementById('rcsResultContainer').innerHTML = '';
  document.getElementById('optoutResultsContainer').style.display = 'none';
  document.getElementById('optoutResultsContainer').innerHTML = '';
  document.getElementById('fraudResultsContainer').style.display = 'none';
  document.getElementById('fraudResultsContainer').innerHTML = '';
  document.getElementById('burstResultContainer').style.display = 'none';
  document.getElementById('burstResultContainer').innerHTML = '';
  document.getElementById('aitResultsContainer').style.display = 'none';
  document.getElementById('aitResultsContainer').innerHTML = '';
  document.getElementById('alertActionsResultsContainer').style.display = 'none';
  document.getElementById('alertActionsResultsContainer').innerHTML = '';
  document.getElementById('messageId').value = '';
  
  // Reset customer form
  document.getElementById('customerApiKey').value = '';
  document.getElementById('customerName').value = '';
  document.getElementById('saveCustomerBtn').textContent = 'Save Customer';
  editingCustomerId = null;
  
  // Reset RCS form
  document.getElementById('rcsCustomerSelect').value = '';
  document.getElementById('rcsSenderId').value = '';
  document.getElementById('rcsPhone').value = '';
  document.getElementById('rcsProvider').value = 'GOOGLE';
  
  // Reset Opt-Out Config form
  document.getElementById('optoutCustomerSelect').value = '';
  document.getElementById('optoutSenderId').value = '';
  
  // Reset Fraud Defender form
  document.getElementById('fraudCustomerSelect').value = '';
  
  // Reset Add Burst form
  document.getElementById('burstCustomerSelect').value = '';
  document.getElementById('burstBlockValue').value = '';
  document.getElementById('burstCountries').selectedIndex = -1;
  
  // Reset AIT Config form
  document.getElementById('aitCustomerSelect').value = '';
  
  // Reset Alert Actions form
  document.getElementById('alertActionsCustomerSelect').value = '';
  
  hideStatus();
  hideCustomerStatus();
  hideWhatsappStatus();
  hideRcsStatus();
  hideOptOutStatus();
  hideFraudStatus();
  hideBurstStatus();
  hideAitStatus();
  hideAlertActionsStatus();
}

// Set up event listeners for menu items
function setupMenuListeners() {
  // Menu header clicks
  document.querySelectorAll('.menu-header').forEach(header => {
    header.addEventListener('click', () => {
      const sectionId = header.getAttribute('data-section');
      if (sectionId) {
        toggleSection(sectionId);
      }
    });
  });

  // Menu item clicks
  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', () => {
      const action = item.getAttribute('data-action');
      if (action === 'searchMessageId') {
        showSearchMessageId();
      } else if (action === 'manageCustomers') {
        showManageCustomers();
      } else if (action === 'searchNumbers') {
        showSearchNumbers();
      } else if (action === 'addTestPhone') {
        showAddTestPhone();
      } else if (action === 'getOptOutConfig') {
        showGetOptOutConfig();
      } else if (action === 'listBurstEntries') {
        showListBurstEntries();
      } else if (action === 'addBurstCountry') {
        showAddBurstCountry();
      } else if (action === 'getAitConfig') {
        showGetAitConfig();
      } else if (action === 'getAlertActions') {
        showGetAlertActions();
      }
    });
  });

  // Back buttons
  const backButton = document.getElementById('backButton');
  if (backButton) {
    backButton.addEventListener('click', showMainMenu);
  }
  
  const backButtonCustomer = document.getElementById('backButtonCustomer');
  if (backButtonCustomer) {
    backButtonCustomer.addEventListener('click', showMainMenu);
  }
  
  const backButtonWhatsapp = document.getElementById('backButtonWhatsapp');
  if (backButtonWhatsapp) {
    backButtonWhatsapp.addEventListener('click', showMainMenu);
  }
  
  const backButtonRcs = document.getElementById('backButtonRcs');
  if (backButtonRcs) {
    backButtonRcs.addEventListener('click', showMainMenu);
  }
  
  const backButtonOptOut = document.getElementById('backButtonOptOut');
  if (backButtonOptOut) {
    backButtonOptOut.addEventListener('click', showMainMenu);
  }
  
  const backButtonFraud = document.getElementById('backButtonFraud');
  if (backButtonFraud) {
    backButtonFraud.addEventListener('click', showMainMenu);
  }
  
  const backButtonAddBurst = document.getElementById('backButtonAddBurst');
  if (backButtonAddBurst) {
    backButtonAddBurst.addEventListener('click', showMainMenu);
  }
  
  const backButtonAitConfig = document.getElementById('backButtonAitConfig');
  if (backButtonAitConfig) {
    backButtonAitConfig.addEventListener('click', showMainMenu);
  }
  
  const backButtonAlertActions = document.getElementById('backButtonAlertActions');
  if (backButtonAlertActions) {
    backButtonAlertActions.addEventListener('click', showMainMenu);
  }

  // Search buttons
  const searchButton = document.getElementById('searchButton');
  if (searchButton) {
    searchButton.addEventListener('click', searchMessage);
  }
  
  const saveCustomerBtn = document.getElementById('saveCustomerBtn');
  if (saveCustomerBtn) {
    saveCustomerBtn.addEventListener('click', saveCustomer);
  }
  
  const searchWhatsappBtn = document.getElementById('searchWhatsappBtn');
  if (searchWhatsappBtn) {
    searchWhatsappBtn.addEventListener('click', searchWhatsappNumbers);
  }
  
  const submitRcsBtn = document.getElementById('submitRcsBtn');
  if (submitRcsBtn) {
    submitRcsBtn.addEventListener('click', submitRcsTestPhone);
  }
  
  const listBurstBtn = document.getElementById('listBurstBtn');
  if (listBurstBtn) {
    listBurstBtn.addEventListener('click', listBurstEntries);
  }
  
  const submitBurstBtn = document.getElementById('submitBurstBtn');
  if (submitBurstBtn) {
    submitBurstBtn.addEventListener('click', submitBurstEntry);
  }
  
  const getAitConfigBtn = document.getElementById('getAitConfigBtn');
  if (getAitConfigBtn) {
    getAitConfigBtn.addEventListener('click', getAitConfiguration);
  }
  
  const getOptOutBtn = document.getElementById('getOptOutBtn');
  if (getOptOutBtn) {
    getOptOutBtn.addEventListener('click', getOptOutConfiguration);
  }
  
  const getAlertActionsBtn = document.getElementById('getAlertActionsBtn');
  if (getAlertActionsBtn) {
    getAlertActionsBtn.addEventListener('click', getAlertActions);
  }
}

// Search Message functionality
async function searchMessage() {
  const messageId = document.getElementById('messageId').value.trim();
  const direction = document.querySelector('input[name="direction"]:checked').value;
  
  if (!messageId) {
    showStatus('Please enter a Message ID', 'error');
    return;
  }
  
  showStatus('Searching...', 'loading');
  
  try {
    // Get all cookies from vonage.com
    const allCookies = await chrome.cookies.getAll({ domain: '.vonage.com' });
    
    // Filter to only essential auth cookies (these are the important ones from your cURL)
    const essentialCookieNames = [
      'x-auth',
      'datadome',
      'cf_clearance',
      'AMP_API_KEY',
      'OptanonConsent',
      'AMCV_A8833BC75245AF9E0A490D4D@AdobeOrg',
      's_ecid',
      'FPID'
    ];
    
    const cookies = allCookies.filter(cookie => 
      essentialCookieNames.includes(cookie.name)
    );
    
    console.log('=== SEARCH REQUEST DEBUG ===');
    console.log('Message ID:', messageId);
    console.log('Direction:', direction);
    console.log('All cookies found:', allCookies.length);
    console.log('Essential cookies filtered:', cookies.length);
    console.log('Cookie names:', cookies.map(c => c.name));
    
    const requestBody = {
      messageId: messageId,
      direction: direction,
      cookies: cookies
    };
    
    console.log('Sending request to:', `${API_BASE_URL}/api/search-message`);
    
    const response = await fetch(`${API_BASE_URL}/api/search-message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', [...response.headers.entries()]);
    
    const responseText = await response.text();
    console.log('Response body (raw):', responseText);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }
      console.error('Error response:', errorData);
      throw new Error(errorData.message || errorData.error || 'Search failed');
    }
    
    const data = JSON.parse(responseText);
    console.log('Parsed response data:', data);
    
    if (data.items_count === 0) {
      showStatus('No results found', 'error');
      return;
    }
    
    showStatus('Search completed successfully!', 'success');
    displayResults(data);
    
  } catch (error) {
    console.error('=== SEARCH ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    showStatus(`Error: ${error.message}`, 'error');
  }
}

function displayResults(data) {
  const container = document.getElementById('resultsContainer');
  container.style.display = 'block';
  
  const record = data.records[0]; // First record
  
  const statusClass = record.status === 'delivered' ? 'success' : 'failed';
  
  container.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <div class="result-title">Message Details</div>
        <div class="status-badge ${statusClass}">${record.status}</div>
      </div>
      
      <div class="result-grid">
        <div class="result-field">
          <div class="field-label">Message ID</div>
          <div class="field-value highlight">${escapeHtml(record.message_id)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Direction</div>
          <div class="field-value">${escapeHtml(record.direction)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">From</div>
          <div class="field-value highlight">${escapeHtml(record.from)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">To</div>
          <div class="field-value highlight">${escapeHtml(record.to)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Date Sent</div>
          <div class="field-value">${formatDate(record.date_received)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Date Finalized</div>
          <div class="field-value">${formatDate(record.date_finalized)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Network</div>
          <div class="field-value">${escapeHtml(record.network_name || 'N/A')}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Country</div>
          <div class="field-value">${escapeHtml(record.country_name)} (${escapeHtml(record.country)})</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Price</div>
          <div class="field-value">${escapeHtml(record.total_price)} ${escapeHtml(record.currency || 'GBP')}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Latency</div>
          <div class="field-value">${escapeHtml(record.latency)}ms</div>
        </div>
        
        ${record.error_code ? `
        <div class="result-field">
          <div class="field-label">Error Code</div>
          <div class="field-value">${escapeHtml(record.error_code)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Error Description</div>
          <div class="field-value">${escapeHtml(record.error_code_description)}</div>
        </div>
        ` : ''}
        
        <div class="result-field">
          <div class="field-label">Gateway</div>
          <div class="field-value">${escapeHtml(record.gateway)}</div>
        </div>
        
        <div class="result-field">
          <div class="field-label">Channel</div>
          <div class="field-value">${escapeHtml(record.channel)}</div>
        </div>
        
        <div class="result-field full-width">
          <div class="field-label">Account ID</div>
          <div class="field-value">${escapeHtml(record.account_id)}</div>
        </div>
        
        ${record.client_ref ? `
        <div class="result-field full-width">
          <div class="field-label">Client Reference</div>
          <div class="field-value">${escapeHtml(record.client_ref)}</div>
        </div>
        ` : ''}
      </div>
      
      ${record.message_body ? `
      <div class="message-body">
        <div class="message-label">Message Content</div>
        <div class="message-text">${escapeHtml(record.message_body)}</div>
      </div>
      ` : ''}
    </div>
  `;
  
  // Scroll to results
  container.scrollIntoView({ behavior: 'smooth' });
}

function showStatus(message, type) {
  const statusEl = document.getElementById('searchStatus');
  statusEl.textContent = message;
  statusEl.className = `search-status ${type}`;
}

function hideStatus() {
  const statusEl = document.getElementById('searchStatus');
  statusEl.className = 'search-status';
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text.toString();
  return div.innerHTML;
}

// Debug Tools Toggle
document.getElementById('debugToggle').addEventListener('click', () => {
  const debugControls = document.getElementById('debugControls');
  const cookiesContainer = document.getElementById('cookiesContainer');
  const loading = document.getElementById('loading');
  
  if (debugControls.style.display === 'none') {
    debugControls.style.display = 'flex';
    loadAllCookies();
  } else {
    debugControls.style.display = 'none';
    cookiesContainer.style.display = 'none';
    loading.style.display = 'none';
  }
});

// Cookie debugging functions
async function loadAllCookies() {
  try {
    const cookies = await chrome.cookies.getAll({});
    
    console.log('Total cookies found:', cookies.length);
    console.log('Sample cookies:', cookies.slice(0, 5));
    
    const domains = {};
    cookies.forEach(c => {
      if (!domains[c.domain]) domains[c.domain] = 0;
      domains[c.domain]++;
    });
    console.log('Cookies by domain:', domains);
    
    allCookies = cookies;
    filteredCookies = cookies;
    updateStats();
    displayCookies(filteredCookies);
  } catch (error) {
    console.error('Error loading cookies:', error);
    showError('Failed to load cookies. Please try again.');
  }
}

function updateStats() {
  // Stats removed from main UI, but function kept for debug mode
}

function displayCookies(cookies) {
  const container = document.getElementById('cookiesContainer');
  const loading = document.getElementById('loading');
  
  loading.style.display = 'none';
  container.style.display = 'block';

  if (cookies.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🍪</div>
        <div class="empty-text">No cookies found</div>
        <div class="empty-subtext">Try a different search or refresh the list</div>
      </div>
    `;
    return;
  }

  container.innerHTML = cookies.map((cookie) => {
    const expirationDate = cookie.expirationDate 
      ? new Date(cookie.expirationDate * 1000).toLocaleString()
      : 'Session';
    
    const securityClass = cookie.secure ? 'secure' : 'insecure';
    const securityText = cookie.secure ? 'Yes' : 'No';

    return `
      <div class="cookie-card">
        <div class="cookie-header">
          <div class="cookie-name">${escapeHtml(cookie.name)}</div>
          <div class="cookie-domain">${escapeHtml(cookie.domain)}</div>
        </div>
        
        <div class="cookie-details">
          <div class="detail-label">Path</div>
          <div class="detail-value">${escapeHtml(cookie.path)}</div>
          
          <div class="detail-label">Secure</div>
          <div class="detail-value ${securityClass}">${securityText}</div>
          
          <div class="detail-label">HttpOnly</div>
          <div class="detail-value">${cookie.httpOnly ? 'Yes' : 'No'}</div>
          
          <div class="detail-label">SameSite</div>
          <div class="detail-value">${cookie.sameSite || 'None'}</div>
          
          <div class="detail-label">Expires</div>
          <div class="detail-value">${expirationDate}</div>
          
          <div class="detail-label">Host Only</div>
          <div class="detail-value">${cookie.hostOnly ? 'Yes' : 'No'}</div>
          
          ${cookie.partitionKey ? `
          <div class="detail-label">Partitioned</div>
          <div class="detail-value">Yes</div>
          ` : ''}
          
          <div class="detail-label">Store ID</div>
          <div class="detail-value">${escapeHtml(cookie.storeId || '0')}</div>
        </div>

        <div class="cookie-value">
          <div class="value-label">Value</div>
          <div class="value-content">${escapeHtml(cookie.value)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function filterCookies(searchTerm) {
  const term = searchTerm.toLowerCase().trim();
  
  if (!term) {
    filteredCookies = allCookies;
  } else {
    filteredCookies = allCookies.filter(cookie => 
      cookie.name.toLowerCase().includes(term) ||
      cookie.domain.toLowerCase().includes(term) ||
      cookie.value.toLowerCase().includes(term) ||
      cookie.path.toLowerCase().includes(term)
    );
  }
  
  displayCookies(filteredCookies);
}

function showError(message) {
  const container = document.getElementById('cookiesContainer');
  const loading = document.getElementById('loading');
  
  loading.style.display = 'none';
  container.style.display = 'block';
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">⚠️</div>
      <div class="empty-text">${message}</div>
    </div>
  `;
}

// Debug event listeners
document.getElementById('searchInput').addEventListener('input', (e) => {
  filterCookies(e.target.value);
});

document.getElementById('refreshBtn').addEventListener('click', () => {
  document.getElementById('loading').style.display = 'block';
  document.getElementById('cookiesContainer').style.display = 'none';
  document.getElementById('searchInput').value = '';
  loadAllCookies();
});

document.getElementById('diagnosticBtn').addEventListener('click', async () => {
  const diagnosticInfo = [];
  
  try {
    const hasPermission = await chrome.permissions.contains({
      permissions: ['cookies'],
      origins: ['<all_urls>']
    });
    diagnosticInfo.push(`Cookie Permission: ${hasPermission ? '✓ Granted' : '✗ Missing'}`);
  } catch (e) {
    diagnosticInfo.push(`Permission check failed: ${e.message}`);
  }
  
  try {
    const stores = await chrome.cookies.getAllCookieStores();
    diagnosticInfo.push(`Cookie Stores: ${stores.length}`);
    stores.forEach((store, i) => {
      diagnosticInfo.push(`  Store ${i}: ${store.id} (${store.tabIds.length} tabs)`);
    });
  } catch (e) {
    diagnosticInfo.push(`Cookie stores check failed: ${e.message}`);
  }
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      diagnosticInfo.push(`Current tab: ${tab.url}`);
      const tabCookies = await chrome.cookies.getAll({ url: tab.url });
      diagnosticInfo.push(`Cookies for current tab: ${tabCookies.length}`);
    }
  } catch (e) {
    diagnosticInfo.push(`Tab check failed: ${e.message}`);
  }
  
  alert('Diagnostic Information:\n\n' + diagnosticInfo.join('\n'));
});

// Initialize - set up event listeners and open first menu section
document.addEventListener('DOMContentLoaded', () => {
  loadCustomers();
  setupMenuListeners();
  toggleSection('customerManagement');
});