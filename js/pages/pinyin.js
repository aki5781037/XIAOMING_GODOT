/**
 * 小明乐园 - 拼音学习页面
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Pinyin = {
  mode: 'select', // select | learn | match | quiz | result
  subTab: 'shengmu',
  matchCards: [], flippedCards: [], matchedPairs: 0, matchMoves: 0,
  quizQuestions: [], quizCurrent: 0, quizCorrect: 0, quizCoins: 0,
  locked: false,

  render(container) {
    this.mode = 'select';
    container.innerHTML = `
      <!-- 宇宙星空背景 -->
      <div class="space-universe">
        <div class="space-stars"></div>
      </div>
      
      <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: var(--space-md); position: relative; z-index: 5;">
        <div class="quiz-cabin" id="pinyin-root" style="max-width: 580px;">
          <h2 style="font-family: var(--font-display); color: var(--c-primary); margin-bottom: var(--space-lg); font-size: 1.8rem;">🗣️ 拼音冒险星</h2>
          
          <div class="game-mode-grid" style="display: grid; grid-template-columns: 1fr; gap: var(--space-md); margin-bottom: var(--space-xl); text-align: left;">
            <div class="game-mode-card" data-mode="learn" style="display: flex; align-items: center; gap: var(--space-md); background: rgba(108,92,231,0.05); padding: var(--space-md); border-radius: var(--radius-lg); cursor: pointer; border: 2px solid transparent; transition: all var(--transition-normal);">
              <div style="font-size: 2.2rem;">📖</div>
              <div style="flex: 1">
                <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-text-primary);">声母韵母学习</div>
                <div style="font-size: 0.85rem; color: var(--c-text-secondary); margin-top: 2px;">认识拼音字母，了解发音</div>
              </div>
            </div>
            
            <div class="game-mode-card" data-mode="match" style="display: flex; align-items: center; gap: var(--space-md); background: rgba(108,92,231,0.05); padding: var(--space-md); border-radius: var(--radius-lg); cursor: pointer; border: 2px solid transparent; transition: all var(--transition-normal);">
              <div style="font-size: 2.2rem;">🎯</div>
              <div style="flex: 1">
                <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-text-primary);">拼音连连看</div>
                <div style="font-size: 0.85rem; color: var(--c-text-secondary); margin-top: 2px;">翻牌匹配汉字与拼音</div>
              </div>
              <div style="font-family: var(--font-display); color: var(--c-coin); font-weight: 700;">⭐10星币</div>
            </div>
            
            <div class="game-mode-card" data-mode="quiz" style="display: flex; align-items: center; gap: var(--space-md); background: rgba(108,92,231,0.05); padding: var(--space-md); border-radius: var(--radius-lg); cursor: pointer; border: 2px solid transparent; transition: all var(--transition-normal);">
              <div style="font-size: 2.2rem;">✍️</div>
              <div style="flex: 1">
                <div style="font-weight: 700; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-text-primary);">看字选拼音</div>
                <div style="font-size: 0.85rem; color: var(--c-text-secondary); margin-top: 2px;">选择汉字的正确拼音</div>
              </div>
              <div style="font-family: var(--font-display); color: var(--c-coin); font-weight: 700;">⭐2/题</div>
            </div>
          </div>
          
          <button class="btn btn--block btn--back-map" id="btn-back-home">🚀 返回星际地图</button>
        </div>
      </div>
    `;
  },

  afterRender() {
    // 绑定悬停和点击
    document.querySelectorAll('.game-mode-card').forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.borderColor = 'var(--c-primary-light)';
        card.style.background = 'rgba(108,92,231,0.08)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.borderColor = 'transparent';
        card.style.background = 'rgba(108,92,231,0.05)';
      });
      card.addEventListener('click', () => {
        this.mode = card.dataset.mode;
        if (this.mode === 'learn') this._showLearn();
        else if (this.mode === 'match') this._showMatch();
        else if (this.mode === 'quiz') this._showQuiz();
      });
    });
    
    document.getElementById('btn-back-home')?.addEventListener('click', () => {
      App.Router.navigate('home');
    });
  },

  // ===== 声母韵母学习 =====
  _showLearn() {
    const root = document.getElementById('pinyin-root');
    if (!root) return;
    root.style.maxWidth = '640px'; // 学习页面稍宽一点
    
    const isShengmu = this.subTab === 'shengmu';
    const items = isShengmu ? App.Constants.SHENGMU : App.Constants.YUNMU;
    
    root.innerHTML = `
      <div class="game-container">
        <div class="u-flex-between u-mb-md" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-lg);">
          <button class="btn btn--ghost btn--sm" id="btn-learn-back" style="padding: 8px 16px; min-height: auto;">返回</button>
          
          <div class="tab-bar" style="display: flex; background: rgba(108,92,231,0.08); padding: 4px; border-radius: var(--radius-full);">
            <div class="tab-btn ${isShengmu ? 'tab-btn--active' : ''}" data-tab="shengmu" style="padding: 6px 16px; border-radius: var(--radius-full); cursor: pointer; font-weight: 700; font-family: var(--font-display);">声母</div>
            <div class="tab-btn ${!isShengmu ? 'tab-btn--active' : ''}" data-tab="yunmu" style="padding: 6px 16px; border-radius: var(--radius-full); cursor: pointer; font-weight: 700; font-family: var(--font-display);">韵母</div>
          </div>
        </div>
        
        <div class="pinyin-card-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-sm); max-height: 320px; overflow-y: auto; padding-right: 4px;">
          ${items.map(p => `
            <div class="pinyin-item" data-pinyin="${p}" style="background: white; border: 2px solid #e2e8f0; border-radius: var(--radius-md); padding: 12px 6px; text-align: center; font-size: 1.5rem; font-weight: 800; cursor: pointer; font-family: var(--font-display); box-shadow: var(--shadow-sm); transition: all 0.2s;">
              ${p}
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    // 绑定点读点击
    document.querySelectorAll('.pinyin-item').forEach(item => {
      item.addEventListener('mouseenter', () => {
        item.style.borderColor = 'var(--c-primary-light)';
        item.style.transform = 'translateY(-2px)';
      });
      item.addEventListener('mouseleave', () => {
        item.style.borderColor = '#e2e8f0';
        item.style.transform = 'translateY(0)';
      });
      item.addEventListener('click', () => {
        const py = item.dataset.pinyin;
        const ex = App.Constants.SHENGMU_EXAMPLES[py];
        const content = ex ? `
          <div style="font-size: 4rem; font-family: var(--font-display); color: var(--c-primary); margin-bottom: var(--space-sm);">${py}</div>
          <div style="font-size: 2rem; font-weight: 700; margin-bottom: var(--space-sm); color: var(--c-text-primary);">例字: ${ex.chars}</div>
          <div style="font-size: 1.1rem; color: var(--c-text-secondary); font-weight: 600;">词语: ${ex.words}</div>
        ` : `
          <div style="font-size: 4.5rem; font-family: var(--font-display); color: var(--c-primary);">${py}</div>
        `;
        App.Components.Modal.show({ 
          title: '拼音字母卡', 
          content, 
          buttons: [{ text: '学会了', class: 'btn--primary', action: 'close' }] 
        });
      });
    });

    document.getElementById('btn-learn-back')?.addEventListener('click', () => {
      root.style.maxWidth = '580px';
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });
    
    document.querySelectorAll('.tab-btn').forEach(t => t.addEventListener('click', () => {
      this.subTab = t.dataset.tab;
      this._showLearn();
    }));
  },

  // ===== 拼音连连看 =====
  _showMatch() {
    const pairs = App.Utils.randomPick(App.Constants.PINYIN_CHARS, 6);
    this.matchCards = [];
    pairs.forEach((p, i) => {
      this.matchCards.push({ id: i * 2, type: 'char', value: p.char, pairId: i });
      this.matchCards.push({ id: i * 2 + 1, type: 'pinyin', value: p.pinyin, pairId: i });
    });
    this.matchCards = App.Utils.shuffleArray(this.matchCards);
    this.flippedCards = [];
    this.matchedPairs = 0;
    this.matchMoves = 0;
    this.locked = false;
    
    const root = document.getElementById('pinyin-root');
    if (!root) return;
    root.style.maxWidth = '680px'; // 连连看需要多留出宽度给12个卡片
    
    root.innerHTML = `
      <div class="game-container">
        <div class="u-flex-between u-mb-md" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-lg);">
          <button class="btn btn--ghost btn--sm" id="btn-match-back" style="padding: 8px 16px; min-height: auto;">返回</button>
          <div style="font-weight: 800; font-family: var(--font-display); font-size: 1.1rem; color: var(--c-primary);" id="match-status">已匹配: 0 / 6</div>
        </div>
        
        <div class="match-grid" id="match-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-md);">
          ${this.matchCards.map(c => `
            <div class="match-card" data-id="${c.id}" style="height: 85px; position: relative; perspective: 1000px; cursor: pointer; transition: all 0.3s;">
              <span class="match-card__front" style="display: none;">${c.value}</span>
              <span class="match-card__back" style="background: linear-gradient(135deg, var(--c-primary-light) 0%, var(--c-primary) 100%); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; font-weight: 700; border-radius: var(--radius-md); box-shadow: var(--shadow-sm); width: 100%; height: 100%; border: 3px solid white;">❓</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    document.getElementById('btn-match-back')?.addEventListener('click', () => {
      root.style.maxWidth = '580px';
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });
    
    // 绑定翻牌
    document.querySelectorAll('.match-card').forEach(card => {
      card.addEventListener('click', () => this._flipCard(card));
    });
  },

  _flipCard(el) {
    if (this.locked) return;
    const id = parseInt(el.dataset.id);
    const cardData = this.matchCards.find(c => c.id === id);
    if (!cardData || el.classList.contains('match-card--flipped') || el.classList.contains('match-card--matched')) return;
    
    // CSS 翻转效果逻辑
    el.classList.add('match-card--flipped');
    const backSpan = el.querySelector('.match-card__back');
    const frontSpan = el.querySelector('.match-card__front');
    
    // 显示字，隐藏问号
    if (backSpan && frontSpan) {
      backSpan.style.display = 'none';
      frontSpan.style.display = 'flex';
      frontSpan.style.cssText = 'background: white; border-radius: var(--radius-md); border: 3px solid var(--c-primary-light); color: var(--c-primary); display: flex; align-items: center; justify-content: center; font-size: 1.6rem; font-weight: 800; font-family: var(--font-display); box-shadow: var(--shadow-md); width: 100%; height: 100%;';
    }
    
    this.flippedCards.push({ el, data: cardData });
    
    if (this.flippedCards.length === 2) {
      this.locked = true;
      this.matchMoves++;
      const [c1, c2] = this.flippedCards;
      
      if (c1.data.pairId === c2.data.pairId && c1.data.type !== c2.data.type) {
        // 成功匹配
        c1.el.classList.add('match-card--matched');
        c2.el.classList.add('match-card--matched');
        
        c1.el.querySelector('.match-card__front').style.background = 'linear-gradient(135deg, var(--c-success) 0%, var(--c-secondary-light) 100%)';
        c1.el.querySelector('.match-card__front').style.color = 'white';
        c1.el.querySelector('.match-card__front').style.borderColor = 'transparent';
        
        c2.el.querySelector('.match-card__front').style.background = 'linear-gradient(135deg, var(--c-success) 0%, var(--c-secondary-light) 100%)';
        c2.el.querySelector('.match-card__front').style.color = 'white';
        c2.el.querySelector('.match-card__front').style.borderColor = 'transparent';
        
        this.matchedPairs++;
        document.getElementById('match-status').textContent = `已匹配: ${this.matchedPairs} / 6`;
        this.flippedCards = [];
        this.locked = false;
        
        if (this.matchedPairs === 6) {
          App.Store.addCoins(10, '拼音连连看');
          App.Store.addExp(10);
          App.Store.incrementStat('pinyin_completed', 1);
          App.Store.incrementStat('tasks_completed', 1);
          App.Components.Header.update();
          const newAch = App.Store.checkAchievements();
          setTimeout(() => {
            App.Components.Confetti.fire();
            App.Components.Toast.show('🎉 全部成功匹配! +⭐10 星币', 'success');
            if (newAch.length > 0) setTimeout(() => App.Components.Toast.show(`🏆 ${newAch[0].title}`, 'success'), 800);
          }, 300);
        }
      } else {
        // 匹配失败，翻回去
        setTimeout(() => {
          c1.el.classList.remove('match-card--flipped');
          c2.el.classList.remove('match-card--flipped');
          
          c1.el.querySelector('.match-card__back').style.display = 'flex';
          c1.el.querySelector('.match-card__front').style.display = 'none';
          
          c2.el.querySelector('.match-card__back').style.display = 'flex';
          c2.el.querySelector('.match-card__front').style.display = 'none';
          
          this.flippedCards = [];
          this.locked = false;
        }, 800);
      }
    }
  },

  // ===== 看字选拼音 =====
  _showQuiz() {
    const chars = App.Utils.randomPick(App.Constants.PINYIN_CHARS, 10);
    this.quizQuestions = chars.map(c => {
      const wrongs = App.Utils.randomPick(App.Constants.PINYIN_CHARS.filter(x => x.pinyin !== c.pinyin), 3).map(x => x.pinyin);
      return { char: c.char, answer: c.pinyin, options: App.Utils.shuffleArray([c.pinyin, ...wrongs]) };
    });
    this.quizCurrent = 0;
    this.quizCorrect = 0;
    this.quizCoins = 0;
    this.locked = false;
    this._renderQuizQuestion();
  },

  _renderQuizQuestion() {
    const q = this.quizQuestions[this.quizCurrent];
    const root = document.getElementById('pinyin-root');
    if (!root) return;
    
    root.innerHTML = `
      <div class="game-container">
        <!-- 顶部信息栏 -->
        <div class="game-topbar" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-md); font-family: var(--font-display); color: var(--c-text-secondary); font-size: 0.95rem;">
          <button class="btn btn--ghost btn--sm" id="btn-quiz-back" style="padding: 8px 16px; min-height: auto;">返回</button>
          <div style="font-weight: 700;">第 ${this.quizCurrent + 1} / 10 题</div>
          <div style="color: var(--c-success); font-weight: 700;">对: ${this.quizCorrect}</div>
        </div>
        
        <!-- 字与汉字面板 -->
        <div class="pinyin-display" style="margin: var(--space-lg) 0; text-align: center;">
          <div class="pinyin-display__char" style="font-size: 4.5rem; font-family: var(--font-display); color: var(--c-primary); text-shadow: 0 4px 10px rgba(108,92,231,0.1);">${q.char}</div>
          <div class="pinyin-display__hint" style="font-size: 0.9rem; color: var(--c-text-secondary); margin-top: 4px;">选择正确的拼音</div>
        </div>
        
        <!-- 胶囊拼音答题按钮 -->
        <div class="math-answers" id="quiz-answers" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-md); margin-bottom: var(--space-lg);">
          ${q.options.map((opt, idx) => `<button class="btn btn--capsule btn--capsule-opt${idx+1}" data-val="${opt}" style="font-size: 1.4rem;">${opt}</button>`).join('')}
        </div>
      </div>
    `;
    
    document.getElementById('btn-quiz-back')?.addEventListener('click', () => {
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });
    
    document.getElementById('quiz-answers')?.querySelectorAll('.btn--capsule').forEach(btn => {
      btn.addEventListener('click', () => this._checkQuizAnswer(btn.dataset.val, btn));
    });
  },

  _checkQuizAnswer(val, btnEl) {
    if (this.locked) return;
    this.locked = true;
    const q = this.quizQuestions[this.quizCurrent];
    const allButtons = document.querySelectorAll('.btn--capsule');
    
    if (val === q.answer) {
      btnEl.style.background = 'linear-gradient(135deg, var(--c-success) 0%, var(--c-secondary-light) 100%)';
      btnEl.style.color = 'white';
      btnEl.style.borderColor = 'transparent';
      
      this.quizCorrect++;
      this.quizCoins += 2;
      App.Store.addCoins(2, '拼音答对');
      App.Store.addExp(3);
    } else {
      btnEl.style.background = 'linear-gradient(135deg, var(--c-danger) 0%, #ff8a8a 100%)';
      btnEl.style.color = 'white';
      btnEl.style.borderColor = 'transparent';
      
      allButtons.forEach(b => {
        if (b.dataset.val === q.answer) {
          b.style.background = 'linear-gradient(135deg, var(--c-success) 0%, var(--c-secondary-light) 100%)';
          b.style.color = 'white';
          b.style.borderColor = 'transparent';
        }
      });
    }
    
    App.Components.Header.update();
    setTimeout(() => {
      this.quizCurrent++;
      this.locked = false;
      if (this.quizCurrent >= 10) this._showQuizResult();
      else this._renderQuizQuestion();
    }, 850);
  },

  _showQuizResult() {
    App.Store.incrementStat('pinyin_completed', 1);
    App.Store.incrementStat('tasks_completed', 1);
    const newAch = App.Store.checkAchievements();
    const accuracy = Math.round(this.quizCorrect / 10 * 100);
    const root = document.getElementById('pinyin-root');
    if (!root) return;
    
    root.innerHTML = `
      <h2 style="font-family: var(--font-display); font-size: 2rem; color: var(--c-primary); margin-bottom: var(--space-md); text-align: center;">
        ${accuracy >= 80 ? '太棒了! 🎉' : '继续加油! 💪'}
      </h2>
      
      <div class="game-result__stats" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-md); margin: var(--space-xl) 0;">
        <div style="background: rgba(108, 92, 231, 0.05); padding: var(--space-md); border-radius: var(--radius-lg); text-align: center;">
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--c-primary);">${this.quizCorrect}/10</div>
          <div style="font-size: 0.8rem; color: var(--c-text-secondary); margin-top: 4px;">答对</div>
        </div>
        <div style="background: rgba(108, 92, 231, 0.05); padding: var(--space-md); border-radius: var(--radius-lg); text-align: center;">
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--c-primary);">${accuracy}%</div>
          <div style="font-size: 0.8rem; color: var(--c-text-secondary); margin-top: 4px;">正确率</div>
        </div>
      </div>
      
      <div style="font-family: var(--font-display); font-size: 1.5rem; color: var(--c-coin); margin-bottom: var(--space-xl); text-align: center; font-weight: 800;">
        ⭐ +${this.quizCoins} 星币
      </div>
      
      <div style="display: flex; gap: var(--space-md); justify-content: center;">
        <button class="btn btn--primary" id="btn-quiz-retry" style="flex: 1">再来一次</button>
        <button class="btn btn--ghost btn--back-map" id="btn-quiz-home" style="flex: 1">🚀 返回星际地图</button>
      </div>
    `;
    
    if (accuracy === 100) App.Components.Confetti.fire();
    if (newAch.length > 0) setTimeout(() => App.Components.Toast.show(`🏆 ${newAch[0].title}`, 'success'), 500);
    
    document.getElementById('btn-quiz-retry')?.addEventListener('click', () => {
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });
    
    document.getElementById('btn-quiz-home')?.addEventListener('click', () => {
      App.Router.navigate('home');
    });
  },

  destroy() { this.mode = 'select'; this.locked = false; }
};
