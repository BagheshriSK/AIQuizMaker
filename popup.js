// AI Quiz Maker - Popup Script
// Handles UI state management, quiz generation, and grading

let currentQuiz = null;
let userAnswers = {};

// DOM elements
const initialState = document.getElementById('initialState');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const quizState = document.getElementById('quizState');
const resultsState = document.getElementById('resultsState');

const generateBtn = document.getElementById('generateBtn');
const retryBtn = document.getElementById('retryBtn');
const checkAnswersBtn = document.getElementById('checkAnswersBtn');
const newQuizBtn = document.getElementById('newQuizBtn');
const optionsBtn = document.getElementById('optionsBtn');
const optionsLink = document.getElementById('optionsLink');

const errorMessage = document.getElementById('errorMessage');
const questionsContainer = document.getElementById('questionsContainer');
const resultsContainer = document.getElementById('resultsContainer');
const scoreText = document.getElementById('scoreText');

// Event listeners
generateBtn.addEventListener('click', generateQuiz);
retryBtn.addEventListener('click', generateQuiz);
checkAnswersBtn.addEventListener('click', checkAnswers);
newQuizBtn.addEventListener('click', resetToInitial);
optionsBtn.addEventListener('click', openOptions);
optionsLink.addEventListener('click', openOptions);

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  // Check if there's a cached quiz
  const cachedQuiz = await chrome.storage.session.get('lastQuiz');
  if (cachedQuiz.lastQuiz) {
    currentQuiz = cachedQuiz.lastQuiz;
    showQuizState();
    renderQuiz(currentQuiz);
  } else {
    showInitialState();
  }
});

// Generate quiz from page selection
async function generateQuiz() {
  showLoadingState();
  
  try {
    // Try to get active tab and inject content script directly
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    
    if (!tab) {
      throw new Error('No active tab found');
    }

    // Execute content script directly in the current tab
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: getPageTextFunction
    });

    const textResult = results[0].result;
    
    if (!textResult || !textResult.success) {
      throw new Error(textResult?.error || 'Failed to get page text');
    }

    // Generate quiz
    const response = await chrome.runtime.sendMessage({
      type: "GENERATE_QUIZ",
      text: textResult.text
    });

    if (!response || !response.ok) {
      throw new Error(response?.error || 'Failed to generate quiz');
    }

    currentQuiz = response.quiz;
    userAnswers = {};
    showQuizState();
    renderQuiz(currentQuiz);

  } catch (error) {
    console.error('Quiz generation error:', error);
    showErrorState(error.message);
  }
}

// Function to inject into the page to get text
function getPageTextFunction() {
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
    let text = document.body.textContent || document.body.innerText || '';
    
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

    if (text.length < 50) {
      return {
        success: false,
        error: 'No readable content found on this page'
      };
    }

    return {
      success: true,
      text: text,
      source: 'page'
    };

  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Render quiz questions
function renderQuiz(quiz) {
  questionsContainer.innerHTML = '';
  
  quiz.questions.forEach((question, index) => {
    const questionDiv = createQuestionElement(question, index);
    questionsContainer.appendChild(questionDiv);
  });
}

// Create question element
function createQuestionElement(question, index) {
  const div = document.createElement('div');
  div.className = 'question';
  div.innerHTML = `
    <div class="question-header">${index + 1}. ${question.question}</div>
    <ul class="choices">
      ${question.choices.map((choice, choiceIndex) => `
        <li class="choice">
          <input type="radio" id="q${index}_${choiceIndex}" name="q${index}" value="${String.fromCharCode(65 + choiceIndex)}">
          <label for="q${index}_${choiceIndex}">${choice}</label>
        </li>
      `).join('')}
    </ul>
  `;

  // Add event listeners for radio buttons
  const radioButtons = div.querySelectorAll('input[type="radio"]');
  radioButtons.forEach(radio => {
    radio.addEventListener('change', () => {
      userAnswers[index] = radio.value;
    });
  });

  return div;
}

// Check answers and show results
function checkAnswers() {
  if (!currentQuiz) return;

  const totalQuestions = currentQuiz.questions.length;
  let correctAnswers = 0;
  const results = [];

  // Check each answer
  currentQuiz.questions.forEach((question, index) => {
    const userAnswer = userAnswers[index];
    const isCorrect = userAnswer === question.answer;
    
    if (isCorrect) {
      correctAnswers++;
    }

    results.push({
      question: question,
      userAnswer: userAnswer || 'No answer',
      isCorrect: isCorrect,
      index: index
    });
  });

  // Show results
  showResultsState();
  renderResults(results, correctAnswers, totalQuestions);
}

// Render results
function renderResults(results, correctAnswers, totalQuestions) {
  scoreText.textContent = `${correctAnswers} / ${totalQuestions}`;
  
  resultsContainer.innerHTML = '';
  
  results.forEach(result => {
    const resultDiv = createResultElement(result);
    resultsContainer.appendChild(resultDiv);
  });
}

// Create result element
function createResultElement(result) {
  const div = document.createElement('div');
  div.className = `result ${result.isCorrect ? 'correct' : 'incorrect'}`;
  
  const statusText = result.isCorrect ? 'Correct' : 'Incorrect';
  const statusClass = result.isCorrect ? 'correct' : 'incorrect';
  
  div.innerHTML = `
    <div class="result-header">
      <span class="result-status ${statusClass}">${statusText}</span>
      <div class="result-question">${result.index + 1}. ${result.question.question}</div>
    </div>
    <div class="result-answer">
      <strong>Your answer:</strong> ${result.userAnswer}
      ${!result.isCorrect ? `<br><strong>Correct answer:</strong> ${result.question.answer}` : ''}
    </div>
    <div class="result-explanation">
      <strong>Explanation:</strong> ${result.question.explanation}
    </div>
  `;
  
  return div;
}

// Show different states
function showInitialState() {
  hideAllStates();
  initialState.classList.remove('hidden');
}

function showLoadingState() {
  hideAllStates();
  loadingState.classList.remove('hidden');
}

function showErrorState(message) {
  hideAllStates();
  errorMessage.textContent = message;
  errorState.classList.remove('hidden');
}

function showQuizState() {
  hideAllStates();
  quizState.classList.remove('hidden');
}

function showResultsState() {
  hideAllStates();
  resultsState.classList.remove('hidden');
}

function hideAllStates() {
  [initialState, loadingState, errorState, quizState, resultsState].forEach(state => {
    state.classList.add('hidden');
  });
}

// Reset to initial state
function resetToInitial() {
  currentQuiz = null;
  userAnswers = {};
  chrome.storage.session.remove('lastQuiz');
  showInitialState();
}

// Open options page
function openOptions() {
  chrome.runtime.openOptionsPage();
}

// Handle keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Enter key to generate quiz when in initial state
  if (e.key === 'Enter' && !initialState.classList.contains('hidden')) {
    generateQuiz();
  }
  
  // Enter key to check answers when in quiz state
  if (e.key === 'Enter' && !quizState.classList.contains('hidden')) {
    checkAnswers();
  }
  
  // Escape key to reset
  if (e.key === 'Escape') {
    resetToInitial();
  }
});

// Handle popup focus
window.addEventListener('focus', () => {
  // Refresh the cached quiz display if needed
  if (currentQuiz && !quizState.classList.contains('hidden')) {
    // Quiz is already displayed, no need to refresh
  }
});
