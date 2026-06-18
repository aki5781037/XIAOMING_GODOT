/**
 * 小明乐园 - 顶部状态栏组件
 */
window.App = window.App || {};
App.Components = App.Components || {};

App.Components.Header = {
  render() {
    const el = document.getElementById('app-header');
    if (!el) return;
    el.innerHTML = `<div class="top-bar" id="header-bar">
      <div class="top-bar__left">
        <div class="top-bar__avatar" id="header-avatar">😊</div>
        <span class="top-bar__name" id="header-name">小明</span>
      </div>
      <div class="top-bar__center">
        <span class="top-bar__level" id="header-level">🌱 Lv.1</span>
      </div>
      <div class="top-bar__right">
        <div class="coin-display" id="header-coins">
          <span class="coin-display__icon">⭐</span>
          <span id="header-coins-value">0</span>
        </div>
      </div>
    </div>`;
    this.update();
  },

  update() {
    const child = App.Store.getActiveChild();
    if (!child) return;
    const data = App.Store.getChildData();
    if (!data) return;
    const avatarInfo = App.Constants.AVATARS.find(a => a.id === child.avatar);
    const level = App.Utils.getLevelForXp(data.exp);
    const avatarEl = document.getElementById('header-avatar');
    const nameEl = document.getElementById('header-name');
    const levelEl = document.getElementById('header-level');
    const coinsEl = document.getElementById('header-coins-value');
    if (avatarEl) avatarEl.textContent = avatarInfo ? avatarInfo.emoji : '😊';
    if (nameEl) nameEl.textContent = child.name;
    if (levelEl) levelEl.textContent = `${level.icon} Lv.${level.level}`;
    if (coinsEl) coinsEl.textContent = App.Utils.formatNumber(data.coins);
  }
};
