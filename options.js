// AI Quiz Maker - Options Page Script
// Handles settings management and API configuration

// DOM elements
const optionsForm = document.getElementById('optionsForm');
const apiKeyInput = document.getElementById('apiKey');
const apiProviderSelect = document.getElementById('apiProvider');
const apiEndpointInput = document.getElementById('apiEndpoint');
const modelSelect = document.getElementById('model');
const temperatureRange = document.getElementById('temperature');
const temperatureValue = document.getElementById('temperatureValue');
const offlineFallbackCheckbox = document.getElementById('offlineFallback');
const toggleApiKeyBtn = document.getElementById('toggleApiKey');
const testConnectionBtn = document.getElementById('testConnection');
const statusMessage = document.getElementById('statusMessage');
const submitBtn = optionsForm.querySelector('button[type="submit"]');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');

// Default settings
const defaultSettings = {
  apiKey: '',
  apiProvider: 'openai',
  apiEndpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  temperature: 0.3,
  offlineFallback: false
};

// API provider configurations
const apiProviders = {
  openai: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    keyFormat: 'sk-'
  },
  gemini: {
    endpoint: 'https://generativelanguage.googleapis.com/v1/models',
    models: ['gemini-1.5-flash', 'gemini-1.5-pro'],
    keyFormat: 'AIza'
  },
  custom: {
    endpoint: '',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    keyFormat: ''
  }
};

// Initialize options page
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  setupEventListeners();
});

// Load saved settings
async function loadSettings() {
  try {
    const settings = await chrome.storage.sync.get(defaultSettings);
    
    apiKeyInput.value = settings.apiKey || '';
    apiProviderSelect.value = settings.apiProvider || defaultSettings.apiProvider;
    apiEndpointInput.value = settings.apiEndpoint || defaultSettings.apiEndpoint;
    modelSelect.value = settings.model || defaultSettings.model;
    temperatureRange.value = settings.temperature || defaultSettings.temperature;
    offlineFallbackCheckbox.checked = settings.offlineFallback || false;
    
    updateTemperatureDisplay();
    updateApiProviderSettings();
    
  } catch (error) {
    console.error('Error loading settings:', error);
    showStatus('Error loading settings', 'error');
  }
}

// Setup event listeners
function setupEventListeners() {
  // Form submission
  optionsForm.addEventListener('submit', handleFormSubmit);
  
  // API provider selection
  apiProviderSelect.addEventListener('change', updateApiProviderSettings);
  
  // Temperature range
  temperatureRange.addEventListener('input', updateTemperatureDisplay);
  
  // API key toggle
  toggleApiKeyBtn.addEventListener('click', toggleApiKeyVisibility);
  
  // Test connection
  testConnectionBtn.addEventListener('click', testApiConnection);
  
  // Privacy and GitHub links
  document.getElementById('privacyLink').addEventListener('click', (e) => {
    e.preventDefault();
    showStatus('Privacy policy link would open here', 'info');
  });
  
  document.getElementById('githubLink').addEventListener('click', (e) => {
    e.preventDefault();
    showStatus('GitHub repository link would open here', 'info');
  });
}

// Update API provider settings
function updateApiProviderSettings() {
  const provider = apiProviderSelect.value;
  const providerConfig = apiProviders[provider];
  
  // Update endpoint
  if (provider !== 'custom') {
    apiEndpointInput.value = providerConfig.endpoint;
    apiEndpointInput.style.display = 'none';
  } else {
    apiEndpointInput.style.display = 'block';
  }
  
  // Update models
  modelSelect.innerHTML = '';
  providerConfig.models.forEach(model => {
    const option = document.createElement('option');
    option.value = model;
    
    let displayName = model;
    if (model.includes('gemini')) {
      displayName += ' (Google - Free!)';
    } else if (model.includes('gpt')) {
      displayName += ' (OpenAI)';
    }
    
    option.textContent = displayName;
    modelSelect.appendChild(option);
  });
  
  // Set default model
  if (provider === 'gemini') {
    modelSelect.value = 'gemini-1.5-flash';
  } else {
    modelSelect.value = 'gpt-4o-mini';
  }
}

// Handle form submission
async function handleFormSubmit(e) {
  e.preventDefault();
  
  setLoadingState(true);
  hideStatus();
  
  try {
    const settings = {
      apiKey: apiKeyInput.value.trim(),
      apiProvider: apiProviderSelect.value,
      apiEndpoint: apiEndpointInput.value.trim() || defaultSettings.apiEndpoint,
      model: modelSelect.value,
      temperature: parseFloat(temperatureRange.value),
      offlineFallback: offlineFallbackCheckbox.checked
    };
    
    // Validate settings
    const validation = validateSettings(settings);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
    
    // Save settings
    await chrome.storage.sync.set(settings);
    
    showStatus('Settings saved successfully!', 'success');
    
    // Auto-hide success message after 3 seconds
    setTimeout(() => {
      hideStatus();
    }, 3000);
    
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus(`Error saving settings: ${error.message}`, 'error');
  } finally {
    setLoadingState(false);
  }
}

