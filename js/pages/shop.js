/**
 * 小明乐园 - 奖励商店页面 (沉浸式宽屏太空太空港改版)
 */
window.App = window.App || {};
App.Pages = App.Pages || {};

App.Pages.Shop = {
  filter: 'all',

  render(container) {
    const coins = App.Store.getCoins();
    const tabs = [
      { id: 'all', label: '🚀 全部物资' }, 
      { id: 'pet', label: '🐾 领养宠物' },
      { id: 'food', label: '🍖 能量食品' }, 
      { id: 'outfit', label: '👔 卡通装扮' },
      { id: 'avatar_frame', label: '🖼️ 太空头像' }
    ];
    let items = App.Constants.SHOP_ITEMS;
    if (this.filter !== 'all') {
      items = items.filter(i => i.type === this.filter || (this.filter === 'avatar_frame' && (i.type === 'avatar_frame' || i.type === 'avatar_bg')));
    }
    const ownedPets = App.Store.getPets().map(p => p.type);

    container.innerHTML = `<div class="shop-immersive-page page-enter">
      <!-- 顶部导航区 -->
      <div class="shop-top-nav">
        <button class="btn btn--back-map" id="btn-back-home">🌌 返回星际地图</button>
        
        <div class="shop-title-container">
          <div class="shop-title-main">🌌 太空港补给站</div>
          <div class="shop-title-sub">在这里可以用你的星币兑换好玩的物品哦</div>
        </div>

        <!-- 3D 磨砂玻璃发光星星罐 -->
        <div class="star-jar-wrapper">
          <div class="star-jar">
            <div class="star-jar__star">⭐</div>
          </div>
          <div class="star-jar__value">${App.Utils.formatNumber(coins)} 星币</div>
        </div>
      </div>

      <!-- 货架控制台 -->
      <div class="shop-shelves-container">
        <!-- 分类控制 Tab -->
        <div class="shop-tabs-immersive" id="shop-tabs">
          ${tabs.map(t => `<div class="shop-tab-immersive ${this.filter === t.id ? 'shop-tab-immersive--active' : ''}" data-tab="${t.id}">${t.label}</div>`).join('')}
        </div>

        <!-- 商品陈列格栅 -->
        <div class="shop-shelves-grid" id="shop-grid">
          ${items.map(item => {
            const canBuy = coins >= item.price;
            const isPetOwned = item.type === 'pet' && ownedPets.includes(item.petType);
            const isOutfitOwned = (item.type === 'outfit' || item.type === 'avatar_frame' || item.type === 'avatar_bg') && App.Store.hasItem(item.id);
            const isSoldOut = isPetOwned || isOutfitOwned;

            // 商品的色彩标识
            let rarityClass = 'item-common';
            if (item.price >= 200) rarityClass = 'item-legendary';
            else if (item.price >= 80) rarityClass = 'item-rare';

            return `<div class="shop-item-card ${rarityClass} ${isSoldOut ? 'shop-item-card--soldout' : ''}" data-id="${item.id}">
              ${isSoldOut ? '<div class="shop-item-card__sold-tag">已拥有</div>' : ''}
              
              <div class="shop-item-card__emoji-box">
                <div class="shop-item-card__emoji">${item.emoji}</div>
                <div class="shop-item-card__shadow"></div>
              </div>
              
              <div class="shop-item-card__info">
                <div class="shop-item-card__name">${item.name}</div>
                <div class="shop-item-card__desc">${item.desc || '太空物资供应'}</div>
              </div>

              <div class="shop-item-card__footer">
                <div class="shop-item-card__price">
                  <span class="price-icon">⭐</span>
                  <span class="price-val">${item.price}</span>
                </div>
                
                <button class="btn btn--sm ${isSoldOut ? 'btn--ghost btn--disabled' : canBuy ? 'btn--primary' : 'btn--ghost btn--disabled'}" data-buy="${item.id}">
                  ${isSoldOut ? '已拥有' : canBuy ? '兑换' : '星币不足'}
                </button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  },

  afterRender() {
    // 返回大地图
    document.getElementById('btn-back-home')?.addEventListener('click', () => App.Router.navigate('home'));

    // 分类 Tab 点击事件
    document.querySelectorAll('#shop-tabs .shop-tab-immersive').forEach(tab => {
      tab.addEventListener('click', () => {
        this.filter = tab.dataset.tab;
        this.render(document.getElementById('app-main'));
        this.afterRender();
      });
    });

    // 购买按钮事件
    document.querySelectorAll('[data-buy]').forEach(btn => {
      if (btn.classList.contains('btn--disabled')) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.dataset.buy;
        const item = App.Constants.SHOP_ITEMS.find(i => i.id === itemId);
        if (!item) return;

        if (item.type === 'pet') {
          this._buyPetImmersive(item);
        } else {
          App.Components.Modal.confirm({
            title: `🛍️ 兑换太空物资`,
            content: `你确定花费 <strong style="color:var(--c-coin)">⭐ ${item.price}</strong> 星币兑换 <strong>${item.emoji} ${item.name}</strong> 吗？`,
            onConfirm: () => {
              if (App.Store.spendCoins(item.price, `兑换${item.name}`)) {
                App.Store.addToInventory(item.id, 1);
                App.Components.Toast.show(`🎉 成功兑换 ${item.emoji} ${item.name}! 已存入整备舱！`, 'success');
                // 播放礼花效果
                if (App.Components.Confetti) {
                  App.Components.Confetti.fire();
                }
                this.render(document.getElementById('app-main'));
                this.afterRender();
              } else {
                App.Components.Toast.show('星币不够啦，去完成任务赚更多吧！', 'warning');
              }
            }
          });
        }
      });
    });
  },

  _buyPetImmersive(item) {
    App.Components.Modal.prompt({
      title: `🎉 领养太空萌宠`,
      content: `你即将花费 <strong style="color:var(--c-coin)">⭐ ${item.price}</strong> 星币领养 <strong>${item.emoji} ${item.name}</strong>，请给你的新伙伴起一个名字吧：`,
      placeholder: '小主人的新萌宠名字...',
      onSubmit: (name) => {
        if (!name || name.trim() === '') {
          App.Components.Toast.show('名字不能为空哦！', 'warning');
          return;
        }
        if (App.Store.spendCoins(item.price, `领养${item.name}`)) {
          App.Store.adoptPet(item.petType, name);
          App.Components.Confetti.fire();
          App.Components.Toast.show(`🎉 领养成功！${name} 已经坐飞船飞抵你的宠物舱啦！`, 'success');
          const newAch = App.Store.checkAchievements();
          if (newAch.length > 0) {
            setTimeout(() => App.Components.Toast.show(`🏆 达成成就：${newAch[0].title}`, 'success'), 800);
          }
          this.render(document.getElementById('app-main'));
          this.afterRender();
        } else {
          App.Components.Toast.show('星币不够啦！', 'warning');
        }
      }
    });
  },

  destroy() { 
    this.filter = 'all'; 
  }
};
