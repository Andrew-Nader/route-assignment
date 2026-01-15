/**
 * Quiz Class - Manages the game state
 */
export default class Quiz {
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = parseInt(numberOfQuestions);
    this.playerName = playerName;
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }

  async getQuestions() {
    const url = this.buildApiUrl();
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      
      if (data.response_code === 0) {
        this.questions = data.results;
        return this.questions;
      } else {
        throw new Error('API Error Code: ' + data.response_code);
      }
    } catch (error) {
      throw error;
    }
  }

  buildApiUrl() {
    // تم التعديل لاستخدام الرابط الأساسي الذي طلبته مع الحفاظ على مرونة البارامترات
    // الرابط الأساسي: https://opentdb.com/api.php?amount=10
    
    // نستخدم numberOfQuestions بدلاً من الرقم الثابت 10 لكي يعمل مع اختيار المستخدم
    let url = `https://opentdb.com/api.php?amount=${this.numberOfQuestions}`;
    
    // إضافة التصنيف إذا تم اختياره
    if (this.category) url += `&category=${this.category}`;
    
    // إضافة الصعوبة إذا تم اختيارها
    if (this.difficulty) url += `&difficulty=${this.difficulty}`;
    
    // نوع الأسئلة (اختيار من متعدد)
    url += `&type=multiple`;
    
    return url;
  }

  incrementScore() {
    this.score++;
  }

  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex];
  }

  nextQuestion() {
    this.currentQuestionIndex++;
    return this.currentQuestionIndex < this.questions.length;
  }

  // --- High Score Logic ---

  getHighScores() {
    try {
      const storedScores = localStorage.getItem('quizHighScores');
      return storedScores ? JSON.parse(storedScores) : [];
    } catch (error) {
      return [];
    }
  }

  saveHighScore() {
    const highScores = this.getHighScores();
    const percentage = Math.round((this.score / this.numberOfQuestions) * 100);
    
    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: percentage,
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString()
    };

    highScores.push(newScore);
    
    // Sort by percentage (highest first)
    highScores.sort((a, b) => b.percentage - a.percentage);
    
    // Keep only top 5 or 10
    highScores.splice(5); 

    localStorage.setItem('quizHighScores', JSON.stringify(highScores));
  }

  isHighScore() {
    const highScores = this.getHighScores();
    const currentPercentage = Math.round((this.score / this.numberOfQuestions) * 100);
    
    if (highScores.length < 5) return true;
    
    // Check if better than the lowest score
    return currentPercentage > highScores[highScores.length - 1].percentage;
  }

  // --- End Quiz & Generate HTML ---

  endQuiz() {
    const percentage = Math.round((this.score / this.numberOfQuestions) * 100);
    
    // Check and Save High Score
    const isNewRecord = this.isHighScore();
    if (isNewRecord) {
      this.saveHighScore();
    }
    
    // Get Updated Leaderboard
    const highScores = this.getHighScores();
    
    // Generate Leaderboard List HTML
    const leaderboardHtml = highScores.map((s, index) => {
      let rankClass = '';
      if (index === 0) rankClass = 'gold';
      else if (index === 1) rankClass = 'silver';
      else if (index === 2) rankClass = 'bronze';
      
      return `
        <li class="leaderboard-item ${rankClass}">
          <span class="leaderboard-rank">#${index + 1}</span>
          <span class="leaderboard-name">${s.name}</span>
          <span class="leaderboard-score">${s.percentage}%</span>
        </li>
      `;
    }).join('');

    // Return exact HTML structure as requested
    return `
      <div class="game-card results-card">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>
        
        ${isNewRecord ? `
        <div class="new-record-badge">
          <i class="fa-solid fa-star"></i> New High Score!
        </div>` : ''}
        
        <div class="leaderboard">
          <h4 class="leaderboard-title">
            <i class="fa-solid fa-trophy"></i> Leaderboard
          </h4>
          <ul class="leaderboard-list">
            ${leaderboardHtml}
          </ul>
        </div>
        
        <div class="action-buttons">
          <button class="btn-restart" onclick="location.reload()">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>
    `;
  }
}