// Validate settings
function validateSettings(settings) {
  if (!settings.apiKey && !settings.offlineFallback) {
    return {
      valid: false,
      error: 'API key is required unless offline fallback is enabled'
    };
  }
  
  if (settings.apiKey && !isValidApiKey(settings.apiKey)) {
    return {
      valid: false,
      error: 'Invalid API key format'
    };
  }
  
  if (settings.apiEndpoint && !isValidUrl(settings.apiEndpoint)) {
    return {
      valid: false,
      error: 'Invalid API endpoint URL'
    };
  }
  
  if (settings.temperature < 0 || settings.temperature > 0.7) {
    return {
      valid: false,
      error: 'Temperature must be between 0.0 and 0.7'
    };
  }
  
  return { valid: true };
}

// Validate API key format
function isValidApiKey(apiKey) {
  // Basic API key format validation for both OpenAI and Gemini
  return (apiKey.startsWith('sk-') && apiKey.length > 20) || 
         (apiKey.startsWith('AIza') && apiKey.length > 30);
}

// Validate URL
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Update temperature display
function updateTemperatureDisplay() {
  temperatureValue.textContent = temperatureRange.value;
}

// Toggle API key visibility
function toggleApiKeyVisibility() {
  const isPassword = apiKeyInput.type === 'password';
  apiKeyInput.type = isPassword ? 'text' : 'password';
  toggleApiKeyBtn.textContent = isPassword ? '🙈' : '👁️';
}

// Test API connection
async function testApiConnection() {
  const apiKey = apiKeyInput.value.trim();
  const apiEndpoint = apiEndpointInput.value.trim() || defaultSettings.apiEndpoint;
  const model = modelSelect.value;
  const provider = apiProviderSelect.value;
  
  if (!apiKey) {
    showStatus('Please enter an API key first', 'error');
    return;
  }
  
  setLoadingState(true, testConnectionBtn);
  hideStatus();
  
  try {
    let testEndpoint = apiEndpoint;
    let requestBody;
    let headers = {
      'Content-Type': 'application/json'
    };

    if (provider === 'gemini') {
      // Gemini API format - use v1 instead of v1beta
      testEndpoint = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`;
      requestBody = {
        contents: [{
          parts: [{
            text: 'Hello, this is a test message.'
          }]
        }],
        generationConfig: {
          maxOutputTokens: 5
        }
      };
    } else {
      // OpenAI API format
      headers['Authorization'] = `Bearer ${apiKey}`;
      requestBody = {
        model: model,
        messages: [
          {
            role: 'user',
            content: 'Hello, this is a test message.'
          }
        ],
        max_tokens: 5
      };
    }

    const response = await fetch(testEndpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API Error ${response.status}: ${errorData.error?.message || response.statusText}`);
    }
    
    const data = await response.json();
    
    if (provider === 'gemini') {
      if (data.candidates && data.candidates.length > 0) {
        showStatus('API connection successful!', 'success');
      } else {
        throw new Error('Invalid response from Gemini API');
      }
    } else {
      if (data.choices && data.choices.length > 0) {
        showStatus('API connection successful!', 'success');
      } else {
        throw new Error('Invalid response from API');
      }
    }
    
  } catch (error) {
    console.error('API test error:', error);
    showStatus(`API connection failed: ${error.message}`, 'error');
  } finally {
    setLoadingState(false, testConnectionBtn);
  }
}

// Set loading state for buttons
function setLoadingState(loading, button = submitBtn) {
  if (loading) {
    button.disabled = true;
    if (button === submitBtn) {
      btnText.classList.add('hidden');
      btnLoading.classList.remove('hidden');
    } else {
      button.textContent = 'Testing...';
    }
  } else {
    button.disabled = false;
    if (button === submitBtn) {
      btnText.classList.remove('hidden');
      btnLoading.classList.add('hidden');
    } else {
      button.textContent = 'Test API Connection';
    }
  }
}

// Show status message
function showStatus(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  statusMessage.classList.remove('hidden');
  
  // Scroll to status message
  statusMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Hide status message
function hideStatus() {
  statusMessage.classList.add('hidden');
}

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + S to save
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    optionsForm.dispatchEvent(new Event('submit'));
  }
  
  // Escape to hide status
  if (e.key === 'Escape') {
    hideStatus();
  }
});

// Auto-save on input change (debounced)
let saveTimeout;
const autoSaveInputs = [apiKeyInput, apiEndpointInput, modelSelect, temperatureRange, offlineFallbackCheckbox];

autoSaveInputs.forEach(input => {
  input.addEventListener('input', () => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      // Only auto-save if form is valid
      const settings = {
        apiKey: apiKeyInput.value.trim(),
        apiEndpoint: apiEndpointInput.value.trim() || defaultSettings.apiEndpoint,
        model: modelSelect.value,
        temperature: parseFloat(temperatureRange.value),
        offlineFallback: offlineFallbackCheckbox.checked
      };
      
      const validation = validateSettings(settings);
      if (validation.valid) {
        chrome.storage.sync.set(settings);
      }
    }, 1000);
  });
});
