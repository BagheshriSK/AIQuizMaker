// AI Quiz Maker - Background Service Worker
// Handles context menu creation, API calls, and message routing
// Version: 1.0.1 - Fixed const assignment issue

// Create context menu on extension install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "generateQuiz",
    title: "Generate Quiz from Selection",
    contexts: ["selection"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "generateQuiz" && info.selectionText) {
    console.log('Context menu clicked with text:', info.selectionText.substring(0, 100) + '...');
    generateQuizFromText(info.selectionText)
      .then(result => {
        console.log('Context menu quiz result:', result);
        // Store result for popup to retrieve
        chrome.storage.session.set({ lastQuiz: result.ok ? result.quiz : null });
        // Open popup or show notification
        if (result.ok) {
          chrome.action.openPopup();
        }
      })
      .catch(error => {
        console.error('Context menu error:', error);
      });
  }
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request.type, sender);
  
  if (request.type === "GENERATE_QUIZ") {
    generateQuizFromText(request.text)
      .then(result => {
        console.log('Quiz generation result:', result);
        sendResponse(result);
      })
      .catch(error => {
        console.error('Quiz generation error:', error);
        sendResponse({ ok: false, error: error.message });
      });
    return true; // Keep message channel open for async response
  }
  
  if (request.type === "GET_SELECTION") {
    // Forward to content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { type: "GET_SELECTION" }, (response) => {
          console.log('Content script response:', response);
          sendResponse(response);
        });
      } else {
        sendResponse({ success: false, error: 'No active tab found' });
      }
    });
    return true;
  }
});

// Main function to generate quiz from text
async function generateQuizFromText(text) {
  try {
    // Get settings from storage
    const settings = await chrome.storage.sync.get([
      'apiKey',
      'apiProvider',
      'apiEndpoint',
      'model',
      'temperature',
      'offlineFallback'
    ]);

    // Debug settings retrieval
    console.log('Raw settings from storage:', settings);
    console.log('API Key present:', !!settings.apiKey);
    console.log('API Key length:', settings.apiKey ? settings.apiKey.length : 0);
    console.log('API Provider:', settings.apiProvider);

    // Validate API key
    if (!settings.apiKey && !settings.offlineFallback) {
      console.log('No API key found, settings:', settings);
      return {
        ok: false,
        error: "Please set your API key in the Options page, or enable offline fallback mode."
      };
    }

    console.log('Using settings:', {
      apiProvider: settings.apiProvider,
      model: settings.model,
      hasApiKey: !!settings.apiKey,
      offlineFallback: settings.offlineFallback
    });

    // Clean and validate text
    const cleanText = text.trim();
    if (!cleanText) {
      return {
        ok: false,
        error: "No text provided to generate quiz from."
      };
    }

    // Use offline fallback if enabled and no API key
    if (settings.offlineFallback && !settings.apiKey) {
      const offlineQuiz = generateOfflineQuiz(cleanText);
      await chrome.storage.session.set({ lastQuiz: offlineQuiz });
      return { ok: true, quiz: offlineQuiz };
    }

    // Make API call
    const quiz = await callAIAPI(cleanText, settings);
    await chrome.storage.session.set({ lastQuiz: quiz });
    return { ok: true, quiz };

  } catch (error) {
    console.error("Quiz generation error:", error);
    return {
      ok: false,
      error: `Failed to generate quiz: ${error.message}`
    };
  }
}

