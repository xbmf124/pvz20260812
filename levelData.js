// ==========================================
// 5个世界 × 10关 = 50关完整配置
// ==========================================
const WORLDS = {
    1: { name: '前院草地', icon: '🌿', bg: 'day', unlocked: true,  hasWater: false, isRoof: false },
    2: { name: '夜间墓地', icon: '🌙', bg: 'night', unlocked: false, hasWater: false, isRoof: false },
    3: { name: '泳池后院', icon: '🏊', bg: 'pool', unlocked: false, hasWater: true,  isRoof: false },
    4: { name: '迷雾森林', icon: '🌫️', bg: 'fog', unlocked: false,  hasWater: true,  isRoof: false },
    5: { name: '屋顶决战', icon: '🏠', bg: 'roof', unlocked: false, hasWater: false, isRoof: true }
};

function generateLevels(worldNum, baseConfig) {
    const levels = {};
    for (let i = 1; i <= 10; i++) {
        const mult = 1 + (i - 1) * 0.12;
        const bg = WORLDS[worldNum].bg;
        levels[i] = {
            name: `${WORLDS[worldNum].name} ${i}`,
            zombiesRequired: Math.floor(baseConfig.zombiesRequired * mult),
            waves: Math.min(2 + Math.floor(i / 3), 5),
            sunAmount: Math.max(50, baseConfig.sunAmount - (i - 1) * 12),
            zombieTypes: i >= 5 ? [...baseConfig.zombieTypes, 'cone'] : [...baseConfig.zombieTypes],
            zombieHealth: Math.floor(baseConfig.zombieHealth * mult),
            spawnInterval: Math.max(3000, baseConfig.spawnInterval - (i - 1) * 300),
            background: bg,
            skySun: (bg !== 'night' && bg !== 'fog'),
            lawnMowers: i <= 3 ? 5 : (i <= 6 ? 4 : 3),
            world: worldNum,
            level: i,
            hasWater: WORLDS[worldNum].hasWater,
            isRoof: WORLDS[worldNum].isRoof,
            isFog: (bg === 'fog')
        };

        // 扩展僵尸类型
        if (i >= 7 && !levels[i].zombieTypes.includes('bucket')) levels[i].zombieTypes.push('bucket');
        if (i >= 9 && !levels[i].zombieTypes.includes('flag')) levels[i].zombieTypes.push('flag');
        if (i >= 6 && !levels[i].zombieTypes.includes('newspaper')) levels[i].zombieTypes.push('newspaper');
        if (i >= 8 && !levels[i].zombieTypes.includes('football')) levels[i].zombieTypes.push('football');
        if ((worldNum === 3 || worldNum === 4) && i >= 5 && !levels[i].zombieTypes.includes('balloon')) levels[i].zombieTypes.push('balloon');
        if ((worldNum === 3 || worldNum === 4) && i >= 3 && !levels[i].zombieTypes.includes('snorkel')) levels[i].zombieTypes.push('snorkel');
        if (worldNum === 3 && i >= 3 && !levels[i].zombieTypes.includes('dolphin')) levels[i].zombieTypes.push('dolphin');
        if ((worldNum === 4 || worldNum === 5) && i >= 5 && !levels[i].zombieTypes.includes('gargantuar')) levels[i].zombieTypes.push('gargantuar');
        if (worldNum === 2 && i >= 5 && !levels[i].zombieTypes.includes('dancer')) levels[i].zombieTypes.push('dancer');
        if ((worldNum === 4 || worldNum === 5) && i >= 5 && !levels[i].zombieTypes.includes('pogo')) levels[i].zombieTypes.push('pogo');
        if (worldNum === 5 && i >= 4 && !levels[i].zombieTypes.includes('bungee')) levels[i].zombieTypes.push('bungee');
        if (worldNum === 5 && i >= 6 && !levels[i].zombieTypes.includes('catapult')) levels[i].zombieTypes.push('catapult');
        if (worldNum === 4 && i >= 5 && !levels[i].zombieTypes.includes('miner')) levels[i].zombieTypes.push('miner');
        if (worldNum >= 2 && i >= 4 && !levels[i].zombieTypes.includes('polevault')) levels[i].zombieTypes.push('polevault');
        if ((worldNum === 4 || worldNum === 5) && i >= 4 && !levels[i].zombieTypes.includes('ladder')) levels[i].zombieTypes.push('ladder');
        if (worldNum >= 3 && i >= 6 && !levels[i].zombieTypes.includes('screendoor')) levels[i].zombieTypes.push('screendoor');
    }
    return levels;
}

