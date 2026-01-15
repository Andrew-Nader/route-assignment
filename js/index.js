/**
 * Main Entry Point
 */
import Quiz from './quiz.js';
import Question from './question.js';

// DOM Elements
const quizOptionsForm = document.getElementById('quizOptions');
const playerNameInput = document.getElementById('playerName');
const categoryInput = document.getElementById('categoryMenu');
const difficultyInput = document.getElementById('difficultyOptions');
const questionsNumberInput = document.getElementById('questionsNumber');
const startQuizBtn = document.getElementById('startQuiz');
const questionsContainer = document.getElementById('questionsContainer');

let currentQuiz = null;

function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message || 'Failed to load questions. Please try again.'}</p>
      <button class="btn-play retry-btn" onclick="location.reload()">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;
}

function validateForm() {
   const num = parseInt(questionsNumberInput.value);
   if (!num || num < 1 || num > 50) {
      return { isValid: false, message: 'Please enter between 1 and 50 questions.' };
   }
   return { isValid: true };
}

function showFormError(message) {
   // Check if existing error exists
   const existing = document.querySelector('.form-error');
   if(existing) existing.remove();

   const errorDiv = document.createElement('div');
   errorDiv.className = 'form-error';
   errorDiv.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
   
   // Insert before start button
   startQuizBtn.parentNode.insertBefore(errorDiv, startQuizBtn);
   
   setTimeout(() => {
      errorDiv.remove();
   }, 3000);
}

async function startQuiz() {
  // 1. Validate
  const validation = validateForm();
  if (!validation.isValid) {
     showFormError(validation.message);
     return;
  }

  // 2. Get values
  const name = playerNameInput.value || 'Player';
  const category = categoryInput.value;
  const difficulty = difficultyInput.value;
  const amount = questionsNumberInput.value;

  // 3. Create instance
  currentQuiz = new Quiz(category, difficulty, amount, name);

  // 4. Update UI
  quizOptionsForm.classList.add('hidden');
  questionsContainer.classList.remove('hidden');
  showLoading();

  // 5. Fetch and Start
  try {
     const questions = await currentQuiz.getQuestions();
     if (questions && questions.length > 0) {
        // Hide loading is implicit as we overwrite container content
        const firstQuestion = new Question(currentQuiz, questionsContainer);
        firstQuestion.displayQuestion();
     } else {
        showError("No questions found for these settings.");
     }
  } catch (err) {
     console.error(err);
     showError("Failed to fetch questions. Check your internet connection.");
  }
}

// Event Listeners
startQuizBtn.addEventListener('click', startQuiz);