// Call OpenAI-compatible API
async function callAIAPI(text, settings) {
  console.log('callAIAPI called with settings:', settings);
  
  let endpoint = settings.apiEndpoint || 'https://api.openai.com/v1/chat/completions';
  const model = settings.model || 'gpt-4o-mini';
  const temperature = settings.temperature || 0.3;
  const provider = settings.apiProvider || 'openai';
  
  console.log('API call parameters:', { endpoint, model, temperature, provider });

  const prompt = `Generate exactly 3 multiple-choice questions from the following text. Each question should have 4 options (A, B, C, D) with one correct answer and a brief explanation.

Text: "${text}"

Return ONLY a valid JSON object with this exact structure:
{
  "questions": [
    {
      "question": "string",
      "choices": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "answer": "A|B|C|D",
      "explanation": "string"
    },
    { ... },
    { ... }
  ]
}

Do not include any other text or formatting.`;

  let requestBody;
  let headers;

  if (provider === 'gemini') {
    // Gemini API format - use v1 instead of v1beta
    endpoint = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${settings.apiKey}`;
    
    requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: temperature,
        maxOutputTokens: 1000
      }
    };
    headers = {
      'Content-Type': 'application/json'
    };
  } else {
    // OpenAI API format
    requestBody = {
      model: model,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: temperature,
      max_tokens: 1000
    };
    headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.apiKey}`
    };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(requestBody)
  });

  console.log('API response status:', response.status);
  
  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      errorData = { error: { message: response.statusText } };
    }
    console.error('API Error response:', errorData);
    throw new Error(`API Error ${response.status}: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  let content;

  if (provider === 'gemini') {
    content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  } else {
    content = data.choices?.[0]?.message?.content;
  }

  if (!content) {
    throw new Error("No response content from API");
  }

  // Parse JSON from response
  let quiz;
  try {
    // Try to extract JSON from response if it contains extra text
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      quiz = JSON.parse(jsonMatch[0]);
    } else {
      quiz = JSON.parse(content);
    }
  } catch (parseError) {
    throw new Error(`Invalid JSON response from AI: ${parseError.message}`);
  }

  // Validate quiz structure
  if (!validateQuizStructure(quiz)) {
    throw new Error("Invalid quiz structure returned by AI");
  }

  return quiz;
}

// Validate quiz structure
function validateQuizStructure(quiz) {
  if (!quiz || !quiz.questions || !Array.isArray(quiz.questions)) {
    return false;
  }

  if (quiz.questions.length !== 3) {
    return false;
  }

  for (const question of quiz.questions) {
    if (!question.question || !question.choices || !question.answer || !question.explanation) {
      return false;
    }

    if (!Array.isArray(question.choices) || question.choices.length !== 4) {
      return false;
    }

    if (!['A', 'B', 'C', 'D'].includes(question.answer)) {
      return false;
    }

    // Validate choice format
    for (let i = 0; i < question.choices.length; i++) {
      const expectedPrefix = String.fromCharCode(65 + i) + ') ';
      if (!question.choices[i].startsWith(expectedPrefix)) {
        return false;
      }
    }
  }

  return true;
}

// Generate simple offline quiz as fallback
function generateOfflineQuiz(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const words = text.toLowerCase().match(/\b\w{4,}\b/g) || [];
  const uniqueWords = [...new Set(words)].slice(0, 20);

  const questions = [];

  // Question 1: What is the main topic?
  const topicWords = uniqueWords.slice(0, 4);
  questions.push({
    question: "What is the main topic discussed in the text?",
    choices: [
      `A) ${topicWords[0] || 'Technology'}`,
      `B) ${topicWords[1] || 'Science'}`,
      `C) ${topicWords[2] || 'History'}`,
      `D) ${topicWords[3] || 'Education'}`
    ],
    answer: "A",
    explanation: "This is a basic question generated from the most frequent words in the text."
  });

  // Question 2: How many sentences approximately?
  const sentenceCount = Math.min(sentences.length, 20);
  const options = [
    sentenceCount,
    Math.max(1, sentenceCount - 2),
    sentenceCount + 3,
    Math.max(1, sentenceCount - 5)
  ].sort(() => Math.random() - 0.5);

  questions.push({
    question: `Approximately how many sentences are in this text?`,
    choices: [
      `A) ${options[0]}`,
      `B) ${options[1]}`,
      `C) ${options[2]}`,
      `D) ${options[3]}`
    ],
    answer: options.indexOf(sentenceCount) === 0 ? "A" : 
            options.indexOf(sentenceCount) === 1 ? "B" :
            options.indexOf(sentenceCount) === 2 ? "C" : "D",
    explanation: `The text contains approximately ${sentenceCount} sentences.`
  });

  // Question 3: Word length question
  const avgWordLength = Math.round(words.reduce((sum, word) => sum + word.length, 0) / words.length);
  const lengthOptions = [
    avgWordLength,
    avgWordLength + 1,
    avgWordLength - 1,
    avgWordLength + 2
  ].sort(() => Math.random() - 0.5);

  questions.push({
    question: "What is the average word length in this text?",
    choices: [
      `A) ${lengthOptions[0]} characters`,
      `B) ${lengthOptions[1]} characters`,
      `C) ${lengthOptions[2]} characters`,
      `D) ${lengthOptions[3]} characters`
    ],
    answer: lengthOptions.indexOf(avgWordLength) === 0 ? "A" : 
            lengthOptions.indexOf(avgWordLength) === 1 ? "B" :
            lengthOptions.indexOf(avgWordLength) === 2 ? "C" : "D",
    explanation: `The average word length is approximately ${avgWordLength} characters.`
  });

  return { questions };
}