const LEVEL_DATA = {
    1: generateLevels(1, { zombiesRequired: 8,  sunAmount: 200, zombieTypes: ['normal'], zombieHealth: 200, spawnInterval: 7000 }),
    2: generateLevels(2, { zombiesRequired: 10, sunAmount: 150, zombieTypes: ['normal'], zombieHealth: 250, spawnInterval: 6500 }),
    3: generateLevels(3, { zombiesRequired: 12, sunAmount: 125, zombieTypes: ['normal'], zombieHealth: 300, spawnInterval: 6000 }),
    4: generateLevels(4, { zombiesRequired: 15, sunAmount: 100, zombieTypes: ['normal'], zombieHealth: 350, spawnInterval: 5500 }),
    5: generateLevels(5, { zombiesRequired: 18, sunAmount: 100, zombieTypes: ['normal', 'cone'], zombieHealth: 400, spawnInterval: 5000 })
};

function getLevelConfig(world, level) {
    return LEVEL_DATA[world]?.[level] || LEVEL_DATA[1][1];
}

// ==========================================
// 植物解锁条件
// ==========================================
const PLANT_UNLOCK = {
    peaShooter:    { world: 1, level: 1 },
    sunflower:     { world: 1, level: 1 },
    wallNut:       { world: 1, level: 1 },
    puffShroom:    { world: 1, level: 1 },
    potatoMine:    { world: 1, level: 2 },
    snowPea:       { world: 1, level: 3 },
    cherryBomb:    { world: 1, level: 5 },
    repeater:      { world: 1, level: 7 },
    chomper:       { world: 1, level: 8 },
    scaredyShroom: { world: 2, level: 1 },
    sunShroom:     { world: 2, level: 2 },
    hypnoShroom:   { world: 2, level: 4 },
    iceShroom:     { world: 2, level: 5 },
    fumeShroom:    { world: 2, level: 1 },
    graveBuster:   { world: 2, level: 3 },
    doomShroom:    { world: 2, level: 8 },
    lilyPad:       { world: 3, level: 1 },
    squash:        { world: 3, level: 2 },
    threepeater:   { world: 3, level: 3 },
    tangleKelp:    { world: 3, level: 1 },
    jalapeno:      { world: 4, level: 1 },
    spikeweed:     { world: 3, level: 5 },
    torchwood:     { world: 3, level: 7 },
    tallNut:       { world: 3, level: 4 },
    seaShroom:     { world: 3, level: 1 },
    plantern:      { world: 4, level: 1 },
    cactus:        { world: 3, level: 1 },
    blover:        { world: 3, level: 1 },
    splitPea:      { world: 3, level: 6 },
    starfruit:     { world: 3, level: 8 },
    pumpkin:       { world: 4, level: 3 },
    magnetShroom:  { world: 4, level: 5 },
    cabbagePult:   { world: 4, level: 1 },
    flowerPot:     { world: 5, level: 1 },
    kernelPult:    { world: 4, level: 2 },
    coffeeBean:    { world: 4, level: 1 },
    garlic:        { world: 4, level: 4 },
    umbrellaLeaf:  { world: 5, level: 3 },
    marigold:      { world: 5, level: 1 },
    melonPult:     { world: 5, level: 2 },
    gatlingPea:    { world: 5, level: 5 },
    twinSunflower: { world: 5, level: 1 },
    gloomShroom:   { world: 5, level: 6 },
    cattail:       { world: 5, level: 4 },
    winterMelon:   { world: 5, level: 7 },
    goldMagnet:    { world: 5, level: 8 },
    spikerock:     { world: 5, level: 1 },
    cobCannon:     { world: 5, level: 10 },
    imitater:      { world: 2, level: 1 }
};

