/**
 * 小明乐园 - 全局常量定义
 * 包含所有游戏数据、配置和常量
 */
window.App = window.App || {};

App.Constants = {
  // ==================== 存储键 ====================
  STORAGE_KEYS: {
    FAMILY: 'xm_family',
    ACTIVE_CHILD: 'xm_active_child',
    CHILD_PREFIX: 'xm_child_',
    PARENT_PIN: 'xm_parent_pin',
    SETTINGS: 'xm_settings'
  },

  // ==================== 导航项 ====================
  NAV_ITEMS: [
    { id: 'home', icon: '🏠', label: '首页' },
    { id: 'tasks', icon: '📚', label: '学习' },
    { id: 'pet', icon: '🐾', label: '宠物' },
    { id: 'shop', icon: '🎁', label: '商店' },
    { id: 'profile', icon: '👤', label: '我的' }
  ],

  // ==================== 头像选项 ====================
  AVATARS: [
    { id: 'boy1', emoji: '👦', name: '阳光男孩' },
    { id: 'boy2', emoji: '🧒', name: '酷酷男孩' },
    { id: 'girl1', emoji: '👧', name: '可爱女孩' },
    { id: 'girl2', emoji: '👩', name: '活泼女孩' },
    { id: 'cat', emoji: '😺', name: '猫咪头像' },
    { id: 'bear', emoji: '🐻', name: '小熊头像' },
    { id: 'star', emoji: '🌟', name: '星星头像' },
    { id: 'rocket', emoji: '🚀', name: '火箭头像' }
  ],

  // ==================== 等级系统 ====================
  LEVELS: [
    { level: 1, xp: 0, title: '学习新手', icon: '🌱' },
    { level: 2, xp: 100, title: '知识学徒', icon: '🌿' },
    { level: 3, xp: 300, title: '智慧少年', icon: '🌳' },
    { level: 4, xp: 600, title: '小小学者', icon: '⭐' },
    { level: 5, xp: 1000, title: '知识达人', icon: '🌟' },
    { level: 6, xp: 1500, title: '学习大师', icon: '💫' },
    { level: 7, xp: 2100, title: '学霸之星', icon: '👑' }
  ],

  // ==================== 学科分类 ====================
  CATEGORIES: {
    math: { name: '数学', icon: '🔢', color: '#6C5CE7' },
    pinyin: { name: '拼音', icon: '🗣️', color: '#E17055' }
  },

  // ==================== 难度设定 ====================
  DIFFICULTY: {
    1: { name: '简单', stars: 1, coinReward: 5, label: '⭐' },
    2: { name: '中等', stars: 2, coinReward: 10, label: '⭐⭐' },
    3: { name: '困难', stars: 3, coinReward: 20, label: '⭐⭐⭐' }
  },

  // ==================== 宠物类型 ====================
  PET_TYPES: {
    cat: { name: '小猫咪', emoji: '🐱', price: 100, desc: '温柔可爱的小猫咪' },
    dog: { name: '小狗狗', emoji: '🐶', price: 100, desc: '忠诚活泼的小狗狗' },
    rabbit: { name: '小兔兔', emoji: '🐰', price: 120, desc: '软萌可爱的小兔子' },
    dragon: { name: '小龙龙', emoji: '🐲', price: 200, desc: '威风凛凛的小飞龙' },
    unicorn: { name: '独角兽', emoji: '🦄', price: 300, desc: '梦幻神奇的独角兽' }
  },

  // ==================== 宠物成长阶段 ====================
  PET_STAGES: [
    { stage: 'egg', name: '蛋', xp: 0, sizeClass: 'pet-size-sm' },
    { stage: 'baby', name: '幼年', xp: 50, sizeClass: 'pet-size-md' },
    { stage: 'teen', name: '少年', xp: 200, sizeClass: 'pet-size-lg' },
    { stage: 'adult', name: '成年', xp: 500, sizeClass: 'pet-size-xl' },
    { stage: 'legendary', name: '传说', xp: 1000, sizeClass: 'pet-size-xl' }
  ],

  // ==================== 商店物品 ====================
  SHOP_ITEMS: [
    // 宠物（特殊类别）
    { id: 'pet_cat', name: '小猫咪', type: 'pet', petType: 'cat', price: 100, emoji: '🐱', desc: '温柔可爱的小猫咪' },
    { id: 'pet_dog', name: '小狗狗', type: 'pet', petType: 'dog', price: 100, emoji: '🐶', desc: '忠诚活泼的小狗狗' },
    { id: 'pet_rabbit', name: '小兔兔', type: 'pet', petType: 'rabbit', price: 120, emoji: '🐰', desc: '软萌可爱的小兔子' },
    { id: 'pet_dragon', name: '小龙龙', type: 'pet', petType: 'dragon', price: 200, emoji: '🐲', desc: '威风凛凛的小飞龙' },
    { id: 'pet_unicorn', name: '独角兽', type: 'pet', petType: 'unicorn', price: 300, emoji: '🦄', desc: '梦幻神奇的独角兽' },
    // 食物
    { id: 'food_fish', name: '小鱼干', type: 'food', price: 10, emoji: '🐟', effect: { hunger: 20 }, desc: '恢复20点饥饿值' },
    { id: 'food_bone', name: '肉骨头', type: 'food', price: 15, emoji: '🦴', effect: { hunger: 30 }, desc: '恢复30点饥饿值' },
    { id: 'food_carrot', name: '胡萝卜', type: 'food', price: 8, emoji: '🥕', effect: { hunger: 15 }, desc: '恢复15点饥饿值' },
    { id: 'food_cake', name: '小蛋糕', type: 'food', price: 25, emoji: '🍰', effect: { hunger: 40, happiness: 10 }, desc: '恢复40饥饿+10心情' },
    { id: 'food_star_candy', name: '星星糖', type: 'food', price: 30, emoji: '🍬', effect: { hunger: 20, happiness: 20 }, desc: '恢复20饥饿+20心情' },
    // 装饰品
    { id: 'outfit_hat_party', name: '派对帽', type: 'outfit', slot: 'hat', price: 50, emoji: '🎩', desc: '可爱的派对小帽子' },
    { id: 'outfit_hat_crown', name: '小皇冠', type: 'outfit', slot: 'hat', price: 100, emoji: '👑', desc: '闪亮的小皇冠' },
    { id: 'outfit_scarf_red', name: '红围巾', type: 'outfit', slot: 'scarf', price: 40, emoji: '🧣', desc: '温暖的红围巾' },
    { id: 'outfit_glasses', name: '酷墨镜', type: 'outfit', slot: 'accessory', price: 60, emoji: '🕶️', desc: '帅气的墨镜' },
    { id: 'outfit_bow', name: '蝴蝶结', type: 'outfit', slot: 'accessory', price: 35, emoji: '🎀', desc: '漂亮的蝴蝶结' },
    // 头像框
    { id: 'avatar_frame_star', name: '星星头像框', type: 'avatar_frame', price: 80, emoji: '⭐', desc: '闪闪发光的星星框' },
    { id: 'avatar_frame_heart', name: '爱心头像框', type: 'avatar_frame', price: 80, emoji: '❤️', desc: '甜蜜的爱心框' },
    // 头像背景
    { id: 'avatar_bg_rainbow', name: '彩虹背景', type: 'avatar_bg', price: 60, emoji: '🌈', desc: '绚丽的彩虹背景' },
    { id: 'avatar_bg_space', name: '星空背景', type: 'avatar_bg', price: 100, emoji: '🌌', desc: '神秘的星空背景' }
  ],

  // ==================== 成就定义 ====================
  ACHIEVEMENTS: [
    { id: 'ach_first_task', title: '初出茅庐', desc: '完成第一个任务', icon: '🌟', condition: { type: 'tasks_completed', target: 1 }, reward: 20 },
    { id: 'ach_10_tasks', title: '小有成就', desc: '完成10个任务', icon: '🏅', condition: { type: 'tasks_completed', target: 10 }, reward: 50 },
    { id: 'ach_50_tasks', title: '勤奋学者', desc: '完成50个任务', icon: '🏆', condition: { type: 'tasks_completed', target: 50 }, reward: 100 },
    { id: 'ach_streak_3', title: '三连星', desc: '连续学习3天', icon: '🔥', condition: { type: 'streak', target: 3 }, reward: 30 },
    { id: 'ach_streak_7', title: '周学习达人', desc: '连续学习7天', icon: '💪', condition: { type: 'streak', target: 7 }, reward: 70 },
    { id: 'ach_streak_30', title: '月度之星', desc: '连续学习30天', icon: '👑', condition: { type: 'streak', target: 30 }, reward: 200 },
    { id: 'ach_first_pet', title: '初次领养', desc: '领养第一只宠物', icon: '🐾', condition: { type: 'pets_owned', target: 1 }, reward: 30 },
    { id: 'ach_pet_adult', title: '养成大师', desc: '宠物成长到成年', icon: '🎓', condition: { type: 'pet_stage', target: 'adult' }, reward: 100 },
    { id: 'ach_1000_coins', title: '小富翁', desc: '累计获得1000星币', icon: '💰', condition: { type: 'total_coins', target: 1000 }, reward: 50 },
    { id: 'ach_math_master', title: '速算达人', desc: '速算答对100题', icon: '🔢', condition: { type: 'math_correct', target: 100 }, reward: 80 },
    { id: 'ach_pinyin_master', title: '拼音小能手', desc: '拼音练习完成50次', icon: '🗣️', condition: { type: 'pinyin_completed', target: 50 }, reward: 80 }
  ],

  // ==================== 连续打卡奖励 ====================
  STREAK_BONUSES: { 3: 20, 7: 50, 14: 100, 30: 200 },

  // ==================== 拼音数据 ====================
  SHENGMU: ['b','p','m','f','d','t','n','l','g','k','h','j','q','x','zh','ch','sh','r','z','c','s','y','w'],
  YUNMU: ['a','o','e','i','u','ü','ai','ei','ui','ao','ou','iu','ie','üe','er','an','en','in','un','ün','ang','eng','ing','ong'],

  // 声母示例数据
  SHENGMU_EXAMPLES: {
    'b': { chars: '玻', words: '玻璃、白菜、八个' },
    'p': { chars: '坡', words: '坡度、苹果、跑步' },
    'm': { chars: '摸', words: '摸鱼、妈妈、美丽' },
    'f': { chars: '佛', words: '佛像、飞机、风车' },
    'd': { chars: '得', words: '得到、大象、灯笼' },
    't': { chars: '特', words: '特别、太阳、跳舞' },
    'n': { chars: '讷', words: '努力、牛奶、女孩' },
    'l': { chars: '勒', words: '快乐、老虎、萝卜' },
    'g': { chars: '哥', words: '哥哥、高兴、瓜果' },
    'k': { chars: '科', words: '科学、快乐、口袋' },
    'h': { chars: '喝', words: '喝水、花朵、红色' },
    'j': { chars: '鸡', words: '鸡蛋、姐姐、金鱼' },
    'q': { chars: '七', words: '七个、气球、青蛙' },
    'x': { chars: '西', words: '西瓜、小鸟、星星' },
    'zh': { chars: '知', words: '知道、竹子、蜘蛛' },
    'ch': { chars: '吃', words: '吃饭、车子、虫子' },
    'sh': { chars: '狮', words: '狮子、树木、手指' },
    'r': { chars: '日', words: '日出、热情、人们' },
    'z': { chars: '资', words: '资料、紫色、做梦' },
    'c': { chars: '刺', words: '刺猬、彩虹、草地' },
    's': { chars: '丝', words: '丝绸、三个、松树' },
    'y': { chars: '衣', words: '衣服、月亮、鱼儿' },
    'w': { chars: '乌', words: '乌鸦、蜗牛、五个' }
  },

  // 常用汉字及拼音
  PINYIN_CHARS: [
    { char: '妈', pinyin: 'mā', tone: 1 },
    { char: '爸', pinyin: 'bà', tone: 4 },
    { char: '大', pinyin: 'dà', tone: 4 },
    { char: '小', pinyin: 'xiǎo', tone: 3 },
    { char: '花', pinyin: 'huā', tone: 1 },
    { char: '鸟', pinyin: 'niǎo', tone: 3 },
    { char: '天', pinyin: 'tiān', tone: 1 },
    { char: '地', pinyin: 'dì', tone: 4 },
    { char: '水', pinyin: 'shuǐ', tone: 3 },
    { char: '火', pinyin: 'huǒ', tone: 3 },
    { char: '山', pinyin: 'shān', tone: 1 },
    { char: '月', pinyin: 'yuè', tone: 4 },
    { char: '日', pinyin: 'rì', tone: 4 },
    { char: '风', pinyin: 'fēng', tone: 1 },
    { char: '云', pinyin: 'yún', tone: 2 },
    { char: '雨', pinyin: 'yǔ', tone: 3 },
    { char: '星', pinyin: 'xīng', tone: 1 },
    { char: '草', pinyin: 'cǎo', tone: 3 },
    { char: '树', pinyin: 'shù', tone: 4 },
    { char: '石', pinyin: 'shí', tone: 2 },
    { char: '鱼', pinyin: 'yú', tone: 2 },
    { char: '马', pinyin: 'mǎ', tone: 3 },
    { char: '牛', pinyin: 'niú', tone: 2 },
    { char: '羊', pinyin: 'yáng', tone: 2 },
    { char: '猫', pinyin: 'māo', tone: 1 },
    { char: '狗', pinyin: 'gǒu', tone: 3 },
    { char: '兔', pinyin: 'tù', tone: 4 },
    { char: '龙', pinyin: 'lóng', tone: 2 },
    { char: '人', pinyin: 'rén', tone: 2 },
    { char: '手', pinyin: 'shǒu', tone: 3 },
    { char: '口', pinyin: 'kǒu', tone: 3 },
    { char: '耳', pinyin: 'ěr', tone: 3 },
    { char: '目', pinyin: 'mù', tone: 4 },
    { char: '田', pinyin: 'tián', tone: 2 },
    { char: '虫', pinyin: 'chóng', tone: 2 },
    { char: '竹', pinyin: 'zhú', tone: 2 },
    { char: '禾', pinyin: 'hé', tone: 2 },
    { char: '米', pinyin: 'mǐ', tone: 3 },
    { char: '土', pinyin: 'tǔ', tone: 3 },
    { char: '金', pinyin: 'jīn', tone: 1 }
  ]
};
