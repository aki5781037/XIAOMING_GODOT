/**
 * 小明乐园 - 星际探索大地图首页
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Home = {
  render(container) {
    const child = App.Store.getActiveChild();
    const data = App.Store.getChildData();
    if (!child || !data) { App.Router.navigate('login'); return; }
    
    const level = App.Utils.getLevelForXp(data.exp);
    const avatarInfo = App.Constants.AVATARS.find(a => a.id === child.avatar);
    const avatarEmoji = avatarInfo ? avatarInfo.emoji : '👦';
    
    // 初始化大地图与3D飞船驾驶舱
    container.innerHTML = `
      <!-- 宇宙背景 - Google Imagen (bannana) 图像驱动 -->
      <div class="space-universe">
        <div class="space-stars"></div>
        <div class="space-meteor space-meteor--1"></div>
        <div class="space-meteor space-meteor--2"></div>
        <div class="space-meteor space-meteor--3"></div>
      </div>
      
      <!-- 星空大地图 -->
      <div class="space-map">
        <!-- 轨道线 -->
        <div class="space-orbit space-orbit--inner"></div>
        <div class="space-orbit space-orbit--outer"></div>
        
        <!-- 行星 1：数学星球 -->
        <div class="planet-item planet-math" data-target="math">
          <div class="planet-sphere"></div>
          <div class="planet-label">数学星球</div>
        </div>
        
        <!-- 行星 2：拼音星球 -->
        <div class="planet-item planet-pinyin" data-target="pinyin">
          <div class="planet-sphere"></div>
          <div class="planet-label">拼音星球</div>
        </div>
        
        <!-- 行星 3：宠物星球 (绿色可爱猫猫球) -->
        <div class="planet-item planet-pet" data-target="pet">
          <div class="planet-sphere"></div>
          <div class="planet-label">宠物星球</div>
        </div>
        
        <!-- 行星 4：商店太空港 -->
        <div class="planet-item planet-shop" data-target="shop">
          <div class="planet-sphere"></div>
          <div class="planet-label">积分商店</div>
        </div>
        
        <!-- 3D 卡通黄色飞船 (使用精美无损SVG拼接，舷窗集成头像) -->
        <div class="space-rocket" id="space-rocket" style="left: 45%; top: 40%;">
          <div class="space-rocket__body">
            <svg viewBox="0 0 100 100" width="100%" height="100%">
              <!-- 尾翼 (红色) -->
              <path d="M25 65 L10 80 L20 80 L30 70 Z" fill="#e74c3c" />
              <path d="M75 65 L90 80 L80 80 L70 70 Z" fill="#e74c3c" />
              <!-- 尾部喷气口 (灰色) -->
              <path d="M42 75 L40 83 L60 83 L58 75 Z" fill="#7f8c8d" />
              <!-- 火箭舱身 (黄色渐变) -->
              <defs>
                <linearGradient id="rocketBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#fff200" />
                  <stop offset="50%" stop-color="#f1c40f" />
                  <stop offset="100%" stop-color="#f39c12" />
                </linearGradient>
                <linearGradient id="rocketWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#74b9ff" />
                  <stop offset="100%" stop-color="#0984e3" />
                </linearGradient>
              </defs>
              <!-- 火箭机头 (红色) -->
              <path d="M50 12 C62 25 66 42 66 65 L34 65 C34 42 38 25 50 12 Z" fill="url(#rocketBodyGrad)" stroke="#d35400" stroke-width="2.5" />
              <path d="M50 12 C55 18 60 27 61 36 L39 36 C40 27 45 18 50 12 Z" fill="#e74c3c" />
              <!-- 舷窗框 -->
              <circle cx="50" cy="48" r="14" fill="#bdc3c7" stroke="#7f8c8d" stroke-width="2" />
              <!-- 玻璃面 (蓝色渐变) -->
              <circle cx="50" cy="48" r="11" fill="url(#rocketWindowGrad)" />
            </svg>
            <div class="space-rocket__pilot">${avatarEmoji}</div>
            <div class="space-rocket__rainbow-tail"></div>
          </div>
        </div>
      </div>
      
      <!-- 舱内自动签到广播通知区域 -->
      <div id="space-broadcast-area"></div>
      
      <!-- 像素级复刻：3D飞船驾驶舱底座面板 -->
      <div class="cockpit-panel">
        <!-- 左侧：宇航员指示窗 -->
        <div class="cockpit-panel__left" id="go-profile" style="cursor:pointer">
          <div class="cockpit-panel__avatar-wrapper">
            ${avatarEmoji}
            <div class="cockpit-panel__level-badge">等级 ${level.level}</div>
          </div>
          <div class="cockpit-panel__name-info">
            <div class="cockpit-panel__name">航天员 ${child.name}</div>
            <div class="cockpit-panel__title">${level.title} ${level.icon}</div>
          </div>
        </div>
        
        <!-- 中间：发光星星罐、雷达扫描屏、3D物理糖果键 -->
        <div class="cockpit-panel__center">
          <!-- 发光玻璃星星罐 (Gold Star Jar) -->
          <div class="star-jar-wrapper">
            <div class="star-jar">
              <span class="star-jar__star">⭐</span>
            </div>
            <div class="star-jar__value" id="panel-coins">${App.Utils.formatNumber(data.coins)} 星币</div>
          </div>
          
          <!-- 偏振扫描雷达 -->
          <div class="space-radar">
            <div class="space-radar__sweep"></div>
            <div class="space-radar__dot space-radar__dot--1"></div>
            <div class="space-radar__dot space-radar__dot--2"></div>
            <div class="space-radar__dot space-radar__dot--3"></div>
          </div>
          
          <!-- 3D 糖果物理按键组 -->
          <div class="console-buttons">
            <button class="btn--3d-candy btn--3d-candy--yellow" id="btn-console-prev" title="历史记录"></button>
            <button class="btn--3d-candy btn--3d-candy--green" id="btn-console-play" title="播放音乐"></button>
            <button class="btn--3d-candy btn--3d-candy--red" id="btn-console-close" title="退出飞船"></button>
          </div>
        </div>
        
        <!-- 右侧：飞船能量指示器与家长控制 -->
        <div class="cockpit-panel__right">
          <div class="console-energy">
            <div class="console-energy__title">飞船能量</div>
            <div class="console-energy__bar">
              <div class="console-energy__dot"></div>
              <div class="console-energy__dot"></div>
              <div class="console-energy__dot"></div>
              <div class="console-energy__dot"></div>
            </div>
          </div>
          <button class="btn btn--sm btn--parent-control" id="go-parent">⚙️ 家长控制室</button>
        </div>
      </div>
    `;
  },

  afterRender() {
    // 自动签到逻辑
    this.handleAutoCheckIn();

    // 绑定飞船航行点击事件
    const rocket = document.getElementById('space-rocket');
    const planets = document.querySelectorAll('.planet-item');
    let isTransitioning = false;

    planets.forEach(planet => {
      planet.addEventListener('click', () => {
        if (isTransitioning) return;
        isTransitioning = true;
        
        const targetPage = planet.dataset.target;
        
        // 计算飞船目标移动坐标
        const mapEl = document.querySelector('.space-map');
        const mapRect = mapEl.getBoundingClientRect();
        const planetRect = planet.getBoundingClientRect();
        
        // 计算目标位置相对于 .space-map 的中心点坐标
        const targetX = planetRect.left - mapRect.left + (planetRect.width / 2) - (rocket.offsetWidth / 2);
        const targetY = planetRect.top - mapRect.top + (planetRect.height / 2) - (rocket.offsetHeight / 2);
        
        // 获取当前飞船的中心坐标
        const currentX = rocket.offsetLeft;
        const currentY = rocket.offsetTop;
        
        // 用三角函数算角度以将机头对准目标星球
        const dx = targetX - currentX;
        const dy = targetY - currentY;
        const angle = Math.atan2(dy, dx) * 180 / Math.PI + 90; // 🚀 默认方向朝上，计算旋转角度
        
        // 激活推进器彩虹尾焰和角度旋转
        rocket.classList.add('space-rocket--flying');
        rocket.style.transform = `rotate(${angle}deg)`;
        
        // 平滑飞行飞向目的地
        setTimeout(() => {
          rocket.style.left = `${targetX}px`;
          rocket.style.top = `${targetY}px`;
        }, 50);

        // 飞行结束时（1.8秒后）触发闪光并路由跳转
        setTimeout(() => {
          // 爆花庆祝特效
          if (App.Components?.Confetti) {
            App.Components.Confetti.fire();
          }
          
          // 给主屏幕增加星光闪烁遮罩
          const flashOverlay = document.createElement('div');
          flashOverlay.style.position = 'fixed';
          flashOverlay.style.top = '0';
          flashOverlay.style.left = '0';
          flashOverlay.style.width = '100vw';
          flashOverlay.style.height = '100vh';
          flashOverlay.style.background = 'white';
          flashOverlay.style.zIndex = '300';
          flashOverlay.style.opacity = '0';
          flashOverlay.style.transition = 'opacity 0.25s ease';
          document.body.appendChild(flashOverlay);
          
          setTimeout(() => {
            flashOverlay.style.opacity = '1';
          }, 10);
          
          setTimeout(() => {
            if (document.body.contains(flashOverlay)) {
              document.body.removeChild(flashOverlay);
            }
            App.Router.navigate(targetPage);
          }, 260);
          
        }, 1800);
      });
    });

    // 底部控制台的彩蛋物理按键交互
    document.getElementById('btn-console-prev')?.addEventListener('click', () => {
      App.Components.Toast.show('📂 正在调取航行日志...', 'success');
      setTimeout(() => App.Router.navigate('profile'), 800);
    });
    
    document.getElementById('btn-console-play')?.addEventListener('click', () => {
      App.Components.Toast.show('🎵 太空音乐盒正在启动...', 'success');
    });

    document.getElementById('btn-console-close')?.addEventListener('click', () => {
      App.Components.Modal.confirm({
        title: '🛸 退出系统',
        content: '确定要关闭飞船回到现实世界吗？',
        onConfirm: () => {
          App.Router.navigate('login');
        }
      });
    });

    // 绑定其他面板操作
    document.getElementById('go-profile')?.addEventListener('click', () => {
      if (isTransitioning) return;
      App.Router.navigate('profile');
    });

    document.getElementById('go-parent')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isTransitioning) return;
      
      // 触发进入家长后台，跳转到 profile 页，并弹出密码框
      App.Router.navigate('profile', { showParentGate: true });
    });
  },

  handleAutoCheckIn() {
    const result = App.Store.checkIn();
    if (result) {
      const area = document.getElementById('space-broadcast-area');
      if (area) {
        let bonusText = result.bonus > 0 ? ` 获得星空能量补给 ⭐${result.bonus} 星币！` : '';
        area.innerHTML = `
          <div class="checkin-broadcast">
            🛸 【飞船广播】每日星际补给站成功签到！<br>
            您已在宇宙深空中连续探索航行第 ${result.streak} 天！${bonusText}
          </div>
        `;
        // 更新钱罐数值
        App.Components.Header.update();
        const coinsEl = document.getElementById('panel-coins');
        if (coinsEl) {
          const updatedData = App.Store.getChildData();
          coinsEl.textContent = App.Utils.formatNumber(updatedData.coins);
        }
        
        // 自动清除广播
        setTimeout(() => {
          const broadcastEl = document.querySelector('.checkin-broadcast');
          if (broadcastEl) {
            broadcastEl.style.opacity = '0';
            broadcastEl.style.transform = 'translate(-50%, -20px)';
            broadcastEl.style.transition = 'all 0.5s ease';
            setTimeout(() => area.innerHTML = '', 500);
          }
        }, 4000);

        // 检查解锁成就
        const newAch = App.Store.checkAchievements();
        if (newAch.length > 0) {
          setTimeout(() => {
            App.Components.Confetti.fire();
            App.Components.Toast.show(`🏆 解锁成就: ${newAch[0].title}!`, 'success');
          }, 800);
        }
      }
    }
  },

  destroy() {}
};
