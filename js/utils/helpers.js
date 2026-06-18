/**
 * 小明乐园 - 工具函数库
 */
window.App = window.App || {};

App.Utils = {
  /** 生成唯一ID */
  generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  /** 格式化日期为 YYYY-MM-DD */
  formatDate(date) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  /** 获取今天的日期字符串 */
  getToday() {
    return this.formatDate(new Date());
  },

  /** 格式化数字（加千位分隔符） */
  formatNumber(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  },

  /** 根据经验值获取等级信息 */
  getLevelForXp(xp) {
    const levels = App.Constants.LEVELS;
    let current = levels[0];
    for (let i = levels.length - 1; i >= 0; i--) {
      if (xp >= levels[i].xp) {
        current = levels[i];
        break;
      }
    }
    return current;
  },

  /** 获取到下一等级还需多少经验 */
  getXpForNextLevel(xp) {
    const levels = App.Constants.LEVELS;
    for (let i = 0; i < levels.length; i++) {
      if (xp < levels[i].xp) {
        return levels[i].xp - xp;
      }
    }
    return 0; // 已满级
  },

  /** 获取当前等级的经验进度(0-1) */
  getXpProgress(xp) {
    const levels = App.Constants.LEVELS;
    let currentLevelXp = 0;
    let nextLevelXp = levels[levels.length - 1].xp;
    for (let i = 0; i < levels.length; i++) {
      if (xp < levels[i].xp) {
        nextLevelXp = levels[i].xp;
        currentLevelXp = i > 0 ? levels[i - 1].xp : 0;
        break;
      }
      if (i === levels.length - 1) {
        return 1; // 满级
      }
    }
    return (xp - currentLevelXp) / (nextLevelXp - currentLevelXp);
  },

  /** 限制值在范围内 */
  clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  },

  /** 生成随机整数 [min, max] */
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  /** 随机打乱数组 */
  shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  /** 防抖函数 */
  debounce(fn, ms) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  },

  /** 计算时间距离（多久前） */
  timeAgo(date) {
    const now = Date.now();
    const diff = now - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 30) return `${days}天前`;
    return this.formatDate(date);
  },

  /** 计算宠物属性衰减（基于上次互动时间） */
  calculatePetDecay(pet) {
    if (!pet || !pet.lastFedAt) return pet;
    const hoursSinceLastFed = (Date.now() - new Date(pet.lastFedAt).getTime()) / 3600000;
    const hoursSinceLastPlayed = pet.lastPlayedAt
      ? (Date.now() - new Date(pet.lastPlayedAt).getTime()) / 3600000
      : hoursSinceLastFed;
    const hungerDecay = Math.min(hoursSinceLastFed * 3, 60);
    const happinessDecay = Math.min(hoursSinceLastPlayed * 2, 50);
    pet.hunger = Math.max(0, Math.round(pet.hunger - hungerDecay));
    pet.happiness = Math.max(0, Math.round(pet.happiness - happinessDecay));
    return pet;
  },

  /** 获取宠物当前阶段信息 */
  getPetStage(petXp) {
    const stages = App.Constants.PET_STAGES;
    let current = stages[0];
    for (let i = stages.length - 1; i >= 0; i--) {
      if (petXp >= stages[i].xp) {
        current = stages[i];
        break;
      }
    }
    return current;
  },

  /** 获取宠物到下一阶段的进度(0-1) */
  getPetStageProgress(petXp) {
    const stages = App.Constants.PET_STAGES;
    let currentXp = 0;
    let nextXp = stages[stages.length - 1].xp;
    for (let i = 0; i < stages.length; i++) {
      if (petXp < stages[i].xp) {
        nextXp = stages[i].xp;
        currentXp = i > 0 ? stages[i - 1].xp : 0;
        return (petXp - currentXp) / (nextXp - currentXp);
      }
    }
    return 1;
  },

  /** 从数组中随机取n个不重复元素 */
  randomPick(arr, n) {
    const shuffled = this.shuffleArray(arr);
    return shuffled.slice(0, Math.min(n, arr.length));
  }
};
