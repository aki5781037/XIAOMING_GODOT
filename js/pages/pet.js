/**
 * 小明乐园 - 宠物养成页面 (沉浸式宽屏改版)
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Pet = {
  currentTab: 'food',

  render(container) {
    const pets = App.Store.getPets();
    const pet = App.Store.getActivePet();
    
    // 如果没有宠物，则显示空状态
    if (!pet && pets.length === 0) {
      container.innerHTML = `<div class="pet-immersive-page page-enter">
        <div class="pet-empty-cabin">
          <div class="empty-state__icon">🥚</div>
          <div class="empty-state__title">太空宠物舱空空的...</div>
          <div class="empty-state__desc">你还没有太空宠物哦，快驾驶飞船去商店领养一只吧！</div>
          <div class="pet-empty-actions">
            <button class="btn btn--back-map" id="btn-back-home">🌌 返回星系</button>
            <button class="btn btn--primary" id="btn-go-shop">🛍️ 去太空港商店</button>
          </div>
        </div>
      </div>`;
      return;
    }
    
    const activePet = pet || pets[0];
    if (!pet && pets.length > 0) App.Store.setActivePet(pets[0].id);
    const petType = App.Constants.PET_TYPES[activePet.type];
    const stage = App.Utils.getPetStage(activePet.exp);
    const stageProgress = App.Utils.getPetStageProgress(activePet.exp);
    const hungerClass = activePet.hunger < 30 ? 'progress-bar__fill--danger' : activePet.hunger < 60 ? 'progress-bar__fill--warning' : 'progress-bar__fill--success';
    const happyClass = activePet.happiness < 30 ? 'progress-bar__fill--danger' : activePet.happiness < 60 ? 'progress-bar__fill--warning' : 'progress-bar__fill--success';
    const spriteAnim = activePet.hunger < 30 ? 'pet-sprite--hungry' : activePet.happiness < 30 ? 'pet-sprite--sad' : 'pet-sprite--happy';
    const data = App.Store.getChildData();
    const playLeft = data.playCountToday?.date === App.Utils.getToday() ? 3 - data.playCountToday.count : 3;
    
    // 获取当前佩戴的装扮
    const outfitEmojis = [];
    const wornItems = {
      hat: activePet.outfit?.hat || null,
      scarf: activePet.outfit?.scarf || null,
      accessory: activePet.outfit?.accessory || null
    };
    
    if (wornItems.hat) { const item = App.Constants.SHOP_ITEMS.find(i => i.id === wornItems.hat); if (item) outfitEmojis.push({ emoji: item.emoji, slot: 'hat', name: item.name }); }
    if (wornItems.scarf) { const item = App.Constants.SHOP_ITEMS.find(i => i.id === wornItems.scarf); if (item) outfitEmojis.push({ emoji: item.emoji, slot: 'scarf', name: item.name }); }
    if (wornItems.accessory) { const item = App.Constants.SHOP_ITEMS.find(i => i.id === wornItems.accessory); if (item) outfitEmojis.push({ emoji: item.emoji, slot: 'accessory', name: item.name }); }

    const inv = App.Store.getInventory();
    
    // 过滤得到拥有的食物和装扮
    const foodItems = inv.filter(i => {
      const def = App.Constants.SHOP_ITEMS.find(s => s.id === i.itemId);
      return def && def.type === 'food';
    });
    
    const outfitItems = inv.filter(i => {
      const def = App.Constants.SHOP_ITEMS.find(s => s.id === i.itemId);
      return def && def.type === 'outfit';
    });

    container.innerHTML = `<div class="pet-immersive-page page-enter">
      <!-- 顶部状态与导航区域 -->
      <div class="pet-top-nav">
        <button class="btn btn--back-map" id="btn-back-home">🌌 返回星际地图</button>
        
        <!-- 宠物切换选择器 -->
        ${pets.length > 1 ? `<div class="pet-capsule-selector" id="pet-selector">
          ${pets.map(p => {
            const pt = App.Constants.PET_TYPES[p.type];
            return `<div class="pet-selector-capsule ${p.id === activePet.id ? 'pet-selector-capsule--active' : ''}" data-id="${p.id}">
              <span class="pet-selector-capsule__emoji">${pt.emoji}</span>
              <span class="pet-selector-capsule__name">${p.name}</span>
            </div>`;
          }).join('')}
        </div>` : `<div class="pet-title-banner">👽 太空生物养成舱</div>`}
      </div>

      <!-- 左右分栏 -->
      <div class="pet-split-container">
        
        <!-- 左侧：3D胶囊展示舱 -->
        <div class="pet-capsule-display-pod">
          <div class="capsule-glass-container">
            <!-- 玻璃高光反光罩 -->
            <div class="glass-glare"></div>
            
            <!-- 舱内漂浮的粒子/光晕 -->
            <div class="cabin-halo"></div>
            
            <!-- 穿戴装扮悬浮显示 -->
            <div class="pet-pod-outfits">
              ${outfitEmojis.map(oe => `<div class="worn-badge" title="${oe.name}">${oe.emoji}</div>`).join('')}
            </div>

            <!-- 宠物核心精灵 -->
            <div class="pet-pod-sprite-wrapper">
              <div class="pet-pod-sprite ${spriteAnim}">${petType.emoji}</div>
              <!-- 投食飞入的食物动画占位 -->
              <div class="feed-fly-animation" id="feed-fly"></div>
            </div>
            
            <!-- 舱室底座 -->
            <div class="pod-pedestal">
              <div class="pedestal-glow"></div>
            </div>
          </div>
          
          <!-- 宠物信息控制面板 -->
          <div class="pet-info-dashboard">
            <div class="pet-name-plate">
              <div class="pet-display-name">${activePet.name}</div>
              <div class="pet-stage-badge">${stage.name}阶段</div>
            </div>
            
            <!-- 成长进度 -->
            <div class="pet-growth-bar-wrapper">
              <div class="pet-growth-label">🧬 进化进度 (${stage.name})</div>
              <div class="progress-bar progress-bar--sm">
                <div class="progress-bar__fill" style="width:${stageProgress * 100}%"></div>
              </div>
              <div class="pet-growth-val">${Math.round(stageProgress * 100)}%</div>
            </div>

            <!-- 状态卡片 (饥饿值/心情值) -->
            <div class="pet-stats-panel">
              <div class="pet-stat-row">
                <div class="pet-stat-label">❤️ 饱食度</div>
                <div class="progress-bar"><div class="progress-bar__fill ${hungerClass}" style="width:${activePet.hunger}%"></div></div>
                <div class="pet-stat-val">${activePet.hunger}/100</div>
              </div>
              <div class="pet-stat-row">
                <div class="pet-stat-label">😊 心情值</div>
                <div class="progress-bar"><div class="progress-bar__fill ${happyClass}" style="width:${activePet.happiness}%"></div></div>
                <div class="pet-stat-val">${activePet.happiness}/100</div>
              </div>
            </div>

            <!-- 玩耍动作按钮 -->
            <button class="btn btn--primary btn--block ${playLeft <= 0 ? 'btn--disabled' : ''}" id="btn-play">
              🎮 陪它玩耍 (${playLeft}/3)
            </button>
          </div>
        </div>

        <!-- 右侧：飞船整备舱/道具储藏柜 -->
        <div class="pet-inventory-console">
          <!-- 柜台 Tabs -->
          <div class="console-tabs">
            <div class="console-tab ${this.currentTab === 'food' ? 'console-tab--active' : ''}" id="tab-food">🍖 能量投喂</div>
            <div class="console-tab ${this.currentTab === 'outfit' ? 'console-tab--active' : ''}" id="tab-outfit">👔 卡通装扮</div>
          </div>

          <!-- 柜台网格面板 -->
          <div class="cabinet-grid-container">
            ${this.currentTab === 'food' ? 
              (foodItems.length > 0 ? 
                `<div class="cabinet-grid">
                  ${foodItems.map(i => {
                    const def = App.Constants.SHOP_ITEMS.find(s => s.id === i.itemId);
                    const effectText = Object.entries(def.effect).map(([k, v]) => `+${v}${k === 'hunger' ? '饱食' : '心情'}`).join(' ');
                    return `<div class="cabinet-item cabinet-item--food" data-item-id="${i.itemId}">
                      <div class="cabinet-item__emoji">${def.emoji}</div>
                      <div class="cabinet-item__name">${def.name}</div>
                      <div class="cabinet-item__effect">${effectText}</div>
                      <div class="cabinet-item__badge">拥有 ×${i.quantity}</div>
                      <button class="btn btn--sm btn--primary cabinet-item__btn">投喂</button>
                    </div>`;
                  }).join('')}
                </div>` : 
                `<div class="cabinet-empty">
                  <div class="cabinet-empty__icon">🥣</div>
                  <div class="cabinet-empty__text">没有食物了哦，去商店补充能量物资吧！</div>
                  <button class="btn btn--sm btn--accent" id="btn-go-shop-inside">🛍️ 购买食物</button>
                </div>`
              ) : 
              (outfitItems.length > 0 ? 
                `<div class="cabinet-grid">
                  ${outfitItems.map(i => {
                    const def = App.Constants.SHOP_ITEMS.find(s => s.id === i.itemId);
                    const isWorn = activePet.outfit?.[def.slot] === i.itemId;
                    return `<div class="cabinet-item cabinet-item--outfit ${isWorn ? 'cabinet-item--worn' : ''}" data-item-id="${i.itemId}" data-slot="${def.slot}">
                      <div class="cabinet-item__emoji">${def.emoji}</div>
                      <div class="cabinet-item__name">${def.name}</div>
                      <div class="cabinet-item__effect">${isWorn ? '✨ 已穿戴' : '未穿戴'}</div>
                      <div class="cabinet-item__badge">${def.desc}</div>
                      <button class="btn btn--sm ${isWorn ? 'btn--danger' : 'btn--secondary'} cabinet-item__btn">${isWorn ? '卸下' : '穿戴'}</button>
                    </div>`;
                  }).join('')}
                </div>` : 
                `<div class="cabinet-empty">
                  <div class="cabinet-empty__icon">👒</div>
                  <div class="cabinet-empty__text">还没有装扮饰品，去商店给它买几件好看的衣服吧！</div>
                  <button class="btn btn--sm btn--accent" id="btn-go-shop-inside">🛍️ 购买装扮</button>
                </div>`
              )
            }
          </div>
        </div>

      </div>
    </div>`;
  },

  afterRender() {
    // 返回大地图
    document.getElementById('btn-back-home')?.addEventListener('click', () => App.Router.navigate('home'));
    document.getElementById('btn-go-shop')?.addEventListener('click', () => App.Router.navigate('shop'));
    document.getElementById('btn-go-shop-inside')?.addEventListener('click', () => App.Router.navigate('shop'));
    
    // 玩耍
    document.getElementById('btn-play')?.addEventListener('click', () => this._playWithPetImmersive());

    // 切换 Tab
    document.getElementById('tab-food')?.addEventListener('click', () => {
      this.currentTab = 'food';
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });
    document.getElementById('tab-outfit')?.addEventListener('click', () => {
      this.currentTab = 'outfit';
      this.render(document.getElementById('app-main'));
      this.afterRender();
    });

    // 宠物选择器
    document.querySelectorAll('#pet-selector .pet-selector-capsule').forEach(item => {
      item.addEventListener('click', () => {
        App.Store.setActivePet(item.dataset.id);
        this.render(document.getElementById('app-main'));
        this.afterRender();
      });
    });

    // 投喂食物
    document.querySelectorAll('.cabinet-item--food').forEach(item => {
      item.addEventListener('click', (e) => {
        const itemId = item.dataset.itemId;
        this._feedPetImmersive(itemId);
      });
    });

    // 穿戴/卸下装扮
    document.querySelectorAll('.cabinet-item--outfit').forEach(item => {
      item.addEventListener('click', (e) => {
        const itemId = item.dataset.itemId;
        const slot = item.dataset.slot;
        this._dressPetImmersive(itemId, slot);
      });
    });
  },

  _feedPetImmersive(itemId) {
    const pet = App.Store.getActivePet();
    const def = App.Constants.SHOP_ITEMS.find(s => s.id === itemId);
    if (!pet || !def) return;
    
    // 扣除背包食物
    const success = App.Store.removeFromInventory(itemId, 1);
    if (!success) {
      App.Components.Toast.show('食物数量不足哦~', 'warning');
      return;
    }
    
    // 喂食宠物
    App.Store.feedPet(pet.id, def);
    
    // 动画效果 (食物 emoji 飞入)
    const flyEl = document.getElementById('feed-fly');
    if (flyEl) {
      flyEl.innerText = def.emoji;
      flyEl.classList.add('fly-active');
      setTimeout(() => flyEl.classList.remove('fly-active'), 800);
    }
    
    App.Components.Toast.show(`🍬 投喂成功！${pet.name} 吃到了美味的 ${def.name}！`, 'success');
    
    // 延时刷新页面以展现动画
    setTimeout(() => {
      this.render(document.getElementById('app-main'));
      this.afterRender();
      App.Store.checkAchievements();
    }, 600);
  },

  _playWithPetImmersive() {
    const pet = App.Store.getActivePet();
    if (!pet) return;
    const success = App.Store.playWithPet(pet.id);
    if (!success) {
      App.Components.Toast.show('今天的玩耍次数用完啦~明天再来吧！', 'warning');
      return;
    }
    
    // 播撒彩色碎屑，祝贺玩耍成功！
    if (App.Components.Confetti) {
      App.Components.Confetti.start(1.5);
    }
    
    App.Components.Toast.show(`🎮 玩耍成功！${pet.name} 开心极了，心情值 +20！`, 'success');
    
    this.render(document.getElementById('app-main'));
    this.afterRender();
  },

  _dressPetImmersive(itemId, slot) {
    const pet = App.Store.getActivePet();
    if (!pet) return;
    
    const currentWornId = pet.outfit?.[slot];
    // 如果已经穿戴，则是卸下；否则穿戴
    const targetItemId = currentWornId === itemId ? null : itemId;
    App.Store.setPetOutfit(pet.id, slot, targetItemId);
    
    if (targetItemId) {
      const def = App.Constants.SHOP_ITEMS.find(s => s.id === itemId);
      App.Components.Toast.show(`👔 成功给 ${pet.name} 穿戴了 ${def.name}！`, 'success');
    } else {
      App.Components.Toast.show(`👔 已卸下装扮`, 'info');
    }
    
    this.render(document.getElementById('app-main'));
    this.afterRender();
  },

  destroy() {}
};
