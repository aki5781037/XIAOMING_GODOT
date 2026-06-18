/**
 * 小明乐园 - 成就墙页面 (沉浸式太空荣誉殿堂改版)
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Achievements = {
  render(container) {
    const unlocked = App.Store.getAchievements();
    const stats = App.Store.getStats();
    const allAch = App.Constants.ACHIEVEMENTS;

    // 分离已解锁和未解锁
    const unlockedItems = allAch.filter(a => unlocked.includes(a.id));
    const lockedItems = allAch.filter(a => !unlocked.includes(a.id));
    const sorted = [...unlockedItems, ...lockedItems];

    container.innerHTML = `<div class="achievements-immersive-page page-enter">
      <!-- 顶部导航与大横幅 -->
      <div class="achievements-top-nav">
        <button class="btn btn--back-map" id="btn-back-home">🌌 返回星际地图</button>
        
        <div class="achievements-title-container">
          <div class="achievements-title-main">🏆 太空荣誉殿堂</div>
          <div class="achievements-title-sub">记录你驾驶飞船在星系中取得的每一个辉煌成就！</div>
        </div>

        <!-- 统计面板 -->
        <div class="achievements-progress-card">
          <div class="achievements-progress-text">荣誉勋章收集进度</div>
          <div class="achievements-progress-bar-group">
            <div class="progress-bar progress-bar--lg">
              <div class="progress-bar__fill" style="width:${(unlockedItems.length / allAch.length * 100)}%"></div>
            </div>
            <div class="achievements-progress-val">${unlockedItems.length} / ${allAch.length}</div>
          </div>
        </div>
      </div>

      <!-- 3D 奖杯陈列墙 -->
      <div class="achievements-wall-container">
        <div class="achievements-grid-immersive">
          ${sorted.map(ach => {
            const isUnlocked = unlocked.includes(ach.id);
            let progressHtml = '';
            
            if (!isUnlocked) {
              let current = 0;
              const c = ach.condition;
              switch (c.type) {
                case 'tasks_completed': current = stats.tasks_completed || 0; break;
                case 'streak': current = App.Store.getStreak(); break;
                case 'pets_owned': current = App.Store.getPets().length; break;
                case 'total_coins': current = stats.total_coins || 0; break;
                case 'math_correct': current = stats.math_correct || 0; break;
                case 'pinyin_completed': current = stats.pinyin_completed || 0; break;
                default: current = 0;
              }
              const pct = Math.min(current / c.target * 100, 100);
              progressHtml = `<div class="achievement-card__progress">
                <div class="progress-bar progress-bar--sm">
                  <div class="progress-bar__fill progress-bar__fill--warning" style="width:${pct}%"></div>
                </div>
                <div class="achievement-card__progress-text">${current} / ${c.target}</div>
              </div>`;
            }

            // 奖杯的不同材质风格 (金/银/铜/发光星际)
            let trophyClass = 'trophy-locked';
            if (isUnlocked) {
              if (ach.reward >= 100) trophyClass = 'trophy-gold';
              else if (ach.reward >= 50) trophyClass = 'trophy-silver';
              else trophyClass = 'trophy-bronze';
            }

            return `<div class="achievement-cup-card ${trophyClass} ${isUnlocked ? 'cup-unlocked' : 'cup-locked'}">
              <!-- 3D 悬浮奖座效果 -->
              <div class="cup-pedestal-wrapper">
                <div class="cup-halo"></div>
                <div class="cup-emoji">${isUnlocked ? ach.icon : '🔒'}</div>
                <div class="cup-stand"></div>
              </div>

              <div class="cup-info">
                <div class="cup-title">${ach.title}</div>
                <div class="cup-desc">${ach.desc}</div>
                <div class="cup-reward-pill">⭐ +${ach.reward} 星币</div>
              </div>

              ${progressHtml}
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  },

  afterRender() {
    // 返回大地图
    document.getElementById('btn-back-home')?.addEventListener('click', () => App.Router.navigate('home'));
  },

  destroy() {}
};
