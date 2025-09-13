// AI Quiz Maker - Content Script
// Handles text selection and page content extraction

// Listen for messages from background script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request.type);
  
  if (request.type === "GET_SELECTION") {
    try {
      const result = getPageText();
      console.log('Content script sending response:', result);
      sendResponse(result);
    } catch (error) {
      console.error('Content script error:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
  
  return true; // Keep message channel open
});

// Get selected text or fallback to page content
function getPageText() {
  try {
    // Check if there's a text selection
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    if (selectedText && selectedText.length > 10) {
      return {
        success: true,
        text: selectedText,
        source: 'selection'
      };
    }

    // Fallback: extract page content
    const pageText = extractPageContent();
    return {
      success: true,
      text: pageText,
      source: 'page'
    };

  } catch (error) {
    console.error('Error getting page text:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Extract readable text from page content
function extractPageContent() {
  // Create a temporary div to work with
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = document.body.innerHTML;

  // Remove script and style elements
  const scripts = tempDiv.querySelectorAll('script, style, noscript, iframe, embed, object');
  scripts.forEach(el => el.remove());

  // Remove elements that are likely not content
  const nonContentSelectors = [
    'nav', 'header', 'footer', 'aside', 'menu',
    '.nav', '.navigation', '.menu', '.sidebar',
    '.advertisement', '.ad', '.ads', '.sponsored',
    '.cookie', '.consent', '.popup', '.modal',
    '[role="navigation"]', '[role="banner"]', '[role="complementary"]'
  ];

  nonContentSelectors.forEach(selector => {
    const elements = tempDiv.querySelectorAll(selector);
    elements.forEach(el => el.remove());
  });

  // Get text content
  let text = tempDiv.textContent || tempDiv.innerText || '';

  // Clean up the text
  text = text
    .replace(/\s+/g, ' ')  // Replace multiple whitespace with single space
    .replace(/\n\s*\n/g, '\n')  // Remove empty lines
    .trim();

  // Limit to 2000 characters
  if (text.length > 2000) {
    text = text.substring(0, 2000);
    
    // Try to end at a complete sentence
    const lastSentence = text.lastIndexOf('.');
    if (lastSentence > 1500) {
      text = text.substring(0, lastSentence + 1);
    }
  }

  // If we still don't have enough text, try alternative extraction
  if (text.length < 50) {
    text = extractAlternativeContent();
  }

  return text || 'No readable content found on this page.';
}

// Alternative content extraction for difficult pages
function extractAlternativeContent() {
  // Try to find main content areas
  const mainSelectors = [
    'main', 'article', '.content', '.post', '.entry',
    '#content', '#main', '#article', '#post'
  ];

  for (const selector of mainSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      let text = element.textContent || element.innerText || '';
      text = text.replace(/\s+/g, ' ').trim();
      if (text.length > 50) {
        return text.length > 2000 ? text.substring(0, 2000) : text;
      }
    }
  }

  // Last resort: get all paragraph text
  const paragraphs = document.querySelectorAll('p');
  let text = '';
  
  for (const p of paragraphs) {
    const pText = (p.textContent || p.innerText || '').trim();
    if (pText.length > 10) {
      text += pText + ' ';
      if (text.length > 2000) {
        break;
      }
    }
  }

  return text.trim() || 'Unable to extract content from this page.';
}

// Utility function to check if current page is supported
function isPageSupported() {
  const url = window.location.href;
  
  // Block chrome:// and about: pages
  if (url.startsWith('chrome://') || url.startsWith('about:')) {
    return false;
  }
  
  // Block Chrome Web Store
  if (url.includes('chrome.google.com/webstore')) {
    return false;
  }
  
  return true;
}

// Initialize content script
if (!isPageSupported()) {
  console.log('AI Quiz Maker: Page not supported');
} else {
  console.log('AI Quiz Maker: Content script loaded');
}
