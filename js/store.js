/**
 * 小明乐园 - 数据存储层
 * 基于 localStorage 的数据管理，支持多孩子家庭系统
 */
window.App = window.App || {};

App.Store = {
  // ==================== 初始化 ====================
  /** 初始化存储，检查是否有家庭数据。返回 true 表示已有数据 */
  init() {
    const family = this.getFamily();
    return !!family;
  },

  // ==================== 家庭管理 ====================
  getFamily() {
    const data = localStorage.getItem(App.Constants.STORAGE_KEYS.FAMILY);
    return data ? JSON.parse(data) : null;
  },

  createFamily(parentName) {
    const family = {
      id: App.Utils.generateId(),
      parentName: parentName,
      children: [],
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(App.Constants.STORAGE_KEYS.FAMILY, JSON.stringify(family));
    return family;
  },

  // ==================== 孩子管理 ====================
  getChildren() {
    const family = this.getFamily();
    return family ? family.children : [];
  },

  addChild({ name, age, avatar }) {
    const family = this.getFamily();
    if (!family) return null;
    const child = {
      id: App.Utils.generateId(),
      name, age, avatar,
      createdAt: new Date().toISOString()
    };
    family.children.push(child);
    localStorage.setItem(App.Constants.STORAGE_KEYS.FAMILY, JSON.stringify(family));
    // 初始化孩子数据
    this._initChildData(child.id);
    return child;
  },

  removeChild(childId) {
    const family = this.getFamily();
    if (!family) return;
    family.children = family.children.filter(c => c.id !== childId);
    localStorage.setItem(App.Constants.STORAGE_KEYS.FAMILY, JSON.stringify(family));
    localStorage.removeItem(App.Constants.STORAGE_KEYS.CHILD_PREFIX + childId);
    // 如果删除的是当前活跃孩子，清除活跃状态
    if (this.getActiveChild()?.id === childId) {
      localStorage.removeItem(App.Constants.STORAGE_KEYS.ACTIVE_CHILD);
    }
  },

  getActiveChild() {
    const id = localStorage.getItem(App.Constants.STORAGE_KEYS.ACTIVE_CHILD);
    if (!id) return null;
    const children = this.getChildren();
    return children.find(c => c.id === id) || null;
  },

  setActiveChild(childId) {
    localStorage.setItem(App.Constants.STORAGE_KEYS.ACTIVE_CHILD, childId);
  },

  // ==================== 孩子数据 ====================
  _initChildData(childId) {
    const data = {
      coins: 50,
      totalCoinsEarned: 50,
      exp: 0,
      streak: 0,
      lastCheckIn: null,
      pets: [],
      activePetId: null,
      inventory: [],
      achievements: [],
      stats: {
        tasks_completed: 0,
        math_correct: 0,
        math_total: 0,
        pinyin_completed: 0,
        total_coins: 50
      },
      coinHistory: [],
      playCountToday: { date: null, count: 0 },
      settings: { soundEnabled: true }
    };
    localStorage.setItem(App.Constants.STORAGE_KEYS.CHILD_PREFIX + childId, JSON.stringify(data));
  },

  getChildData() {
    const child = this.getActiveChild();
    if (!child) return null;
    const data = localStorage.getItem(App.Constants.STORAGE_KEYS.CHILD_PREFIX + child.id);
    return data ? JSON.parse(data) : null;
  },

  saveChildData(data) {
    const child = this.getActiveChild();
    if (!child) return;
    localStorage.setItem(App.Constants.STORAGE_KEYS.CHILD_PREFIX + child.id, JSON.stringify(data));
  },

  // ==================== 星币操作 ====================
  getCoins() {
    const data = this.getChildData();
    return data ? data.coins : 0;
  },

  addCoins(amount, reason) {
    const data = this.getChildData();
    if (!data) return;
    data.coins += amount;
    data.totalCoinsEarned += amount;
    data.stats.total_coins = data.totalCoinsEarned;
    data.coinHistory.unshift({
      type: 'earn',
      amount,
      reason: reason || '任务奖励',
      date: new Date().toISOString()
    });
    // 只保留最近100条记录
    if (data.coinHistory.length > 100) data.coinHistory = data.coinHistory.slice(0, 100);
    this.saveChildData(data);
  },

  spendCoins(amount, reason) {
    const data = this.getChildData();
    if (!data || data.coins < amount) return false;
    data.coins -= amount;
    data.coinHistory.unshift({
      type: 'spend',
      amount,
      reason: reason || '购买物品',
      date: new Date().toISOString()
    });
    if (data.coinHistory.length > 100) data.coinHistory = data.coinHistory.slice(0, 100);
    this.saveChildData(data);
    return true;
  },

  getCoinHistory() {
    const data = this.getChildData();
    return data ? data.coinHistory : [];
  },

  // ==================== 等级与经验 ====================
  getLevel() {
    const data = this.getChildData();
    if (!data) return App.Constants.LEVELS[0];
    return App.Utils.getLevelForXp(data.exp);
  },

  getExp() {
    const data = this.getChildData();
    return data ? data.exp : 0;
  },

  addExp(amount) {
    const data = this.getChildData();
    if (!data) return;
    const oldLevel = App.Utils.getLevelForXp(data.exp);
    data.exp += amount;
    const newLevel = App.Utils.getLevelForXp(data.exp);
    this.saveChildData(data);
    // 返回是否升级
    return newLevel.level > oldLevel.level ? newLevel : null;
  },

  // ==================== 宠物 ====================
  getPets() {
    const data = this.getChildData();
    return data ? data.pets : [];
  },

  adoptPet(type, name) {
    const data = this.getChildData();
    if (!data) return null;
    const petInfo = App.Constants.PET_TYPES[type];
    if (!petInfo) return null;
    const pet = {
      id: App.Utils.generateId(),
      type, name,
      exp: 0,
      hunger: 80,
      happiness: 80,
      outfit: { hat: null, scarf: null, accessory: null },
      lastFedAt: new Date().toISOString(),
      lastPlayedAt: new Date().toISOString(),
      adoptedAt: new Date().toISOString()
    };
    data.pets.push(pet);
    if (!data.activePetId) data.activePetId = pet.id;
    this.saveChildData(data);
    return pet;
  },

  feedPet(petId, foodItem) {
    const data = this.getChildData();
    if (!data) return false;
    const pet = data.pets.find(p => p.id === petId);
    if (!pet) return false;
    // 应用食物效果
    if (foodItem.effect.hunger) {
      pet.hunger = App.Utils.clamp(pet.hunger + foodItem.effect.hunger, 0, 100);
    }
    if (foodItem.effect.happiness) {
      pet.happiness = App.Utils.clamp(pet.happiness + foodItem.effect.happiness, 0, 100);
    }
    pet.exp += 10; // 喂食增加经验
    pet.lastFedAt = new Date().toISOString();
    this.saveChildData(data);
    return true;
  },

  playWithPet(petId) {
    const data = this.getChildData();
    if (!data) return false;
    const pet = data.pets.find(p => p.id === petId);
    if (!pet) return false;
    // 检查今日玩耍次数
    const today = App.Utils.getToday();
    if (data.playCountToday.date !== today) {
      data.playCountToday = { date: today, count: 0 };
    }
    if (data.playCountToday.count >= 3) return false; // 每天最多3次
    pet.happiness = App.Utils.clamp(pet.happiness + 20, 0, 100);
    pet.exp += 5;
    pet.lastPlayedAt = new Date().toISOString();
    data.playCountToday.count++;
    this.saveChildData(data);
    return true;
  },

  getActivePet() {
    const data = this.getChildData();
    if (!data || !data.activePetId) return null;
    const pet = data.pets.find(p => p.id === data.activePetId);
    if (pet) {
      // 计算衰减
      App.Utils.calculatePetDecay(pet);
    }
    return pet || null;
  },

  setActivePet(petId) {
    const data = this.getChildData();
    if (!data) return;
    data.activePetId = petId;
    this.saveChildData(data);
  },

  setPetOutfit(petId, slot, itemId) {
    const data = this.getChildData();
    if (!data) return;
    const pet = data.pets.find(p => p.id === petId);
    if (!pet) return;
    pet.outfit[slot] = itemId;
    this.saveChildData(data);
  },

  // ==================== 背包 ====================
  getInventory() {
    const data = this.getChildData();
    return data ? data.inventory : [];
  },

  addToInventory(itemId, quantity = 1) {
    const data = this.getChildData();
    if (!data) return;
    const existing = data.inventory.find(i => i.itemId === itemId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      data.inventory.push({ itemId, quantity });
    }
    this.saveChildData(data);
  },

  removeFromInventory(itemId, quantity = 1) {
    const data = this.getChildData();
    if (!data) return false;
    const existing = data.inventory.find(i => i.itemId === itemId);
    if (!existing || existing.quantity < quantity) return false;
    existing.quantity -= quantity;
    if (existing.quantity <= 0) {
      data.inventory = data.inventory.filter(i => i.itemId !== itemId);
    }
    this.saveChildData(data);
    return true;
  },

  hasItem(itemId) {
    const inv = this.getInventory();
    const item = inv.find(i => i.itemId === itemId);
    return item ? item.quantity > 0 : false;
  },

  getItemQuantity(itemId) {
    const inv = this.getInventory();
    const item = inv.find(i => i.itemId === itemId);
    return item ? item.quantity : 0;
  },

  // ==================== 成就 ====================
  getAchievements() {
    const data = this.getChildData();
    return data ? data.achievements : [];
  },

  unlockAchievement(achievementId) {
    const data = this.getChildData();
    if (!data) return null;
    if (data.achievements.includes(achievementId)) return null;
    data.achievements.push(achievementId);
    // 发放成就奖励
    const achDef = App.Constants.ACHIEVEMENTS.find(a => a.id === achievementId);
    if (achDef && achDef.reward) {
      data.coins += achDef.reward;
      data.totalCoinsEarned += achDef.reward;
      data.stats.total_coins = data.totalCoinsEarned;
    }
    this.saveChildData(data);
    return achDef;
  },

  /** 检查并解锁满足条件的成就，返回新解锁的成就数组 */
  checkAchievements() {
    const data = this.getChildData();
    if (!data) return [];
    const newlyUnlocked = [];
    for (const ach of App.Constants.ACHIEVEMENTS) {
      if (data.achievements.includes(ach.id)) continue;
      let met = false;
      const c = ach.condition;
      switch (c.type) {
        case 'tasks_completed': met = data.stats.tasks_completed >= c.target; break;
        case 'streak': met = data.streak >= c.target; break;
        case 'pets_owned': met = data.pets.length >= c.target; break;
        case 'pet_stage': {
          const stages = App.Constants.PET_STAGES;
          const targetIdx = stages.findIndex(s => s.stage === c.target);
          met = data.pets.some(p => {
            const petStage = App.Utils.getPetStage(p.exp);
            const petIdx = stages.findIndex(s => s.stage === petStage.stage);
            return petIdx >= targetIdx;
          });
          break;
        }
        case 'total_coins': met = data.totalCoinsEarned >= c.target; break;
        case 'math_correct': met = data.stats.math_correct >= c.target; break;
        case 'pinyin_completed': met = data.stats.pinyin_completed >= c.target; break;
      }
      if (met) {
        const unlocked = this.unlockAchievement(ach.id);
        if (unlocked) newlyUnlocked.push(unlocked);
      }
    }
    return newlyUnlocked;
  },

  // ==================== 统计数据 ====================
  getStats() {
    const data = this.getChildData();
    return data ? data.stats : {};
  },

  incrementStat(name, value = 1) {
    const data = this.getChildData();
    if (!data) return;
    if (typeof data.stats[name] === 'undefined') data.stats[name] = 0;
    data.stats[name] += value;
    this.saveChildData(data);
  },

  // ==================== 签到/打卡 ====================
  checkIn() {
    const data = this.getChildData();
    if (!data) return null;
    const today = App.Utils.getToday();
    if (data.lastCheckIn === today) return null; // 今天已签到
    // 检查连续性
    const yesterday = App.Utils.formatDate(new Date(Date.now() - 86400000));
    if (data.lastCheckIn === yesterday) {
      data.streak += 1;
    } else {
      data.streak = 1;
    }
    data.lastCheckIn = today;
    // 检查连续打卡奖励
    const bonus = App.Constants.STREAK_BONUSES[data.streak];
    if (bonus) {
      data.coins += bonus;
      data.totalCoinsEarned += bonus;
      data.stats.total_coins = data.totalCoinsEarned;
    }
    this.saveChildData(data);
    return { streak: data.streak, bonus: bonus || 0 };
  },

  getStreak() {
    const data = this.getChildData();
    return data ? data.streak : 0;
  },

  getLastCheckIn() {
    const data = this.getChildData();
    return data ? data.lastCheckIn : null;
  },

  // ==================== 家长PIN ====================
  getParentPin() {
    return localStorage.getItem(App.Constants.STORAGE_KEYS.PARENT_PIN);
  },

  setParentPin(pin) {
    localStorage.setItem(App.Constants.STORAGE_KEYS.PARENT_PIN, pin);
  },

  verifyParentPin(pin) {
    return this.getParentPin() === pin;
  },

  // ==================== 设置 ====================
  getSettings() {
    const data = this.getChildData();
    return data ? data.settings : { soundEnabled: true };
  },

  updateSettings(updates) {
    const data = this.getChildData();
    if (!data) return;
    Object.assign(data.settings, updates);
    this.saveChildData(data);
  }
};
