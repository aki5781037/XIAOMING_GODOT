/**
 * 小明乐园 - 速算游戏页面
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Math = {
  state: 'select', // select | playing | result
  difficulty: 1,
  questions: [],
  currentQ: 0,
  correct: 0,
  wrong: 0,
  combo: 0,
  maxCombo: 0,
  totalCoins: 0,
  timer: null,
  timeLeft: 60,
  locked: false,

  render(container) {
    this.state = 'select';
    container.innerHTML = `
      <!-- 宇宙星空背景 -->
      <div class="space-universe">
        <div class="space-stars"></div>
      </div>
      
      <!-- 居中放置的悬浮答题舱 -->
      <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: var(--space-md); position: relative; z-index: 5;">
        <div class="quiz-cabin" id="math-root">
          <h2 style="font-family: var(--font-display); color: var(--c-primary); margin-bottom: var(--space-lg); font-size: 1.8rem; text-align: center;">🔢 速算挑战星</h2>
          
          <div class="difficulty-grid" style="display: grid; grid-template-columns: 1fr; gap: var(--space-md); margin-bottom: var(--space-xl); text-align: left;">
            <div class="difficulty-card" data-diff="1" style="display: flex; align-items: center; gap: var(--space-md); background: rgba(108,92,231,0.05); padding: var(--space-md); border-radius: var(--radius-lg); cursor: pointer; border: 2px solid transparent; transition: all var(--transition-normal);">
              <div style="font-size: 2rem;">⭐</div>
              <div style="flex: 1">
                <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-text-primary);">简单模式</div>
                <div style="font-size: 0.85rem; color: var(--c-text-secondary); margin-top: 2px;">10以内加减法</div>
              </div>
              <div style="font-family: var(--font-display); color: var(--c-coin); font-weight: 700;">⭐5/题</div>
            </div>
            
            <div class="difficulty-card" data-diff="2" style="display: flex; align-items: center; gap: var(--space-md); background: rgba(108,92,231,0.05); padding: var(--space-md); border-radius: var(--radius-lg); cursor: pointer; border: 2px solid transparent; transition: all var(--transition-normal);">
              <div style="font-size: 2rem;">⭐⭐</div>
              <div style="flex: 1">
                <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-text-primary);">中等模式</div>
                <div style="font-size: 0.85rem; color: var(--c-text-secondary); margin-top: 2px;">100以内加减法</div>
              </div>
              <div style="font-family: var(--font-display); color: var(--c-coin); font-weight: 700;">⭐10/题</div>
            </div>
            
            <div class="difficulty-card" data-diff="3" style="display: flex; align-items: center; gap: var(--space-md); background: rgba(108,92,231,0.05); padding: var(--space-md); border-radius: var(--radius-lg); cursor: pointer; border: 2px solid transparent; transition: all var(--transition-normal);">
              <div style="font-size: 2rem;">⭐⭐⭐</div>
              <div style="flex: 1">
                <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-text-primary);">困难模式</div>
                <div style="font-size: 0.85rem; color: var(--c-text-secondary); margin-top: 2px;">乘除法与混合运算</div>
              </div>
              <div style="font-family: var(--font-display); color: var(--c-coin); font-weight: 700;">⭐20/题</div>
            </div>
          </div>
          
          <button class="btn btn--block btn--back-map" id="btn-back-home">🚀 返回星际地图</button>
        </div>
      </div>
    `;
  },

  afterRender() {
    // 绑定难度卡片悬停和点击
    document.querySelectorAll('.difficulty-card').forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.borderColor = 'var(--c-primary-light)';
        card.style.background = 'rgba(108,92,231,0.08)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.borderColor = 'transparent';
        card.style.background = 'rgba(108,92,231,0.05)';
      });
      card.addEventListener('click', () => {
        this.difficulty = parseInt(card.dataset.diff);
        this._startGame();
      });
    });
    
    document.getElementById('btn-back-home')?.addEventListener('click', () => {
      App.Router.navigate('home');
    });
  },

  _generateQuestion() {
    const d = this.difficulty;
    let a, b, op, answer;
    if (d === 1) {
      a = App.Utils.randomInt(1, 10);
      b = App.Utils.randomInt(1, 10);
      op = Math.random() > 0.5 ? '+' : '-';
      if (op === '-' && a < b) [a, b] = [b, a];
      answer = op === '+' ? a + b : a - b;
    } else if (d === 2) {
      a = App.Utils.randomInt(10, 99);
      b = App.Utils.randomInt(10, 99);
      op = Math.random() > 0.5 ? '+' : '-';
      if (op === '-' && a < b) [a, b] = [b, a];
      answer = op === '+' ? a + b : a - b;
    } else {
      const r = Math.random();
      if (r < 0.3) { a = App.Utils.randomInt(2, 12); b = App.Utils.randomInt(2, 12); op = '×'; answer = a * b; }
      else if (r < 0.6) { b = App.Utils.randomInt(2, 12); answer = App.Utils.randomInt(1, 12); a = b * answer; op = '÷'; }
      else { a = App.Utils.randomInt(10, 50); b = App.Utils.randomInt(10, 50); op = Math.random() > 0.5 ? '+' : '-'; if (op === '-' && a < b) [a, b] = [b, a]; answer = op === '+' ? a + b : a - b; }
    }
    // 生成干扰项
    const options = new Set([answer]);
    while (options.size < 4) {
      let fake = answer + App.Utils.randomInt(-5, 5);
      if (fake < 0) fake = App.Utils.randomInt(0, answer + 10);
      if (fake !== answer) options.add(fake);
    }
    return { text: `${a} ${op} ${b} = ?`, answer, options: App.Utils.shuffleArray([...options]) };
  },

  _startGame() {
    this.questions = [];
    for (let i = 0; i < 10; i++) this.questions.push(this._generateQuestion());
    this.currentQ = 0;
    this.correct = 0;
    this.wrong = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.totalCoins = 0;
    this.timeLeft = 60;
    this.locked = false;
    this.state = 'playing';
    this._renderQuestion();
    this._startTimer();
  },

  _startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.timeLeft--;
      const timerEl = document.getElementById('math-timer');
      if (timerEl) {
        timerEl.textContent = '⏱️ ' + this.timeLeft + '秒';
        if (this.timeLeft <= 10) {
          timerEl.parentElement.style.background = 'rgba(255, 107, 107, 0.15)';
          timerEl.parentElement.style.color = 'var(--c-danger)';
        }
      }
      if (this.timeLeft <= 0) { clearInterval(this.timer); this._showResult(); }
    }, 1000);
  },

  _renderQuestion() {
    const q = this.questions[this.currentQ];
    const root = document.getElementById('math-root');
    if (!root) return;
    
    root.innerHTML = `
      <!-- 答题顶栏 -->
      <div class="game-topbar" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-md); font-family: var(--font-display); color: var(--c-text-secondary); font-size: 0.95rem;">
        <div class="game-timer" style="background: rgba(108, 92, 231, 0.1); padding: 4px 12px; border-radius: var(--radius-full); transition: all 0.3s ease;">
          <span id="math-timer">⏱️ ${this.timeLeft}秒</span>
        </div>
        <div style="font-weight: 700;">第 ${this.currentQ + 1} / 10 题</div>
        <div style="color: var(--c-success); font-weight: 700;">✅ ${this.correct}  ❌ ${this.wrong}</div>
      </div>
      
      <!-- 算术核心展示板 -->
      <div class="math-problem" style="margin: var(--space-lg) 0; min-height: 100px; display: flex; flex-direction: column; justify-content: center; align-items: center;">
        <div class="math-problem__text" style="font-size: 3.5rem; font-family: var(--font-display); color: var(--c-primary); text-shadow: 0 4px 10px rgba(108,92,231,0.1);">${q.text}</div>
        ${this.combo >= 3 ? `<div class="math-problem__combo" style="color: var(--c-accent-orange); font-family: var(--font-display); font-size: 1.1rem; font-weight: 800; margin-top: var(--space-sm); animation: bounce 1s infinite;">🔥 ${this.combo} 连击!</div>` : ''}
      </div>
      
      <!-- 胶囊选项网格 -->
      <div class="math-answers" id="math-answers" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-md); margin-bottom: var(--space-lg);">
        ${q.options.map((opt, idx) => `<button class="btn btn--capsule btn--capsule-opt${idx+1}" data-val="${opt}">${opt}</button>`).join('')}
      </div>
      
      <!-- 中途放弃 -->
      <button class="btn btn--sm btn--ghost" id="btn-abort-game" style="color: var(--c-text-light)">🚀 放弃返回</button>
    `;
    
    // 绑定答案点击
    document.getElementById('math-answers')?.querySelectorAll('.btn--capsule').forEach(btn => {
      btn.addEventListener('click', () => this._checkAnswer(parseInt(btn.dataset.val), btn));
    });

    document.getElementById('btn-abort-game')?.addEventListener('click', () => {
      clearInterval(this.timer);
      App.Router.navigate('home');
    });
  },

  _checkAnswer(val, btnEl) {
    if (this.locked) return;
    this.locked = true;
    const q = this.questions[this.currentQ];
    const reward = App.Constants.DIFFICULTY[this.difficulty].coinReward;
    
    // 清除选项上的其他样式，方便展现正误
    const allButtons = document.querySelectorAll('.btn--capsule');
    
    if (val === q.answer) {
      btnEl.style.background = 'linear-gradient(135deg, var(--c-success) 0%, var(--c-secondary-light) 100%)';
      btnEl.style.color = 'white';
      btnEl.style.borderColor = 'transparent';
      
      this.correct++;
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      const earned = reward + (this.combo >= 5 ? 5 : 0);
      this.totalCoins += earned;
      App.Store.addCoins(earned, '速算答对');
      App.Store.addExp(5);
    } else {
      btnEl.style.background = 'linear-gradient(135deg, var(--c-danger) 0%, #ff8a8a 100%)';
      btnEl.style.color = 'white';
      btnEl.style.borderColor = 'transparent';
      
      this.wrong++;
      this.combo = 0;
      
      // 找出正确的按钮标绿
      allButtons.forEach(b => {
        if (parseInt(b.dataset.val) === q.answer) {
          b.style.background = 'linear-gradient(135deg, var(--c-success) 0%, var(--c-secondary-light) 100%)';
          b.style.color = 'white';
          b.style.borderColor = 'transparent';
        }
      });
    }
    
    // 渐进下一题
    setTimeout(() => {
      this.currentQ++;
      this.locked = false;
      if (this.currentQ >= 10) { clearInterval(this.timer); this._showResult(); }
      else this._renderQuestion();
    }, 850);
  },

  _showResult() {
    this.state = 'result';
    App.Store.incrementStat('math_correct', this.correct);
    App.Store.incrementStat('math_total', 10);
    App.Store.incrementStat('tasks_completed', 1);
    const newAch = App.Store.checkAchievements();
    const accuracy = Math.round(this.correct / 10 * 100);
    const root = document.getElementById('math-root');
    if (!root) return;
    
    root.innerHTML = `
      <h2 style="font-family: var(--font-display); font-size: 2rem; color: var(--c-primary); margin-bottom: var(--space-md); text-align: center;">
        ${accuracy >= 80 ? '太棒了! 🎉' : accuracy >= 50 ? '不错哦! 👏' : '继续加油! 💪'}
      </h2>
      
      <!-- 统计指标格 -->
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-sm); margin: var(--space-xl) 0;">
        <div style="background: rgba(108, 92, 231, 0.05); padding: var(--space-sm); border-radius: var(--radius-md); text-align: center;">
          <div style="font-size: 1.3rem; font-weight: 800; color: var(--c-primary);">${this.correct}/10</div>
          <div style="font-size: 0.75rem; color: var(--c-text-secondary); margin-top: 2px;">答对题数</div>
        </div>
        <div style="background: rgba(108, 92, 231, 0.05); padding: var(--space-sm); border-radius: var(--radius-md); text-align: center;">
          <div style="font-size: 1.3rem; font-weight: 800; color: var(--c-primary);">${accuracy}%</div>
          <div style="font-size: 0.75rem; color: var(--c-text-secondary); margin-top: 2px;">正确率</div>
        </div>
        <div style="background: rgba(108, 92, 231, 0.05); padding: var(--space-sm); border-radius: var(--radius-md); text-align: center;">
          <div style="font-size: 1.3rem; font-weight: 800; color: var(--c-primary);">${this.maxCombo}</div>
          <div style="font-size: 0.75rem; color: var(--c-text-secondary); margin-top: 2px;">最大连击</div>
        </div>
        <div style="background: rgba(108, 92, 231, 0.05); padding: var(--space-sm); border-radius: var(--radius-md); text-align: center;">
          <div style="font-size: 1.3rem; font-weight: 800; color: var(--c-primary);">${60 - this.timeLeft}秒</div>
          <div style="font-size: 0.75rem; color: var(--c-text-secondary); margin-top: 2px;">用时</div>
        </div>
      </div>
      
      <!-- 金币奖励 -->
      <div style="font-family: var(--font-display); font-size: 1.6rem; color: var(--c-coin); margin-bottom: var(--space-xl); text-align: center; font-weight: 800;">
        ⭐ +${this.totalCoins} 星币
      </div>
      
      <!-- 控制按钮 -->
      <div style="display: flex; gap: var(--space-md); justify-content: center;">
        <button class="btn btn--primary" id="btn-retry" style="flex: 1">再来一次</button>
        <button class="btn btn--ghost btn--back-map" id="btn-result-home" style="flex: 1">🚀 返回星际地图</button>
      </div>
    `;
    
    if (accuracy === 100) App.Components.Confetti.fire();
    if (newAch.length > 0) {
      setTimeout(() => App.Components.Toast.show(`🏆 解锁成就: ${newAch[0].title}!`, 'success'), 600);
    }
    
    document.getElementById('btn-retry')?.addEventListener('click', () => {
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });
    document.getElementById('btn-result-home')?.addEventListener('click', () => {
      App.Router.navigate('home');
    });
  },

  destroy() {
    clearInterval(this.timer);
    this.timer = null;
    this.state = 'select';
  }
};