function isPlantUnlocked(plantKey) {
    const unlock = PLANT_UNLOCK[plantKey];
    if (!unlock) return false;
    if (unlock.world === 1 && unlock.level === 1) return true;
    return localStorage.getItem(`pvz_${unlock.world}_${unlock.level}`) === 'completed';
}

function getUnlockedPlants() {
    const unlocked = [];
    for (let key in PLANT_INFO) {
        if (isPlantUnlocked(key)) unlocked.push(key);
    }
    return unlocked;
}

// ==========================================
// 僵尸展示数据
// ==========================================
const ZOMBIE_INFO = {
    normal:    { name: '普通僵尸',   icon: '🧟',   health: 200,  speed: '慢',    desc: '最基础的僵尸' },
    cone:      { name: '路障僵尸',   icon: '🧟‍♂️', health: 400,  speed: '慢',    desc: '戴着路障，稍微耐打' },
    bucket:    { name: '铁桶僵尸',   icon: '🪖',   health: 700,  speed: '慢',    desc: '铁桶非常坚固' },
    flag:      { name: '旗帜僵尸',   icon: '🚩',   health: 350,  speed: '快',    desc: '带加速光环' },
    newspaper: { name: '读报僵尸',   icon: '📰',   health: 300,  speed: '慢→快', desc: '报纸破后暴走' },
    football:  { name: '橄榄球僵尸', icon: '🏈',   health: 900,  speed: '快',    desc: '高血量高速' },
    balloon:   { name: '气球僵尸',   icon: '🎈',   health: 150,  speed: '中',    desc: '飞过植物，需仙人掌/三叶草' },
    snorkel:   { name: '潜水僵尸',   icon: '🤿',   health: 250,  speed: '慢',    desc: '水中潜行' },
    dancer:    { name: '舞王僵尸',   icon: '🕺',   health: 400,  speed: '中',    desc: '召唤伴舞僵尸' },
    gargantuar:{ name: '巨人僵尸',   icon: '👹',   health: 2000, speed: '慢',    desc: '超高血量，投掷小鬼' },
    dolphin:   { name: '海豚僵尸',   icon: '🐬',   health: 350,  speed: '快',    desc: '跳过第一株植物' },
    pogo:      { name: '蹦蹦僵尸',   icon: '🦘',   health: 350,  speed: '快',    desc: '跳过普通植物' },
    bungee:    { name: '飞贼僵尸',   icon: '🪂',   health: 200,  speed: '快',    desc: '从天上偷走植物' },
    catapult:  { name: '投篮车僵尸', icon: '🏀',   health: 600,  speed: '慢',    desc: '投掷篮球攻击后排' },
    miner:     { name: '矿工僵尸',   icon: '⛏️',   health: 400,  speed: '慢',    desc: '从地下绕到后方' },
    polevault: { name: '撑杆跳僵尸', icon: '🤸',   health: 350,  speed: '快',    desc: '撑杆跳过第一株植物' },
    ladder:    { name: '梯子僵尸',   icon: '🪜',   health: 500,  speed: '慢',    desc: '放梯子跨过植物' },
    screendoor:{ name: '钢铁门僵尸', icon: '🚪',   health: 650,  speed: '慢',    desc: '钢铁门提供额外防护' }
};

