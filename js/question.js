/**
 * Question Class - Handles single question UI and logic
 */
export default class Question {
  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    
    // Decode data immediately
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.wrongAnswers = this.questionData.incorrect_answers.map(ans => this.decodeHtml(ans));
    
    this.allAnswers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15; // 15
    // seconds per question

    // --- Audio Sounds ---
    // يمكنك استبدال هذه الروابط بملفات صوتية محلية مثل './sounds/correct.mp3'
    this.correctSound = new Audio('./co/correct.mp3');
    this.wrongSound = new Audio('./co/false.mp3');
    this.tickSound = new Audio('./co/timer.mp3');
    
    // تقليل صوت التكتكة قليلاً
    this.tickSound.volume = 0.5;
  }

  decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  }

  shuffleAnswers() {
    const answers = [...this.wrongAnswers, this.correctAnswer];
    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [answers[i], answers[j]] = [answers[j], answers[i]];
    }
    return answers;
  }

  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
  }

  getCategoryIcon(categoryName) {
      if (categoryName.includes('Science') || categoryName.includes('Nature')) return '<i class="fa-solid fa-flask"></i>';
      if (categoryName.includes('Computer') || categoryName.includes('Tech')) return '<i class="fa-solid fa-laptop-code"></i>';
      if (categoryName.includes('Sport')) return '<i class="fa-solid fa-futbol"></i>';
      if (categoryName.includes('History')) return '<i class="fa-solid fa-landmark"></i>';
      if (categoryName.includes('Art') || categoryName.includes('Entertainment')) return '<i class="fa-solid fa-music"></i>';
      return '<i class="fa-solid fa-bookmark"></i>';
  }

  getDifficultyIcon(difficulty) {
      if (difficulty === 'hard') return '<i class="fa-solid fa-skull"></i>';
      if (difficulty === 'medium') return '<i class="fa-solid fa-face-meh"></i>';
      return '<i class="fa-solid fa-face-smile"></i>';
  }

  displayQuestion() {
    const progress = this.getProgress();
    const categoryIcon = this.getCategoryIcon(this.category);
    const difficultyIcon = this.getDifficultyIcon(this.quiz.difficulty);
    
    // Generate answers HTML
    const answersHtml = this.allAnswers.map((answer, i) => `
      <button class="answer-btn" data-answer="${answer}">
        <span class="answer-key">${i + 1}</span>
        <span class="answer-text">${answer}</span>
      </button>
    `).join('');

    // HTML Structure
    this.container.innerHTML = `
      <div class="game-card question-card">
        
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Question ${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${progress}%"></div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-badge category">
            ${categoryIcon}
            <span>${this.category}</span>
          </div>
          <div class="stat-badge difficulty ${this.quiz.difficulty}">
            ${difficultyIcon}
            <span>${this.quiz.difficulty}</span>
          </div>
          <div class="stat-badge timer" id="timerBadge">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value" id="timerValue">${this.timeRemaining}</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
        </div>

        <h2 class="question-text">${this.question}</h2>

        <div class="answers-grid">
          ${answersHtml}
        </div>

        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-${this.allAnswers.length} to select
        </p>

        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.quiz.score}</div>
          </div>
        </div>
      </div>
    `;

    this.addEventListeners();
    this.startTimer();
  }

  addEventListeners() {
    const buttons = this.container.querySelectorAll('.answer-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => this.checkAnswer(e.currentTarget));
    });

    // Keyboard support
    this.keyHandler = (e) => {
      const key = parseInt(e.key);
      if (key >= 1 && key <= this.allAnswers.length && !this.answered) {
        const buttons = this.container.querySelectorAll('.answer-btn');
        if (buttons[key - 1]) this.checkAnswer(buttons[key - 1]);
      }
    };
    document.addEventListener('keydown', this.keyHandler);
  }

  removeEventListeners() {
    document.removeEventListener('keydown', this.keyHandler);
  }

  startTimer() {
    const timerValue = document.getElementById('timerValue');
    const timerBadge = document.getElementById('timerBadge');

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      if (timerValue) timerValue.textContent = this.timeRemaining;

      // عند الوصول لـ 10 ثواني أو أقل
      if (this.timeRemaining <= 10 && timerBadge) {
        timerBadge.classList.add('warning');
        
        // تشغيل صوت التكتكة إذا لم يكن الوقت قد انتهى
        if (this.timeRemaining > 0) {
            this.tickSound.currentTime = 0; // إعادة الصوت للبداية
            this.tickSound.play().catch(e => {}); // catch لتجنب الأخطاء في بعض المتصفحات
        }
      }

      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  stopTimer() {
    clearInterval(this.timerInterval);
  }

  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();
    
    // تشغيل صوت الخطأ عند انتهاء الوقت
    this.wrongSound.play().catch(e => {});

    // Create message
    const messageDiv = document.createElement('div');
    messageDiv.className = 'time-up-message';
    messageDiv.innerHTML = '<i class="fa-solid fa-clock"></i> TIME\'S UP!';
    
    const questionText = this.container.querySelector('.question-text');
    if (questionText) {
       questionText.insertAdjacentElement('afterend', messageDiv);
    }

    this.highlightCorrectAnswer();
    
    // Disable all
    const buttons = this.container.querySelectorAll('.answer-btn');
    buttons.forEach(btn => btn.classList.add('disabled'));

    this.animateQuestion(2500);
  }

  checkAnswer(choiceElement) {
    if (this.answered) return;
    this.answered = true;
    this.stopTimer();
    this.removeEventListeners();

    const selectedAnswer = choiceElement.dataset.answer;
    const isCorrect = selectedAnswer === this.correctAnswer;

    if (isCorrect) {
      // تشغيل صوت الإجابة الصحيحة
      this.correctSound.play().catch(e => {});
      
      choiceElement.classList.add('correct');
      this.quiz.incrementScore();
      // Update score display immediately
      const scoreDisplay = this.container.querySelector('.score-item-value');
      if (scoreDisplay) scoreDisplay.textContent = this.quiz.score;
    } else {
      // تشغيل صوت الإجابة الخاطئة
      this.wrongSound.play().catch(e => {});
      
      choiceElement.classList.add('wrong');
      this.highlightCorrectAnswer();
    }

    // Disable all others
    const buttons = this.container.querySelectorAll('.answer-btn');
    buttons.forEach(btn => {
      if (btn !== choiceElement) btn.classList.add('disabled');
    });

    this.animateQuestion(2000);
  }

  highlightCorrectAnswer() {
    const buttons = this.container.querySelectorAll('.answer-btn');
    buttons.forEach(btn => {
      if (btn.dataset.answer === this.correctAnswer) {
        btn.classList.add('correct-reveal');
        btn.classList.remove('disabled');
      }
    });
  }

  getNextQuestion() {
    const hasNext = this.quiz.nextQuestion();
    if (hasNext) {
      // Create and display next question
      const nextQ = new Question(this.quiz, this.container, this.onQuizEnd);
      nextQ.displayQuestion();
    } else {
      // Show results
      this.container.innerHTML = this.quiz.endQuiz();
    }
  }

  animateQuestion(duration) {
    setTimeout(() => {
      const card = this.container.querySelector('.question-card');
      if(card) card.classList.add('exit');
      
      setTimeout(() => {
        this.getNextQuestion();
      }, 400); // Wait for exit animation
    }, duration);
  }
}