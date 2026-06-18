/**
 * 小明乐园 - 登录与家庭管理页面
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Login = {
  step: 'welcome', // welcome | select-child | create-family | add-child

  render(container) {
    container.innerHTML = '<div class="login-page" id="login-root"></div>';
    this._showStep();
  },

  _showStep() {
    const root = document.getElementById('login-root');
    if (!root) return;
    const hasFamily = App.Store.init();
    if (this.step === 'welcome') {
      root.innerHTML = `
        <div class="login-card">
          <div class="login-card__mascot">🌟</div>
          <h1 class="login-card__title">小明乐园</h1>
          <p class="login-card__subtitle">快乐学习每一天</p>
          <button class="btn btn--wechat btn--block wechat-btn" id="btn-wechat-login">
            💬 微信登录
          </button>
          <p style="font-size:0.75rem;color:var(--c-text-light);margin-top:var(--space-md)">点击登录即表示同意用户协议</p>
        </div>`;
    } else if (this.step === 'select-child') {
      const children = App.Store.getChildren();
      root.innerHTML = `
        <div class="child-selector" style="width:100%;max-width:400px;">
          <h2 class="child-selector__title">👋 选择宝贝</h2>
          <div class="child-avatar-grid" id="child-grid">
            ${children.map(c => {
              const av = App.Constants.AVATARS.find(a => a.id === c.avatar);
              return `<div class="child-avatar-card" data-id="${c.id}">
                <div class="child-avatar-card__emoji">${av ? av.emoji : '😊'}</div>
                <div class="child-avatar-card__name">${c.name}</div>
              </div>`;
            }).join('')}
            <div class="add-child-btn" id="btn-add-child-card">
              <div class="add-child-btn__icon">➕</div>
              <div class="add-child-btn__text">添加宝贝</div>
            </div>
          </div>
        </div>`;
    } else if (this.step === 'create-family') {
      root.innerHTML = `
        <div class="login-card setup-step">
          <h2 style="font-family:var(--font-display);margin-bottom:var(--space-lg)">👨‍👩‍👧 创建家庭</h2>
          <input class="input input--lg" id="input-parent-name" placeholder="输入家长昵称" maxlength="10" autofocus>
          <button class="btn btn--primary btn--block" id="btn-create-family" style="margin-top:var(--space-lg)">下一步 →</button>
        </div>`;
    } else if (this.step === 'add-child') {
      root.innerHTML = `
        <div class="login-card setup-step">
          <h2 style="font-family:var(--font-display);margin-bottom:var(--space-lg)">🎈 添加宝贝信息</h2>
          <input class="input" id="input-child-name" placeholder="宝贝的名字" maxlength="8">
          <div style="margin-top:var(--space-md)">
            <input class="input" id="input-child-age" type="number" placeholder="宝贝的年龄" min="3" max="15">
          </div>
          <p style="margin-top:var(--space-lg);font-weight:700;font-size:0.9rem">选择头像</p>
          <div class="avatar-picker-grid" id="avatar-picker">
            ${App.Constants.AVATARS.map((a, i) =>
              `<div class="avatar-picker-item ${i === 0 ? 'avatar-picker-item--selected' : ''}" data-id="${a.id}">${a.emoji}</div>`
            ).join('')}
          </div>
          <button class="btn btn--primary btn--block" id="btn-add-child" style="margin-top:var(--space-md)">完成 🎉</button>
          ${App.Store.getChildren().length > 0 ? '<button class="btn btn--ghost btn--block" id="btn-back-select" style="margin-top:var(--space-sm)">返回</button>' : ''}
        </div>`;
    }
  },

  afterRender() {
    this._bindEvents();
  },

  _bindEvents() {
    // 微信登录
    document.getElementById('btn-wechat-login')?.addEventListener('click', () => {
      const hasFamily = App.Store.init();
      if (hasFamily) {
        this.step = 'select-child';
      } else {
        this.step = 'create-family';
      }
      this._showStep();
      this._bindEvents();
    });

    // 创建家庭
    document.getElementById('btn-create-family')?.addEventListener('click', () => {
      const name = document.getElementById('input-parent-name')?.value?.trim();
      if (!name) { App.Components.Toast.show('请输入家长昵称', 'warning'); return; }
      App.Store.createFamily(name);
      this.step = 'add-child';
      this._showStep();
      this._bindEvents();
    });

    // 头像选择
    document.getElementById('avatar-picker')?.querySelectorAll('.avatar-picker-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.avatar-picker-item').forEach(i => i.classList.remove('avatar-picker-item--selected'));
        item.classList.add('avatar-picker-item--selected');
      });
    });

    // 添加孩子
    document.getElementById('btn-add-child')?.addEventListener('click', () => {
      const name = document.getElementById('input-child-name')?.value?.trim();
      const age = parseInt(document.getElementById('input-child-age')?.value);
      const avatar = document.querySelector('.avatar-picker-item--selected')?.dataset?.id || 'boy1';
      if (!name) { App.Components.Toast.show('请输入宝贝的名字', 'warning'); return; }
      if (!age || age < 3 || age > 15) { App.Components.Toast.show('请输入正确的年龄(3-15)', 'warning'); return; }
      const child = App.Store.addChild({ name, age, avatar });
      if (child) {
        App.Store.setActiveChild(child.id);
        App.Components.Toast.show(`欢迎 ${name} 加入小明乐园！🎉`, 'success');
        setTimeout(() => {
          App.Components.Header.render();
          App.Components.Navbar.render();
          App.Router.navigate('home');
        }, 500);
      }
    });

    // 选择孩子
    document.getElementById('child-grid')?.querySelectorAll('.child-avatar-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        App.Store.setActiveChild(id);
        const child = App.Store.getActiveChild();
        App.Components.Toast.show(`欢迎回来，${child.name}！😊`, 'success');
        setTimeout(() => {
          App.Components.Header.render();
          App.Components.Navbar.render();
          App.Router.navigate('home');
        }, 300);
      });
    });

    // 添加新孩子
    document.getElementById('btn-add-child-card')?.addEventListener('click', () => {
      this.step = 'add-child';
      this._showStep();
      this._bindEvents();
    });

    // 返回选择
    document.getElementById('btn-back-select')?.addEventListener('click', () => {
      this.step = 'select-child';
      this._showStep();
      this._bindEvents();
    });
  },

  destroy() {
    this.step = 'welcome';
  }
};
