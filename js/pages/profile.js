/**
 * 小明乐园 - 个人资料与家长管理页面 (沉浸式太空暗锁及豌豆藤成长图版)
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Profile = {
  isParentMode: false,
  parentLockState: {
    active: false,
    input: '',
    error: false
  },

  render(container) {
    const appEl = document.getElementById('app');
    if (appEl) {
      appEl.classList.add('no-chrome'); // 强制全屏沉浸
    }

    // 1. 如果是家长管理模式
    if (this.isParentMode) {
      this._renderParentPanel(container);
      return;
    }

    // 2. 如果是 3D 家长密码锁状态
    if (this.parentLockState.active) {
      this._renderParentLock(container);
      return;
    }

    // 3. 否则，渲染常规的太空舱个人中心
    const child = App.Store.getActiveChild();
    const data = App.Store.getChildData();
    if (!child || !data) {
      container.innerHTML = `<div class="profile-immersive-page page-enter">
        <div class="empty-state">
          <div class="empty-state__icon">👽</div>
          <div class="empty-state__title">未检测到宇航员账号</div>
          <button class="btn btn--primary" id="btn-go-login">去登录/注册</button>
        </div>
      </div>`;
      return;
    }

    const level = App.Utils.getLevelForXp(data.exp);
    const avatarInfo = App.Constants.AVATARS.find(a => a.id === child.avatar);
    const stats = data.stats;

    // 7天打卡日历
    const today = new Date();
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    let calendarHtml = '';
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const ds = App.Utils.formatDate(d);
      const isToday = i === 0;
      const isDone = data.lastCheckIn === ds || (data.streak > i && !isToday);
      calendarHtml += `<div class="checkin-bubble ${isDone ? 'checkin-bubble--done' : ''} ${isToday && !isDone ? 'checkin-bubble--today' : ''}">
        <div class="checkin-bubble__day">${dayNames[d.getDay()]}</div>
        <div class="checkin-bubble__status">${isDone ? '⭐' : '⭕'}</div>
      </div>`;
    }

    container.innerHTML = `<div class="profile-immersive-page page-enter">
      <!-- 顶部导航栏 -->
      <div class="profile-top-nav">
        <button class="btn btn--back-map" id="btn-back-home">🌌 返回星际地图</button>
        <div class="profile-title-banner">🚀 个人航天日志</div>
        <button class="btn btn--parent-control" id="btn-parent-mode">🔐 家长控制锁</button>
      </div>

      <!-- 个人资料卡片区 -->
      <div class="profile-dashboard-layout">
        <!-- 宇航员属性展示舱 -->
        <div class="astronaut-capsule-card">
          <div class="glass-glare"></div>
          <div class="astronaut-halo"></div>
          <div class="astronaut-avatar-wrapper">
            <span class="astronaut-avatar-emoji">${avatarInfo?.emoji || '👦'}</span>
            <div class="astronaut-glass-visor"></div>
          </div>
          <div class="astronaut-details">
            <div class="astronaut-name">${child.name}</div>
            <div class="astronaut-rank-badge">
              <span class="badge">${level.icon} ${level.title}</span>
            </div>
            <div class="astronaut-level-text">空间等级: Lv.${level.level}</div>
          </div>
        </div>

        <!-- 飞船仪表统计盘 -->
        <div class="stats-panel-card">
          <div class="stats-grid-immersive">
            <div class="stat-dial-card">
              <div class="stat-dial-val">${stats.tasks_completed}</div>
              <div class="stat-dial-lbl">完成任务</div>
            </div>
            <div class="stat-dial-card">
              <div class="stat-dial-val">${data.totalCoinsEarned}</div>
              <div class="stat-dial-lbl">累计星币</div>
            </div>
            <div class="stat-dial-card">
              <div class="stat-dial-val">${data.streak}</div>
              <div class="stat-dial-lbl">连续打卡</div>
            </div>
            <div class="stat-dial-card">
              <div class="stat-dial-val">${data.pets.length}</div>
              <div class="stat-dial-lbl">太空宠物</div>
            </div>
          </div>

          <!-- 签到日历板 -->
          <div class="calendar-dock-panel">
            <div class="calendar-dock-title">📅 星际本周签到历程</div>
            <div class="calendar-bubbles-container">${calendarHtml}</div>
          </div>
        </div>
      </div>

      <!-- 底部菜单控制 -->
      <div class="profile-bottom-menu">
        <button class="btn btn--primary" id="btn-go-achievements">🏆 荣誉勋章墙</button>
        <button class="btn btn--secondary" id="btn-switch-child">🔄 切换小宇航员</button>
      </div>
    </div>`;
  },

  afterRender() {
    // 返回大地图
    document.getElementById('btn-back-home')?.addEventListener('click', () => App.Router.navigate('home'));
    
    // 家长模式触发
    document.getElementById('btn-parent-mode')?.addEventListener('click', () => {
      this.parentLockState.active = true;
      this.parentLockState.input = '';
      this.parentLockState.error = false;
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });

    // 个人功能
    document.getElementById('btn-go-achievements')?.addEventListener('click', () => App.Router.navigate('achievements'));
    document.getElementById('btn-switch-child')?.addEventListener('click', () => {
      App.Pages.Login.step = 'select-child';
      App.Router.navigate('login');
    });
    document.getElementById('btn-go-login')?.addEventListener('click', () => {
      App.Router.navigate('login');
    });

    // === 密码锁按键监听 ===
    if (this.parentLockState.active && !this.isParentMode) {
      document.getElementById('btn-cancel-lock')?.addEventListener('click', () => {
        this.parentLockState.active = false;
        this.render(document.getElementById('app-main'));
        this.afterRender();
      });

      document.querySelectorAll('.vault-key').forEach(key => {
        key.addEventListener('click', () => {
          const num = key.dataset.key;
          this._handlePinInput(num);
        });
      });
    }

    // === 家长管理面板内事件 ===
    if (this.isParentMode) {
      document.getElementById('btn-exit-parent')?.addEventListener('click', () => {
        this.isParentMode = false;
        this.parentLockState.active = false;
        this.render(document.getElementById('app-main'));
        this.afterRender();
      });

      document.getElementById('btn-parent-add-child')?.addEventListener('click', () => {
        App.Pages.Login.step = 'add-child';
        App.Router.navigate('login');
      });

      // 重置与删除
      document.querySelectorAll('[data-action="reset"]').forEach(btn => {
        btn.addEventListener('click', () => {
          const childId = btn.dataset.childId;
          const childName = btn.dataset.childName;
          App.Components.Modal.confirm({
            title: '⚠️ 重置数据',
            content: `确定要重置 <strong style="color:var(--c-danger)">${childName}</strong> 的所有学习数据吗？星币和宠物也将清空，此操作不可撤回！`,
            onConfirm: () => {
              App.Store._initChildData(childId);
              App.Components.Toast.show('数据已重置', 'info');
              this.render(document.getElementById('app-main'));
              this.afterRender();
            }
          });
        });
      });

      document.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', () => {
          const childId = btn.dataset.childId;
          const childName = btn.dataset.childName;
          App.Components.Modal.confirm({
            title: '⚠️ 删除宇航员账号',
            content: `确定要彻底删除 <strong style="color:var(--c-danger)">${childName}</strong> 吗？所有数据将永久清除！`,
            onConfirm: () => {
              App.Store.removeChild(childId);
              App.Components.Toast.show('账号已删除', 'info');
              this.render(document.getElementById('app-main'));
              this.afterRender();
            }
          });
        });
      });
    }
  },

  // 处理太空暗锁键盘输入
  _handlePinInput(num) {
    if (num === 'clear') {
      this.parentLockState.input = '';
    } else if (num === 'back') {
      this.parentLockState.input = this.parentLockState.input.slice(0, -1);
    } else {
      if (this.parentLockState.input.length < 4) {
        this.parentLockState.input += num;
      }
    }

    this.render(document.getElementById('app-main'));
    this.afterRender();

    // 当输入达到 4 位时进行校验
    if (this.parentLockState.input.length === 4) {
      setTimeout(() => {
        const pin = App.Store.getParentPin();
        const inputPin = this.parentLockState.input;

        if (!pin) {
          // 首次设置密码
          App.Store.setParentPin(inputPin);
          App.Components.Toast.show('🔒 家长控制密钥设置成功！', 'success');
          this.isParentMode = true;
          this.parentLockState.active = false;
        } else {
          // 校验密码
          if (App.Store.verifyParentPin(inputPin)) {
            App.Components.Toast.show('🔓 密钥验证通过，进入星际控制台！', 'success');
            this.isParentMode = true;
            this.parentLockState.active = false;
          } else {
            this.parentLockState.error = true;
            App.Components.Toast.show('❌ 密钥错误，请重试！', 'error');
            this.parentLockState.input = '';
            // 延时闪烁警告色复位
            setTimeout(() => {
              this.parentLockState.error = false;
              this.render(document.getElementById('app-main'));
              this.afterRender();
            }, 500);
          }
        }
        this.render(document.getElementById('app-main'));
        this.afterRender();
      }, 300);
    }
  },

  // 渲染 3D 拨号太空暗锁界面
  _renderParentLock(container) {
    const pin = App.Store.getParentPin();
    const hasPin = !!pin;
    const currentLength = this.parentLockState.input.length;

    // 生成发光指示灯
    let indicatorsHtml = '';
    for (let i = 0; i < 4; i++) {
      const active = i < currentLength;
      indicatorsHtml += `<div class="lock-gem ${active ? 'lock-gem--glowing' : ''} ${this.parentLockState.error ? 'lock-gem--error' : ''}"></div>`;
    }

    container.innerHTML = `<div class="vault-immersive-page page-enter">
      <!-- 密码锁头部 -->
      <div class="vault-header">
        <button class="btn btn--back-map" id="btn-cancel-lock">返回日志</button>
        <div class="vault-title">${hasPin ? '🔑 输入空间密钥' : '🔒 设置家长密钥'}</div>
        <div class="vault-subtitle">${hasPin ? '请验证4位控制台密码以继续' : '首次进入家长控制，请设置您的4位防沉迷密码'}</div>
      </div>

      <!-- 宝石指示灯舱 -->
      <div class="vault-display-dome ${this.parentLockState.error ? 'vault-display-dome--shake' : ''}">
        <div class="vault-indicators-row">${indicatorsHtml}</div>
      </div>

      <!-- 3D 拨号键盘 -->
      <div class="vault-dialpad-container">
        <div class="vault-dialpad-grid">
          <button class="vault-key" data-key="1">1</button>
          <button class="vault-key" data-key="2">2</button>
          <button class="vault-key" data-key="3">3</button>
          <button class="vault-key" data-key="4">4</button>
          <button class="vault-key" data-key="5">5</button>
          <button class="vault-key" data-key="6">6</button>
          <button class="vault-key" data-key="7">7</button>
          <button class="vault-key" data-key="8">8</button>
          <button class="vault-key" data-key="9">9</button>
          <button class="vault-key vault-key--meta" data-key="clear">清除</button>
          <button class="vault-key" data-key="0">0</button>
          <button class="vault-key vault-key--meta" data-key="back">退格</button>
        </div>
      </div>
    </div>`;
  },

  // 渲染家长管理页面 (包含 SVG 豌豆苗成长图)
  _renderParentPanel(container) {
    const children = App.Store.getChildren();
    
    const childReports = children.map(c => {
      const key = App.Constants.STORAGE_KEYS.CHILD_PREFIX + c.id;
      const raw = localStorage.getItem(key);
      const d = raw ? JSON.parse(raw) : null;
      const av = App.Constants.AVATARS.find(a => a.id === c.avatar);
      return { ...c, emoji: av?.emoji || '👦', data: d };
    });

    container.innerHTML = `<div class="parent-immersive-page page-enter">
      <!-- 头部 -->
      <div class="parent-top-nav">
        <h2 class="parent-panel-title">👨‍👩‍👧 星际家长控制室</h2>
        <button class="btn btn--back-map" id="btn-exit-parent">退出家长模式</button>
      </div>

      <div class="parent-dashboard-grid">
        <!-- 孩子列表与操作卡片 -->
        <div class="parent-card shadow-lg">
          <h3 class="parent-card-title">👶 宇航员账号管理</h3>
          <div class="parent-child-list">
            ${childReports.map(c => {
              return `<div class="parent-child-item">
                <div class="avatar-circle avatar-circle--lg">${c.emoji}</div>
                <div class="parent-child-info">
                  <div class="parent-child-name">${c.name}</div>
                  <div class="parent-child-meta">${c.age}岁 · 累计获得⭐${c.data?.totalCoinsEarned || 0}星币</div>
                </div>
                <div class="parent-child-actions">
                  <button class="btn btn--sm btn--ghost" data-action="reset" data-child-id="${c.id}" data-child-name="${c.name}">数据重置</button>
                  <button class="btn btn--sm btn--danger" data-action="delete" data-child-id="${c.id}" data-child-name="${c.name}">删除</button>
                </div>
              </div>`;
            }).join('')}
          </div>
          <button class="btn btn--secondary btn--block u-mt-lg" id="btn-parent-add-child">➕ 添加新宇航员</button>
        </div>

        <!-- Beanstalk 豌豆苗学习概况卡片 -->
        <div class="parent-card shadow-lg">
          <h3 class="parent-card-title">📊 豌豆藤成长高度（学习进度）</h3>
          <div class="beanstalks-flex-container">
            ${childReports.map(c => {
              const tasks = c.data?.stats?.tasks_completed || 0;
              const lvl = App.Utils.getLevelForXp(c.data?.exp || 0).level;
              const svgHtml = this._generateBeanstalkSVG(tasks, lvl);
              return `<div class="beanstalk-column">
                <div class="beanstalk-chart-wrapper">${svgHtml}</div>
                <div class="beanstalk-child-label">${c.emoji} ${c.name}</div>
                <div class="beanstalk-child-desc">完成任务: ${tasks}个 · 正确答题: ${c.data?.stats?.math_correct || 0}道</div>
              </div>`;
            }).join('')}
            ${childReports.length === 0 ? `<div class="empty-beanstalk">暂无小宇航员学习记录</div>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  },

  // 动态绘制 SVG 豌豆苗成长图
  _generateBeanstalkSVG(tasksCompleted, level) {
    const maxTasks = 50; // 50 个任务达到长天大树的效果
    const growthRatio = Math.min(tasksCompleted / maxTasks, 1.0);
    const height = 40 + growthRatio * 140; // 高度为 40px ~ 180px
    
    // 平滑 S 弯曲茎干
    const x1 = 60, y1 = 210;
    const x2 = 60, y2 = 210 - height;
    
    // 随高度而变化的扭曲系数
    const cx1 = 60 - 25 * Math.sin(growthRatio * Math.PI);
    const cy1 = y1 - height / 3;
    const cx2 = 60 + 25 * Math.sin(growthRatio * Math.PI);
    const cy2 = y1 - 2 * height / 3;
    
    const stemPath = `M ${x1},${y1} C ${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`;
    
    // 计算叶子生长位置
    const leaf1Y = y1 - height / 3;
    const leaf1X = 60 - 8;
    const leaf2Y = y1 - 2 * height / 3;
    const leaf2X = 60 + 8;
    
    return `<svg width="120" height="220" viewBox="0 0 120 220" style="overflow:visible">
      <!-- 盆栽泥土底座 -->
      <ellipse cx="60" cy="210" rx="35" ry="8" fill="#5c3d2e" />
      <ellipse cx="60" cy="207" rx="30" ry="6" fill="#8d6e63" />
      
      <!-- 主茎干 -->
      <path d="${stemPath}" fill="none" stroke="#2ecc71" stroke-width="8" stroke-linecap="round" />
      <path d="${stemPath}" fill="none" stroke="#27ae60" stroke-width="4" stroke-linecap="round" />
      
      <!-- 侧叶 1 (低位) -->
      ${growthRatio >= 0.15 ? `
      <g transform="translate(${leaf1X}, ${leaf1Y}) rotate(-35)">
        <path d="M 0,0 C -20,-10 -25,10 0,10 C 25,10 20,-10 0,0" fill="#2ecc71" stroke="#27ae60" stroke-width="1.5" />
        <path d="M 0,0 C -10,-5 -12,5 0,5" fill="none" stroke="#27ae60" stroke-width="1" />
      </g>` : ''}
      
      <!-- 侧叶 2 (高位) -->
      ${growthRatio >= 0.45 ? `
      <g transform="translate(${leaf2X}, ${leaf2Y}) rotate(35)">
        <path d="M 0,0 C 20,-10 25,10 0,10 C -25,10 -20,-10 0,0" fill="#2ecc71" stroke="#27ae60" stroke-width="1.5" />
        <path d="M 0,0 C 10,-5 12,5 0,5" fill="none" stroke="#27ae60" stroke-width="1" />
      </g>` : ''}
      
      <!-- 顶部发光豆荚花/星星 -->
      <g transform="translate(${x2}, ${y2})" style="cursor:pointer">
        <circle cx="0" cy="0" r="14" fill="rgba(241, 196, 15, 0.2)" />
        <path d="M 0,-12 L 3,-4 L 11,-3 L 5,3 L 7,11 L 0,7 L -7,11 L -5,3 L -11,-3 L -3,-4 Z" fill="#f1c40f" stroke="#d35400" stroke-width="1" />
        <circle cx="0" cy="1" r="7" fill="#fff" />
        <text x="0" y="4.5" font-size="9" text-anchor="middle" fill="#d35400" style="font-weight:900">${tasksCompleted}</text>
      </g>
    </svg>`;
  },

  destroy() {
    this.isParentMode = false;
    this.parentLockState.active = false;
  }
};

// 保持原本的任务选择页面模块
App.Pages.Tasks = {
  render(container) {
    const appEl = document.getElementById('app');
    if (appEl) {
      appEl.classList.add('no-chrome');
    }
    
    container.innerHTML = `<div class="tasks-page page-enter">
      <div class="tasks-top-nav">
        <button class="btn btn--back-map" id="btn-back-home-tasks">🌌 返回星际地图</button>
        <div class="tasks-title-banner">📚 飞船学习信号源</div>
      </div>
      <div class="game-mode-grid">
        <div class="game-mode-card" id="go-math-mode">
          <div class="game-mode-card__icon">🔢</div>
          <div class="game-mode-card__title">速算挑战星球</div>
          <div class="game-mode-card__desc">加减乘除算术，提升大脑脑波值</div>
        </div>
        <div class="game-mode-card" id="go-pinyin-mode">
          <div class="game-mode-card__icon">🗣️</div>
          <div class="game-mode-card__title">拼音乐园星球</div>
          <div class="game-mode-card__desc">声母韵母发音，接收星际拼音电波</div>
        </div>
      </div>
    </div>`;
  },
  afterRender() {
    document.getElementById('btn-back-home-tasks')?.addEventListener('click', () => App.Router.navigate('home'));
    document.getElementById('go-math-mode')?.addEventListener('click', () => App.Router.navigate('math'));
    document.getElementById('go-pinyin-mode')?.addEventListener('click', () => App.Router.navigate('pinyin'));
  },
  destroy() {}
};