// ==========================================
// 植物展示数据
// ==========================================
const PLANT_INFO = {
    peaShooter:    { name: '豌豆射手',     icon: '🌱', cost: 100, cooldown: 300,  desc: '发射豌豆攻击前方',         className: 'PeaShooter' },
    sunflower:     { name: '向日葵',       icon: '🌻', cost: 50,  cooldown: 300,  desc: '生产阳光',                   className: 'Sunflower' },
    cherryBomb:    { name: '樱桃炸弹',     icon: '🍒', cost: 150, cooldown: 1200, desc: '范围爆炸',                   className: 'CherryBomb' },
    wallNut:       { name: '坚果墙',       icon: '🥜', cost: 50,  cooldown: 600,  desc: '阻挡僵尸',                   className: 'WallNut' },
    potatoMine:    { name: '土豆地雷',     icon: '💣', cost: 25,  cooldown: 900,  desc: '准备后爆炸',                 className: 'PotatoMine' },
    snowPea:       { name: '寒冰射手',     icon: '❄️', cost: 175, cooldown: 450,  desc: '减速僵尸',                   className: 'SnowPea' },
    chomper:       { name: '大嘴花',       icon: '🪴', cost: 150, cooldown: 1200, desc: '吞食僵尸需消化',             className: 'Chomper' },
    repeater:      { name: '双发射手',     icon: '🔫', cost: 200, cooldown: 350,  desc: '双发豌豆',                   className: 'Repeater' },
    puffShroom:    { name: '小喷菇',       icon: '🟤', cost: 0,   cooldown: 200,  desc: '免费，白天睡觉',             className: 'PuffShroom' },
    sunShroom:     { name: '阳光菇',       icon: '🌟', cost: 25,  cooldown: 300,  desc: '夜间产阳光，成长增产',       className: 'SunShroom' },
    fumeShroom:    { name: '大喷菇',       icon: '🍄', cost: 75,  cooldown: 350,  desc: '穿透攻击',                   className: 'FumeShroom' },
    graveBuster:   { name: '墓碑吞噬者',   icon: '🪦', cost: 75,  cooldown: 600,  desc: '清除墓碑',                   className: 'GraveBuster' },
    hypnoShroom:   { name: '魅惑菇',       icon: '🌈', cost: 75,  cooldown: 1500, desc: '让僵尸为你作战',             className: 'HypnoShroom' },
    scaredyShroom: { name: '胆小菇',       icon: '😰', cost: 25,  cooldown: 250,  desc: '远程射击，敌人靠近躲起来',   className: 'ScaredyShroom' },
    iceShroom:     { name: '寒冰菇',       icon: '❄️', cost: 75,  cooldown: 1800, desc: '冰冻全屏僵尸',               className: 'IceShroom' },
    doomShroom:    { name: '毁灭菇',       icon: '💥', cost: 125, cooldown: 2400, desc: '超大范围爆炸，留弹坑',       className: 'DoomShroom' },
    lilyPad:       { name: '睡莲',         icon: '🪷', cost: 25,  cooldown: 200,  desc: '可在水上种植非水生植物',     className: 'LilyPad' },
    squash:        { name: '窝瓜',         icon: '🟢', cost: 50,  cooldown: 900,  desc: '压扁附近僵尸',               className: 'Squash' },
    threepeater:   { name: '三线射手',     icon: '🔱', cost: 325, cooldown: 400,  desc: '射击三行',                   className: 'Threepeater' },
    tangleKelp:    { name: '缠绕海草',     icon: '🌿', cost: 25,  cooldown: 900,  desc: '拖水中僵尸下水',             className: 'TangleKelp' },
    jalapeno:      { name: '火爆辣椒',     icon: '🌶️', cost: 125, cooldown: 1200, desc: '秒杀整行僵尸',               className: 'Jalapeno' },
    spikeweed:     { name: '地刺',         icon: '🌵', cost: 100, cooldown: 400,  desc: '伤害经过的僵尸',             className: 'Spikeweed' },
    torchwood:     { name: '火炬树桩',     icon: '🔥', cost: 175, cooldown: 600,  desc: '豌豆变火球，伤害翻倍',       className: 'Torchwood' },
    tallNut:       { name: '高坚果',       icon: '🧱', cost: 125, cooldown: 900,  desc: '高血量，阻挡跳跃僵尸',       className: 'TallNut' },
    seaShroom:     { name: '海蘑菇',       icon: '🌊', cost: 0,   cooldown: 200,  desc: '水中免费射手',               className: 'SeaShroom' },
    plantern:      { name: '路灯花',       icon: '🏮', cost: 25,  cooldown: 300,  desc: '驱散迷雾',                   className: 'Plantern' },
    cactus:        { name: '仙人掌',       icon: '🌵', cost: 125, cooldown: 400,  desc: '刺穿气球僵尸',               className: 'Cactus' },
    blover:        { name: '三叶草',       icon: '🍀', cost: 100, cooldown: 600,  desc: '吹走气球僵尸',               className: 'Blover' },
    splitPea:      { name: '裂荚射手',     icon: '🫛', cost: 125, cooldown: 350,  desc: '前后射击',                   className: 'SplitPea' },
    starfruit:     { name: '杨桃',         icon: '⭐', cost: 125, cooldown: 400,  desc: '五方向射击',                 className: 'Starfruit' },
    pumpkin:       { name: '南瓜头',       icon: '🎃', cost: 125, cooldown: 600,  desc: '保护套，套在植物上',         className: 'Pumpkin' },
    magnetShroom:  { name: '磁力菇',       icon: '🧲', cost: 100, cooldown: 600,  desc: '吸走铁质物品',               className: 'MagnetShroom' },
    cabbagePult:   { name: '卷心菜投手',   icon: '🥬', cost: 100, cooldown: 350,  desc: '投掷卷心菜',                 className: 'CabbagePult' },
    flowerPot:     { name: '花盆',         icon: '🪴', cost: 25,  cooldown: 200,  desc: '屋顶种植必备',               className: 'FlowerPot' },
    kernelPult:    { name: '玉米投手',     icon: '🌽', cost: 100, cooldown: 350,  desc: '玉米粒+黄油定身',            className: 'KernelPult' },
    coffeeBean:    { name: '咖啡豆',       icon: '☕', cost: 75,  cooldown: 600,  desc: '唤醒蘑菇，白天不睡觉',       className: 'CoffeeBean' },
    garlic:        { name: '大蒜',         icon: '🧄', cost: 50,  cooldown: 400,  desc: '让僵尸换行',                 className: 'Garlic' },
    umbrellaLeaf:  { name: '萝卜伞',       icon: '☂️', cost: 100, cooldown: 600,  desc: '弹开投掷物',                 className: 'UmbrellaLeaf' },
    marigold:      { name: '金盏花',       icon: '🏵️', cost: 50,  cooldown: 300,  desc: '产出银币金币',               className: 'Marigold' },
    melonPult:     { name: '西瓜投手',     icon: '🍉', cost: 300, cooldown: 450,  desc: '投掷西瓜，范围伤害',         className: 'MelonPult' },
    gatlingPea:    { name: '机枪射手',     icon: '🔫', cost: 450, cooldown: 500,  desc: '四管连射！',                 className: 'GatlingPea' },
    twinSunflower: { name: '双子向日葵',   icon: '🌻', cost: 150, cooldown: 400,  desc: '双倍阳光产出',               className: 'TwinSunflower' },
    gloomShroom:   { name: '忧郁菇',       icon: '😈', cost: 200, cooldown: 500,  desc: '范围烟雾伤害',               className: 'GloomShroom' },
    cattail:       { name: '猫尾草',       icon: '🐱', cost: 225, cooldown: 400,  desc: '追踪飞镖攻击全屏',           className: 'Cattail' },
    winterMelon:   { name: '冰西瓜',       icon: '🍈', cost: 400, cooldown: 500,  desc: '范围冰冻伤害',               className: 'WinterMelon' },
    goldMagnet:    { name: '吸金菇',       icon: '💛', cost: 50,  cooldown: 300,  desc: '自动收集金币',               className: 'GoldMagnet' },
    spikerock:     { name: '地刺王',       icon: '🪨', cost: 200, cooldown: 600,  desc: '更高伤害，可扎轮胎',         className: 'Spikerock' },
    cobCannon:     { name: '玉米加农炮',   icon: '🚀', cost: 500, cooldown: 1800, desc: '发射玉米导弹',               className: 'CobCannon' },
    imitater:      { name: '模仿者',       icon: '🎭', cost: 0,   cooldown: 300,  desc: '复制上一株植物',            className: 'Imitater' }
};