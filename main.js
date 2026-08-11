// ==========================================
// 植物大战僵尸 - 完整版 main.js
// ==========================================

// ==========================================
// 植物冷却配置
// ==========================================
const PLANT_COOLDOWNS = {
    peaShooter: 300,
    sunflower: 300,
    cherryBomb: 1200,
    wallNut: 600,
    potatoMine: 900,
    snowPea: 450,
    chomper: 1200,
    repeater: 350,
    puffShroom: 200,
    sunShroom: 300,
    fumeShroom: 350,
    graveBuster: 600,
    hypnoShroom: 1500,
    scaredyShroom: 250,
    iceShroom: 1800,
    doomShroom: 2400,
    lilyPad: 200,
    squash: 900,
    threepeater: 400,
    tangleKelp: 900,
    jalapeno: 1200,
    spikeweed: 400,
    torchwood: 600,
    tallNut: 900,
    seaShroom: 200,
    plantern: 300,
    cactus: 400,
    blover: 600,
    splitPea: 350,
    starfruit: 400,
    pumpkin: 600,
    magnetShroom: 600,
    cabbagePult: 350,
    flowerPot: 200,
    kernelPult: 350,
    coffeeBean: 600,
    garlic: 400,
    umbrellaLeaf: 600,
    marigold: 300,
    melonPult: 450,
    gatlingPea: 500,
    twinSunflower: 400,
    gloomShroom: 500,
    cattail: 400,
    winterMelon: 500,
    goldMagnet: 300,
    spikerock: 600,
    cobCannon: 1800,
    imitater: 300
};

// ==========================================
// 音效管理器
// ==========================================
class SoundManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.muted = false;
        this.initialized = false;
        this.bgmIndex = 0;
        this._bgmTimeout = null;
        this._bgmLock = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.35;
            this.masterGain.connect(this.ctx.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('音效初始化失败');
        }
    }

    playTone(freq, dur, type, vol) {
        type = type || 'sine';
        vol = vol || 0.12;
        if (!this.initialized || this.muted) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + dur);
    }

    playNoise(dur, vol) {
        vol = vol || 0.08;
        if (!this.initialized || this.muted) return;
        const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        src.connect(gain);
        gain.connect(this.masterGain);
        src.start();
    }

    play(name) {
        if (this.muted || !this.initialized) return;
        switch (name) {
            case 'plant':
                this.playTone(400, 0.1, 'sine', 0.15);
                setTimeout(() => this.playTone(600, 0.1, 'sine', 0.15), 50);
                break;
            case 'shoot':
                this.playTone(200, 0.06, 'square', 0.06);
                this.playNoise(0.03, 0.04);
                break;
            case 'hit':
                this.playTone(150, 0.08, 'triangle', 0.08);
                break;
            case 'zombie_death':
                this.playTone(100, 0.15, 'sawtooth', 0.1);
                this.playNoise(0.08, 0.08);
                break;
            case 'zombie_eat':
                this.playTone(80, 0.12, 'sawtooth', 0.06);
                this.playNoise(0.06, 0.04);
                break;
            case 'collect_sun':
                this.playTone(500, 0.06, 'sine', 0.12);
                setTimeout(() => this.playTone(700, 0.06, 'sine', 0.12), 40);
                break;
            case 'produce_sun':
                this.playTone(600, 0.12, 'sine', 0.1);
                break;
            case 'explosion':
                this.playNoise(0.4, 0.3);
                this.playTone(50, 0.4, 'sawtooth', 0.2);
                break;
            case 'victory':
                [523, 659, 784, 1047].forEach((f, i) =>
                    setTimeout(() => this.playTone(f, 0.25, 'sine', 0.15), i * 180)
                );
                break;
            case 'defeat':
                [400, 350, 300, 200].forEach((f, i) =>
                    setTimeout(() => this.playTone(f, 0.25, 'sawtooth', 0.1), i * 200)
                );
                break;
            case 'wave_start':
                this.playTone(300, 0.15, 'square', 0.1);
                setTimeout(() => this.playTone(400, 0.15, 'square', 0.1), 150);
                break;
            case 'button_click':
                this.playTone(800, 0.04, 'sine', 0.08);
                break;
            case 'shovel':
                this.playTone(300, 0.1, 'triangle', 0.1);
                break;
            case 'squash':
                this.playTone(100, 0.3, 'sawtooth', 0.2);
                break;
            case 'blover':
                this.playNoise(0.5, 0.15);
                break;
            case 'cannon':
                this.playTone(50, 0.6, 'sawtooth', 0.4);
                this.playNoise(0.6, 0.4);
                break;
        }
    }

    playBGM() {
        if (this.muted || !this.initialized || this._bgmLock) return;
        this._bgmLock = true;
        const melodies = [
            [
                [262, 0.3], [330, 0.3], [392, 0.3], [330, 0.3],
                [294, 0.3], [349, 0.3], [392, 0.3], [349, 0.4]
            ],
            [
                [392, 0.2], [440, 0.2], [494, 0.3], [440, 0.2],
                [392, 0.3], [349, 0.3], [330, 0.4]
            ],
            [
                [330, 0.3], [392, 0.3], [440, 0.3], [494, 0.3],
                [440, 0.3], [392, 0.3], [330, 0.5]
            ]
        ];
        const melody = melodies[this.bgmIndex % melodies.length];
        let time = 0;
        melody.forEach(([freq, dur]) => {
            setTimeout(() => this.playTone(freq, dur, 'sine', 0.04), time * 1000);
            time += dur + 0.05;
        });
        this._bgmTimeout = setTimeout(() => {
            this._bgmLock = false;
            this.playBGM();
        }, time * 1000 + 500);
    }

    stopBGM() {
        this._bgmLock = false;
        if (this._bgmTimeout) {
            clearTimeout(this._bgmTimeout);
            this._bgmTimeout = null;
        }
    }

    switchBGM() {
        this.bgmIndex++;
        this.stopBGM();
        this.playBGM();
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) this.stopBGM();
        else this.playBGM();
        return this.muted;
    }
}

// 全局音效实例
const sound = new SoundManager();

// ==========================================
// 金币管理器
// ==========================================
class CoinManager {
    constructor() {
        this.coins = parseInt(localStorage.getItem('pvz_coins') || '50');
        this.reviveCost = 50;
        this.mowerRestoreCost = 30;
    }

    getCoins() {
        return this.coins;
    }

    addCoins(n) {
        this.coins += n;
        this.save();
    }

    spendCoins(n) {
        if (this.coins >= n) {
            this.coins -= n;
            this.save();
            return true;
        }
        return false;
    }

    save() {
        localStorage.setItem('pvz_coins', this.coins.toString());
    }

    tryDropCoin(game, x, y) {
        if (Math.random() < 0.1) {
            this.addCoins(10);
            game.effects.push(new CoinDropEffect(x, y));
            return true;
        }
        return false;
    }
}

// ==========================================
// 冷却管理器
// ==========================================
class CooldownManager {
    constructor() {
        this.cooldowns = {};
        for (let t in PLANT_COOLDOWNS) this.cooldowns[t] = 0;
    }

    isReady(t) {
        return this.cooldowns[t] <= 0;
    }

    getPercent(t) {
        return 1 - (Math.max(0, this.cooldowns[t]) / (PLANT_COOLDOWNS[t] || 300));
    }

    triggerCooldown(t) {
        this.cooldowns[t] = PLANT_COOLDOWNS[t] || 300;
    }

    update() {
        for (let t in this.cooldowns) if (this.cooldowns[t] > 0) this.cooldowns[t]--;
    }
}

// ==========================================
// 特效类
// ==========================================
// 种植特效
class PlantEffect {
    constructor(x, y) {
        this.particles = [];
        this.finished = false;
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            this.particles.push({
                x: x, y: y,
                vx: Math.cos(a) * 2,
                vy: Math.sin(a) * 2 - 1.5,
                alpha: 1
            });
        }
    }

    update() {
        for (let p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.alpha -= 0.03;
        }
        if (this.particles[0].alpha <= 0) this.finished = true;
    }

    draw(ctx) {
        for (let p of this.particles) {
            if (p.alpha <= 0) continue;
            ctx.fillStyle = `rgba(76,175,80,${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// 命中特效
class HitEffect {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 8;
        this.alpha = 1;
        this.finished = false;
    }

    update() {
        this.radius += 2;
        this.alpha -= 0.12;
        if (this.alpha <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.strokeStyle = `rgba(255,255,255,${this.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// 死亡特效
class DeathEffect {
    constructor(x, y) {
        this.particles = [];
        this.finished = false;
        for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            const s = 1.5 + Math.random() * 3;
            this.particles.push({
                x: x, y: y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s - 2,
                alpha: 1
            });
        }
    }

    update() {
        for (let p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.12;
            p.alpha -= 0.025;
        }
        if (this.particles[0].alpha <= 0) this.finished = true;
    }

    draw(ctx) {
        for (let p of this.particles) {
            if (p.alpha <= 0) continue;
            ctx.fillStyle = `rgba(128,128,128,${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// 波次特效
class WaveEffect {
    constructor(x, y, text) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.alpha = 1;
        this.scale = 0.5;
        this.finished = false;
        this.lifetime = 100;
    }

    update() {
        this.lifetime--;
        this.scale += 0.02;
        if (this.lifetime < 30) this.alpha -= 0.03;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.font = `bold ${Math.floor(30 * this.scale)}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

// 阳光生产特效
class SunProductionEffect {
    constructor(x, y) {
        this.alpha = 1;
        this.finished = false;
        this.particles = [];
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x, y: y,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -1.5 - Math.random() * 2,
                alpha: 1
            });
        }
    }

    update() {
        for (let p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.03;
        }
        this.alpha -= 0.02;
        if (this.alpha <= 0) this.finished = true;
    }

    draw(ctx) {
        for (let p of this.particles) {
            if (p.alpha <= 0) continue;
            ctx.fillStyle = `rgba(255,215,0,${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// 爆炸特效
class ExplosionEffect {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 10;
        this.maxRadius = 100;
        this.alpha = 1;
        this.finished = false;
    }

    update() {
        this.radius += 4;
        this.alpha -= 0.03;
        if (this.radius >= this.maxRadius || this.alpha <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(255,100,0,${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,0,${this.alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 毁灭菇爆炸特效
class DoomExplosionEffect {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 10;
        this.maxRadius = 250;
        this.alpha = 1;
        this.finished = false;
    }

    update() {
        this.radius += 6;
        this.alpha -= 0.02;
        if (this.radius >= this.maxRadius || this.alpha <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(255,50,0,${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,200,0,${this.alpha * 0.4})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 金币掉落特效
class CoinDropEffect {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.alpha = 1;
        this.finished = false;
        this.lifetime = 50;
    }

    update() {
        this.y -= 1;
        this.lifetime--;
        if (this.lifetime < 25) this.alpha -= 0.04;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 9px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('+10💰', this.x, this.y - 10);
        ctx.restore();
    }
}

// 冰霜特效
class IceEffect {
    constructor(game) {
        this.alpha = 0.5;
        this.finished = false;
        this.lifetime = 40;
        this.game = game;
    }

    update() {
        this.lifetime--;
        this.alpha -= 0.012;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(135,206,235,${this.alpha})`;
        ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);
    }
}

// 黄油特效
class ButterEffect {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.alpha = 1;
        this.finished = false;
        this.lifetime = 30;
    }

    update() {
        this.lifetime--;
        this.alpha -= 0.03;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(255,255,100,${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 火焰粒子
class FireParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vy = -3 - Math.random() * 5;
        this.vx = (Math.random() - 0.5) * 2;
        this.alpha = 1;
        this.finished = false;
        this.lifetime = 25;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1;
        this.lifetime--;
        this.alpha -= 0.04;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(255, ${Math.floor(100 + Math.random() * 155)}, 0, ${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 风粒子
class WindParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 8 + Math.random() * 10;
        this.vy = (Math.random() - 0.5) * 4;
        this.alpha = 0.6;
        this.finished = false;
        this.lifetime = 30;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.lifetime--;
        this.alpha -= 0.02;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.strokeStyle = `rgba(200, 230, 255, ${this.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - 10, this.y + this.vy * 2);
        ctx.stroke();
    }
}

// 磁力效果
class MagnetEffect {
    constructor(zx, zy, mx, my) {
        this.zx = zx;
        this.zy = zy;
        this.mx = mx;
        this.my = my;
        this.progress = 0;
        this.finished = false;
    }

    update() {
        this.progress += 0.06;
        if (this.progress >= 1) this.finished = true;
    }

    draw(ctx) {
        const cx = this.zx + (this.mx - this.zx) * this.progress;
        const cy = this.zy + (this.my - this.zy) * this.progress;
        ctx.fillStyle = '#888';
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 金币生成特效
class CoinSpawnEffect {
    constructor(x, y, amount) {
        this.x = x;
        this.y = y;
        this.amount = amount;
        this.alpha = 1;
        this.finished = false;
        this.lifetime = 40;
    }

    update() {
        this.y -= 1.5;
        this.lifetime--;
        this.alpha -= 0.025;
        if (this.lifetime <= 0) this.finished = true;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.amount >= 50 ? '#FFD700' : '#C0C0C0';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 8px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('+' + this.amount + '💰', this.x, this.y - 8);
        ctx.restore();
    }
}

// ==========================================
// 小推车
// ==========================================
class LawnMower {
    constructor(row, x, y) {
        this.row = row;
        this.x = x;
        this.y = y;
        this.startX = x;
        this.speed = 7;
        this.active = false;
        this.used = false;
    }

    checkTrigger(zombies) {
        if (this.used || this.active) return;
        for (let z of zombies) {
            if (z.row === this.row && z.x <= this.x + 25) {
                this.activate();
                break;
            }
        }
    }

    activate() {
        this.active = true;
    }

    update(game) {
        if (!this.active || this.used) return;
        this.x += this.speed;
        for (let i = game.zombies.length - 1; i >= 0; i--) {
            const z = game.zombies[i];
            if (z.row === this.row && Math.abs(z.x - this.x) < 25) {
                z.health = 0;
                game.effects.push(new DeathEffect(z.x, z.y));
                game.zombiesKilled++;
                game.coinManager.tryDropCoin(game, z.x, z.y);
            }
        }
        if (this.x > game.canvas.width + 30) {
            this.used = true;
            this.active = false;
            game.checkAllClear();
        }
    }

    draw(ctx) {
        if (this.used) return;
        ctx.fillStyle = '#FF4444';
        ctx.fillRect(this.x - 16, this.y - 10, 32, 20);
        ctx.fillStyle = '#CC0000';
        ctx.fillRect(this.x - 8, this.y - 6, 16, 12);
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(this.x - 10, this.y + 10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y + 10, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    restore() {
        if (this.used) {
            this.used = false;
            this.active = false;
            this.x = this.startX;
            return true;
        }
        return false;
    }
}

// ==========================================
// 阳光掉落
// ==========================================
class SunDrop {
    constructor(x, y, targetY) {
        this.x = x;
        this.y = y;
        this.targetY = targetY;
        this.speed = 2;
        this.landed = false;
        this.lifetime = 0;
        this.maxLifetime = 600;
        this.flickerStart = 420;
        this.alpha = 1;
        this.bobOffset = 0;
    }

    update() {
        if (!this.landed) {
            this.y += this.speed;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.landed = true;
            }
        } else {
            this.lifetime++;
            this.bobOffset = Math.sin(this.lifetime * 0.03) * 3;
            if (this.lifetime > this.flickerStart) {
                this.alpha = 0.4 + Math.sin(this.lifetime * 0.3) * 0.3;
            }
            if (this.lifetime >= this.maxLifetime) this.alpha = 0;
        }
    }

    isCollectable() {
        return this.lifetime < this.maxLifetime;
    }

    isExpired() {
        return this.lifetime >= this.maxLifetime;
    }

    draw(ctx) {
        if (this.isExpired()) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        const dy = this.y + (this.landed ? this.bobOffset : 0);
        ctx.fillStyle = 'rgba(255,215,0,0.25)';
        ctx.beginPath();
        ctx.arc(this.x, dy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, dy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
    }
}

// ==========================================
// 植物基类
// ==========================================
class Plant {
    constructor(x, y, row, col, health) {
        health = health || 100;
        this.x = x;
        this.y = y;
        this.row = row;
        this.col = col;
        this.health = health;
        this.maxHealth = health;
        this.width = 36;
        this.height = 36;
        this.invincible = false;
        this.isProtected = false;
        this.isSleeping = false;
    }

    update(game) {}

    draw(ctx, animTimer) {
        animTimer = animTimer || 0;
        if (this.health < this.maxHealth && !this.invincible) {
            this.drawHealthBar(ctx);
        }
    }

    drawHealthBar(ctx) {
        const bw = 34;
        const bh = 4;
        const bx = this.x - bw / 2;
        const by = this.y - this.height / 2 - 8;
        ctx.fillStyle = '#f00';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#0f0';
        ctx.fillRect(bx, by, bw * (this.health / this.maxHealth), bh);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(bx, by, bw, bh);
    }
}
// ==========================================
// 1. 豌豆射手
// ==========================================
class PeaShooter extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 60;
        this.shootAnim = 0;
    }

    update(game) {
        this.shootCooldown--;
        if (this.shootAnim > 0) this.shootAnim--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row && z.x > this.x
        );
        if (hasZombie && this.shootCooldown <= 0) {
            game.bullets.push(
                new PeaBullet(this.x + 16, this.y, this.row)
            );
            this.shootCooldown = this.shootRate;
            this.shootAnim = 8;
            game.sound.play('shoot');
        }
    }

    draw(ctx, animTimer) {
        const recoil = this.shootAnim > 0 ? 2 : 0;
        // 身体
        ctx.fillStyle = '#4a9e3e';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2d5e1e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // 炮口
        ctx.fillStyle = '#2d5e1e';
        ctx.fillRect(this.x + 10, this.y - 5, 12 + recoil, 10);
        // 眼睛
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 2. 向日葵
// ==========================================
class Sunflower extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 80);
        this.sunTimer = 0;
        this.productionRate = 300;
        this.glowPhase = 0;
    }

    update(game) {
        this.sunTimer++;
        this.glowPhase += 0.05;
        if (this.sunTimer >= this.productionRate) {
            this.produceSun(game);
            this.sunTimer = 0;
        }
    }

    produceSun(game) {
        game.sun += 25;
        game.updateSunDisplay();
        game.effects.push(
            new SunProductionEffect(this.x, this.y - 25)
        );
        game.sound.play('produce_sun');
    }

    draw(ctx, animTimer) {
        const rot = animTimer * 0.02;
        // 花瓣
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + rot;
            ctx.fillStyle = '#ffeb3b';
            ctx.beginPath();
            ctx.arc(
                this.x + Math.cos(a) * 14,
                this.y + Math.sin(a) * 14,
                6, 0, Math.PI * 2
            );
            ctx.fill();
        }
        // 花心
        const glow = Math.sin(this.glowPhase) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(139,69,19,${glow})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 9, 0, Math.PI * 2);
        ctx.fill();
        // 笑脸
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x, this.y + 2, 4, 0, Math.PI);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.stroke();
        super.draw(ctx);
    }
}

// ==========================================
// 3. 樱桃炸弹
// ==========================================
class CherryBomb extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.timer = 50;
        this.exploded = false;
    }

    update(game) {
        this.timer--;
        if (this.timer <= 0 && !this.exploded) {
            this.explode(game);
        }
    }

    explode(game) {
        if (this.exploded) return;
        this.exploded = true;
        this.health = 0;
        game.sound.play('explosion');

        const toRemove = [];
        for (let i = 0; i < game.zombies.length; i++) {
            const z = game.zombies[i];
            const dist = Math.sqrt(
                (z.x - this.x) ** 2 + (z.y - this.y) ** 2
            );
            if (dist < 100) {
                z.health -= 1800;
                if (z.health <= 0) {
                    toRemove.push(i);
                    game.effects.push(new DeathEffect(z.x, z.y));
                    game.zombiesKilled++;
                }
            }
        }
        for (let i = toRemove.length - 1; i >= 0; i--) {
            game.zombies.splice(toRemove[i], 1);
        }
        game.effects.push(new ExplosionEffect(this.x, this.y));
        game.checkAllClear();
    }

    draw(ctx) {
        const p = 1 + Math.sin(this.timer * 0.35) * 0.25;
        ctx.fillStyle = '#F00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 15 * p, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6 * p, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==========================================
// 4. 坚果墙
// ==========================================
class WallNut extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 400);
        this.width = 42;
        this.height = 46;
    }

    draw(ctx) {
        const hp = this.health / this.maxHealth;
        // 身体
        ctx.fillStyle = '#c19a6b';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, 21, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // 表情
        ctx.fillStyle = '#2c1810';
        if (hp < 0.3) {
            // 痛苦
            ctx.beginPath();
            ctx.arc(this.x - 7, this.y - 3, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x + 7, this.y - 3, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y + 6, 6, Math.PI, 0);
            ctx.stroke();
        } else {
            // 正常
            ctx.beginPath();
            ctx.arc(this.x - 7, this.y - 5, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x + 7, this.y - 5, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y + 3, 6, 0, Math.PI);
            ctx.stroke();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 5. 土豆地雷
// ==========================================
class PotatoMine extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 300);
        this.armed = false;
        this.armTimer = 250;
    }

    update(game) {
        if (!this.armed) {
            this.armTimer--;
            if (this.armTimer <= 0) {
                this.armed = true;
            }
            return;
        }
        // 检测僵尸
        for (let z of game.zombies) {
            if (z.row === this.row && Math.abs(z.x - this.x) < 35) {
                this.explode(game);
                break;
            }
        }
    }

    explode(game) {
        game.sound.play('explosion');
        const toRemove = [];
        for (let i = 0; i < game.zombies.length; i++) {
            const z = game.zombies[i];
            if (z.row === this.row && Math.abs(z.x - this.x) < 70) {
                z.health -= 1800;
                if (z.health <= 0) {
                    toRemove.push(i);
                    game.effects.push(new DeathEffect(z.x, z.y));
                    game.zombiesKilled++;
                }
            }
        }
        for (let i = toRemove.length - 1; i >= 0; i--) {
            game.zombies.splice(toRemove[i], 1);
        }
        game.effects.push(new ExplosionEffect(this.x, this.y));
        this.health = 0;
        game.checkAllClear();
    }

    draw(ctx) {
        if (this.armed) {
            ctx.fillStyle = '#8B0000';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#F00';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = '#8B7355';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(
                Math.ceil(this.armTimer / 60) + 's',
                this.x, this.y + 3
            );
        }
        super.draw(ctx);
    }
}

// ==========================================
// 6. 寒冰射手
// ==========================================
class SnowPea extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 80;
    }

    update(game) {
        this.shootCooldown--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row && z.x > this.x
        );
        if (hasZombie && this.shootCooldown <= 0) {
            const b = new PeaBullet(this.x + 16, this.y, this.row);
            b.slow = true;
            b.color = '#87CEEB';
            game.bullets.push(b);
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#87CEEB';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4682B4';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#4682B4';
        ctx.fillRect(this.x + 10, this.y - 5, 12, 10);
        // 眼睛
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 7. 大嘴花
// ==========================================
class Chomper extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.digesting = false;
        this.digestTimer = 0;
        this.digestDuration = 600;
    }

    update(game) {
        if (this.digesting) {
            this.digestTimer--;
            if (this.digestTimer <= 0) {
                this.digesting = false;
            }
            return;
        }
        // 寻找可吞食的僵尸
        for (let i = 0; i < game.zombies.length; i++) {
            const z = game.zombies[i];
            if (
                z.row === this.row &&
                Math.abs(z.x - this.x) < 50 &&
                z.x > this.x
            ) {
                z.health = 0;
                game.effects.push(new DeathEffect(z.x, z.y));
                game.zombiesKilled++;
                game.coinManager.tryDropCoin(game, z.x, z.y);
                game.zombies.splice(i, 1);
                this.digesting = true;
                this.digestTimer = this.digestDuration;
                game.sound.play('zombie_death');
                game.checkAllClear();
                break;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.digesting ? '#8B4513' : '#228B22';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        if (this.digesting) {
            ctx.fillRect(this.x + 8, this.y - 3, 14, 6);
        } else {
            ctx.beginPath();
            ctx.arc(this.x + 14, this.y, 8, -0.5, 0.5);
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 8. 双发射手
// ==========================================
class Repeater extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 50;
        this.shootAnim = 0;
    }

    update(game) {
        this.shootCooldown--;
        if (this.shootAnim > 0) this.shootAnim--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row && z.x > this.x
        );
        if (hasZombie && this.shootCooldown <= 0) {
            game.bullets.push(
                new PeaBullet(this.x + 16, this.y - 5, this.row)
            );
            setTimeout(() => {
                game.bullets.push(
                    new PeaBullet(this.x + 16, this.y + 5, this.row)
                );
            }, 100);
            this.shootCooldown = this.shootRate;
            this.shootAnim = 8;
            game.sound.play('shoot');
        }
    }

    draw(ctx, animTimer) {
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#006400';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#006400';
        ctx.fillRect(this.x + 12, this.y - 8, 14, 6);
        ctx.fillRect(this.x + 12, this.y + 2, 14, 6);
        // 眼睛
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 9. 小喷菇（白天睡觉，可被咖啡豆唤醒）
// ==========================================
class PuffShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 75;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉（白天/泳池/屋顶）
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        this.shootCooldown--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row &&
                z.x > this.x &&
                z.x < this.x + 150
        );
        if (hasZombie && this.shootCooldown <= 0) {
            game.bullets.push(
                new PeaBullet(this.x + 12, this.y, this.row)
            );
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
        } else {
            ctx.fillStyle = '#D2691E';
        }
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(this.x - 2, this.y - 3, 2, 0, Math.PI * 2);
        ctx.arc(this.x + 2, this.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        if (this.isSleeping) {
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
        }
        ctx.globalAlpha = 1;
        super.draw(ctx);
    }
}

// ==========================================
// 10. 阳光菇（可被咖啡豆唤醒，成长后增产）
// ==========================================
class SunShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 80);
        this.sunTimer = 0;
        this.productionRate = 400;
        this.growthStage = 0;
        this.growthTimer = 0;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        this.sunTimer++;
        this.growthTimer++;

        // 成长到第二阶段
        if (this.growthStage === 0 && this.growthTimer >= 600) {
            this.growthStage = 1;
            this.productionRate = 250;
        }

        if (this.sunTimer >= this.productionRate) {
            this.produceSun(game);
            this.sunTimer = 0;
        }
    }

    produceSun(game) {
        const amount = this.growthStage === 0 ? 15 : 25;
        game.sun += amount;
        game.updateSunDisplay();
        game.effects.push(
            new SunProductionEffect(this.x, this.y - 20)
        );
        game.sound.play('produce_sun');
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 12, this.y - 10);
            ctx.globalAlpha = 1;
        } else {
            const size = this.growthStage === 0 ? 10 : 14;
            ctx.fillStyle = '#FFFACD';
            ctx.beginPath();
            ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(this.x, this.y, size * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 11. 大喷菇（白天睡觉，可被咖啡豆唤醒）
// ==========================================
class FumeShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 70;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        this.shootCooldown--;
        const zombiesInRow = game.zombies.filter(
            z => z.row === this.row &&
                z.x > this.x &&
                z.x < this.x + 200
        );
        if (zombiesInRow.length > 0 && this.shootCooldown <= 0) {
            for (let z of zombiesInRow) {
                z.health -= 20;
                z.hitFlash = 5;
            }
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 12, this.y - 10);
            ctx.globalAlpha = 1;
        } else {
            ctx.fillStyle = '#9b59b6';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8e44ad';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 12. 墓碑吞噬者
// 注意：只吞噬墓碑，不会导致崩溃或格子不可用
// ==========================================
class GraveBuster extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.invincible = true; // 吞噬过程中不会被僵尸破坏
        this.timer = 60;
        this.done = false;
    }

    update(game) {
        this.timer--;
        if (this.timer <= 0 && !this.done) {
            this.done = true;
            this.health = 0; // 自身消失

            // 寻找最近的墓碑并移除
            const graveIndex = game.graves.findIndex(
                g => Math.abs(g.x - this.x) < 40 &&
                     Math.abs(g.y - this.y) < 40
            );

            if (graveIndex >= 0) {
                // 移除墓碑，格子恢复正常可用
                game.graves.splice(graveIndex, 1);
                // 播放吞噬特效
                game.effects.push(new PlantEffect(this.x, this.y));
                game.sound.play('shovel');
            }
            // 墓碑吞噬者自身消失（在_singleUpdate中处理health<=0的植物移除）
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#5D4037';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3E2723';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('RIP', this.x, this.y + 3);
        super.draw(ctx);
    }
}
// ==========================================
// 13. 魅惑菇（白天睡觉，可被咖啡豆唤醒，
//     未唤醒时被啃食无效，唤醒后在黑夜被啃食可魅惑僵尸）
// ==========================================
class HypnoShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 50);
        this.activated = false;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }
        // 睡觉时被啃食不会触发魅惑（在Zombie.attackPlant中检查）
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
            ctx.globalAlpha = 1;
        } else {
            const colors = [
                '#FF0000', '#FF7F00', '#FFFF00', '#00FF00',
                '#0000FF', '#4B0082', '#9400D3'
            ];
            for (let i = 0; i < 7; i++) {
                const angle = (i / 7) * Math.PI * 2 + Date.now() * 0.002;
                ctx.fillStyle = colors[i];
                ctx.beginPath();
                ctx.arc(
                    this.x + Math.cos(angle) * 10,
                    this.y + Math.sin(angle) * 10,
                    5, 0, Math.PI * 2
                );
                ctx.fill();
            }
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 14. 胆小菇（白天睡觉，可被咖啡豆唤醒，
//     未唤醒时僵尸靠近不会缩小，正常被啃食）
// ==========================================
class ScaredyShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 60;
        this.hiding = false;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        // 检测附近是否有僵尸靠近
        const nearZombie = game.zombies.some(
            z => z.row === this.row && Math.abs(z.x - this.x) < 80
        );
        if (nearZombie) {
            this.hiding = true;
            return;
        }
        this.hiding = false;

        this.shootCooldown--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row &&
                z.x > this.x &&
                z.x < this.x + 300
        );
        if (hasZombie && this.shootCooldown <= 0) {
            game.bullets.push(
                new PeaBullet(this.x + 14, this.y, this.row)
            );
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
            ctx.globalAlpha = 1;
        } else if (this.hiding) {
            ctx.fillStyle = '#8B7355';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = '#D2691E';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(this.x - 3, this.y - 4, 3, 0, Math.PI * 2);
            ctx.arc(this.x + 3, this.y - 4, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 15. 寒冰菇（白天睡觉，可被咖啡豆唤醒，
//     未唤醒时被啃食不会冰冻全图，正常被啃食）
// ==========================================
class IceShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.timer = 30;
        this.activated = false;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        this.timer--;
        if (this.timer <= 0 && !this.activated) {
            this.activate(game);
        }
    }

    activate(game) {
        if (this.activated) return;
        this.activated = true;
        this.health = 0;
        game.sound.play('shoot');
        for (let z of game.zombies) {
            z.slowed = true;
            z.slowTimer = 300;
            z.speed = z.baseSpeed * 0.3;
        }
        game.effects.push(new IceEffect(game));
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
            ctx.globalAlpha = 1;
        } else {
            const p = 1 + Math.sin(this.timer * 0.5) * 0.3;
            ctx.fillStyle = '#87CEEB';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 14 * p, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 6 * p, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// ==========================================
// 16. 毁灭菇（白天睡觉，可被咖啡豆唤醒，
//     未唤醒时被啃食不会爆炸也不会留下弹坑，
//     正常被啃食。爆炸时若与南瓜/花盆/睡莲同格，
//     该格全部植物均消失）
// ==========================================
class DoomShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.timer = 45;
        this.exploded = false;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 检查是否应该睡觉
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        this.timer--;
        if (this.timer <= 0 && !this.exploded) {
            this.explode(game);
        }
    }

    explode(game) {
        if (this.exploded) return;
        this.exploded = true;
        this.health = 0;
        game.sound.play('explosion');

        // 清除同格子的南瓜/花盆/睡莲
        for (let i = game.plants.length - 1; i >= 0; i--) {
            const p = game.plants[i];
            if (
                p.row === this.row && p.col === this.col &&
                (p instanceof Pumpkin || p instanceof LilyPad || p instanceof FlowerPot)
            ) {
                p.health = 0;
                game.effects.push(new DeathEffect(p.x, p.y));
                game.plants.splice(i, 1);
            }
        }

        // 大范围伤害
        const toRemove = [];
        for (let i = 0; i < game.zombies.length; i++) {
            const z = game.zombies[i];
            const dist = Math.sqrt(
                (z.x - this.x) ** 2 + (z.y - this.y) ** 2
            );
            if (dist < 250) {
                z.health -= 2000;
                if (z.health <= 0) {
                    toRemove.push(i);
                    game.effects.push(new DeathEffect(z.x, z.y));
                    game.zombiesKilled++;
                }
            }
        }
        for (let i = toRemove.length - 1; i >= 0; i--) {
            game.zombies.splice(toRemove[i], 1);
        }
        game.effects.push(new DoomExplosionEffect(this.x, this.y));
        // 留下弹坑（随时间恢复，lifetime=1800即30秒）
        game.craters.push({
            x: this.x,
            y: this.y,
            lifetime: 1800
        });
        game.checkAllClear();
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 12, this.y - 12);
            ctx.globalAlpha = 1;
        } else {
            const p = 1 + Math.sin(this.timer * 0.3) * 0.4;
            ctx.fillStyle = '#333';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 18 * p, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#F00';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 8 * p, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FF0';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// ==========================================
// 17. 睡莲（水上平台，可与其他植物重叠）
// ==========================================
class LilyPad extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 50);
        this.width = 50;
        this.height = 30;
    }

    update(game) {}

    draw(ctx) {
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, 25, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#006400';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.strokeStyle = '#1a5c1a';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - 10);
        ctx.lineTo(this.x, this.y + 10);
        ctx.stroke();
        ctx.fillStyle = '#87CEEB';
        ctx.beginPath();
        ctx.arc(this.x + 18, this.y + 5, 8, 0, Math.PI);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 18. 窝瓜（前后索敌，正常造成伤害）
// ==========================================
class Squash extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.ready = true;
        this.squashing = false;
        this.targetX = 0;
        this.targetRow = -1;
        this.progress = 0;
        this.damageDone = false;
    }

    update(game) {
        // 如果正在压扁过程中
        if (this.squashing) {
            this.progress += 0.08;
            // 跳跃过程中阻挡僵尸（临时取消无敌）
            this.invincible = false;
            if (this.progress >= 1 && !this.damageDone) {
                this.damageDone = true;
                // 造成伤害：窝瓜落地位置周围120像素范围，同行的僵尸全部压死
                const landX = this.targetX > 0 ? this.targetX : this.x;
                for (let i = game.zombies.length - 1; i >= 0; i--) {
                    const z = game.zombies[i];
                    // 同行且在120像素内，或者目标行且在60像素内
                    if ((z.row === this.row && Math.abs(z.x - this.x) < 60) ||
                        (z.row === this.row && Math.abs(z.x - landX) < 60) ||
                        (z.row === this.row && Math.abs(z.x - this.x) < 120 && z.x > Math.min(this.x, landX) && z.x < Math.max(this.x, landX))) {
                        z.health = 0;
                        game.effects.push(new DeathEffect(z.x, z.y));
                        game.zombiesKilled++;
                        game.coinManager.tryDropCoin(game, z.x, z.y);
                        game.zombies.splice(i, 1);
                    }
                }
                this.health = 0;
                game.checkAllClear();
            }
            return;
        }

        // 寻找左右最近的僵尸
        let target = null;
        let minDist = 80;
        for (let z of game.zombies) {
            if (z.row === this.row) {
                const dist = Math.abs(z.x - this.x);
                if (dist < minDist) {
                    minDist = dist;
                    target = z;
                }
            }
        }

        if (target) {
            this.targetX = target.x;
            this.targetRow = target.row;
            this.squashing = true;
            this.damageDone = false;
            this.progress = 0;
            game.sound.play('squash');
        }
    }

    draw(ctx) {
        if (this.squashing) {
            if (this.progress >= 0.5) {
                ctx.fillStyle = '#556B2F';
                ctx.beginPath();
                ctx.ellipse(this.x, this.y + 12, 32, 10, 0, 0, Math.PI * 2);
                ctx.fill();
            } else {
                const jumpX = this.x + (this.targetX - this.x) *
                    Math.min(1, this.progress * 2);
                const jumpY = this.y -
                    40 * Math.sin(this.progress * Math.PI);
                ctx.fillStyle = '#6B8E23';
                ctx.beginPath();
                ctx.arc(jumpX, jumpY, 16, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(jumpX - 4, jumpY - 4, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(jumpX + 4, jumpY - 4, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            ctx.fillStyle = '#6B8E23';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(this.x - 4, this.y - 4, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x + 4, this.y - 4, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y + 3, 6, 0, Math.PI);
            ctx.stroke();
        }
    }
}

// ==========================================
// 19. 三线射手
// 本行和邻近行各一发，本行出现僵尸时均攻击。
// 被本行僵尸啃食时，啃食的僵尸承受三发子弹，
// 邻近行不发射子弹。
// ==========================================
class Threepeater extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 65;
    }

    update(game) {
        this.shootCooldown--;

        // 检查是否有僵尸在啃食自己
        const isBeingEaten = game.zombies.some(
            z => z.row === this.row &&
                z.isEating &&
                Math.abs(z.x - this.x) < 22
        );

        if (isBeingEaten) {
            // 被啃食时：本行三发子弹打向啃食的僵尸
            if (this.shootCooldown <= 0) {
                const eater = game.zombies.find(
                    z => z.row === this.row &&
                        z.isEating &&
                        Math.abs(z.x - this.x) < 22
                );
                if (eater) {
                    game.bullets.push(
                        new PeaBullet(this.x + 16, this.y, this.row)
                    );
                    game.bullets.push(
                        new PeaBullet(this.x + 16, this.y - 6, this.row)
                    );
                    game.bullets.push(
                        new PeaBullet(this.x + 16, this.y + 6, this.row)
                    );
                }
                this.shootCooldown = this.shootRate;
                game.sound.play('shoot');
            }
            return;
        }

        // 正常状态：检查本行和邻近行是否各有僵尸，只在有僵尸的行发射
        const mainRowHas = game.zombies.some(z => z.row === this.row && z.x > this.x);
        const upperRowHas = this.row > 0 && game.zombies.some(z => z.row === this.row - 1 && z.x > this.x);
        const lowerRowHas = this.row < game.rows - 1 && game.zombies.some(z => z.row === this.row + 1 && z.x > this.x);

        if ((mainRowHas || upperRowHas || lowerRowHas) && this.shootCooldown <= 0) {
            // 本行发射（总是发射，因为三线射手本行必须有僵尸才触发）
            if (mainRowHas) {
                game.bullets.push(
                    new PeaBullet(this.x + 16, this.y, this.row)
                );
            }
            // 上行（仅当上行有僵尸）
            if (upperRowHas) {
                game.bullets.push(
                    new PeaBullet(this.x + 14, this.y - 22, this.row - 1)
                );
            }
            // 下行（仅当下行有僵尸）
            if (lowerRowHas) {
                game.bullets.push(
                    new PeaBullet(this.x + 14, this.y + 22, this.row + 1)
                );
            }
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#27ae60';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e8449';
        ctx.fillRect(this.x + 12, this.y - 10, 14, 5);
        ctx.fillRect(this.x + 12, this.y - 2, 14, 5);
        ctx.fillRect(this.x + 12, this.y + 6, 14, 5);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 4, this.y - 7, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 20. 缠绕海草（仅可在水里种植）
// ==========================================
class TangleKelp extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.grabbing = false;
        this.grabTimer = 0;
        this.target = null;
    }

    update(game) {
        if (this.grabbing) {
            this.grabTimer--;
            if (this.grabTimer <= 0) {
                if (this.target && this.target.health > 0) {
                    this.target.health = 0;
                    game.effects.push(
                        new DeathEffect(this.target.x, this.target.y)
                    );
                    game.zombiesKilled++;
                    game.zombies = game.zombies.filter(
                        z => z !== this.target
                    );
                }
                this.health = 0;
                game.checkAllClear();
            }
            return;
        }
        // 寻找水中僵尸
        for (let z of game.zombies) {
            if (z.row === this.row && Math.abs(z.x - this.x) < 40) {
                this.grabbing = true;
                this.grabTimer = 40;
                this.target = z;
                game.sound.play('zombie_death');
                break;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#006400';
        if (this.grabbing) {
            const t = this.grabTimer / 40;
            for (let i = 0; i < 3; i++) {
                const angle = (i / 3) * Math.PI * 2 + t * 6;
                ctx.strokeStyle = '#004400';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(
                    this.x + Math.cos(angle) * 8,
                    this.y + Math.sin(angle) * 8,
                    5, 0, Math.PI * 2
                );
                ctx.stroke();
            }
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 21. 火爆辣椒
// ==========================================
class Jalapeno extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.timer = 40;
        this.exploded = false;
    }

    update(game) {
        this.timer--;
        if (this.timer <= 0 && !this.exploded) {
            this.explode(game);
        }
    }

    explode(game) {
        if (this.exploded) return;
        this.exploded = true;
        this.health = 0;
        game.sound.play('explosion');

        const toRemove = [];
        for (let i = 0; i < game.zombies.length; i++) {
            const z = game.zombies[i];
            if (z.row === this.row) {
                z.health -= 1800;
                if (z.health <= 0) {
                    toRemove.push(i);
                    game.effects.push(new DeathEffect(z.x, z.y));
                    game.zombiesKilled++;
                }
            }
        }
        for (let i = toRemove.length - 1; i >= 0; i--) {
            game.zombies.splice(toRemove[i], 1);
        }
        // 火焰特效
        const y = game.offsetY + this.row * game.cellHeight +
            game.cellHeight / 2;
        for (
            let px = game.offsetX;
            px < game.offsetX + game.cols * game.cellWidth;
            px += 20
        ) {
            game.effects.push(new FireParticle(px, y));
        }
        game.checkAllClear();
    }

    draw(ctx) {
        const p = 1 + Math.sin(this.timer * 0.4) * 0.3;
        ctx.fillStyle = '#e74c3c';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 14 * p, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5 * p, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==========================================
// 22. 地刺
// ==========================================
class Spikeweed extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 200);
        this.width = 50;
        this.height = 20;
        this.damageTimer = 0;
    }

    update(game) {
        this.damageTimer--;
        if (this.damageTimer > 0) return;
        for (let z of game.zombies) {
            if (z.row === this.row && Math.abs(z.x - this.x) < 25) {
                z.health -= 10;
                z.hitFlash = 3;
                this.damageTimer = 15;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#8B7355';
        for (let i = 0; i < 5; i++) {
            const sx = this.x - 20 + i * 10;
            ctx.beginPath();
            ctx.moveTo(sx, this.y + 5);
            ctx.lineTo(sx + 5, this.y - 8);
            ctx.lineTo(sx + 10, this.y + 5);
            ctx.closePath();
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 23. 火炬树桩（寒冰豌豆经过变为普通火球）
// ==========================================
class Torchwood extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 300);
        this.width = 30;
        this.height = 40;
    }

    update(game) {
        for (let b of game.bullets) {
            if (
                b.row === this.row &&
                Math.abs(b.x - this.x) < 25 &&
                b.x > this.x - 10
            ) {
                // 冰豌豆变普通火球
                b.isFire = true;
                b.damage = b.damage * 2; // 伤害翻倍
                b.slow = false;           // 失去减速效果
                b.color = '#FF4500';
                b.radius = 7;
                game.effects.push(new HitEffect(b.x, b.y));
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x - 12, this.y - 15, 24, 30);
        ctx.fillStyle = '#FF4500';
        ctx.beginPath();
        ctx.arc(
            this.x, this.y - 18,
            10 + Math.sin(Date.now() * 0.01) * 3,
            0, Math.PI * 2
        );
        ctx.fill();
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(
            this.x, this.y - 18,
            5 + Math.sin(Date.now() * 0.015) * 2,
            0, Math.PI * 2
        );
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 12, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 4, this.y - 12, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 12, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 12, 2, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 24. 高坚果（高墙，气球/蹦蹦/海豚不能跨越，
//     矿工在地下也会被阻挡）
// ==========================================
class TallNut extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 800);
        this.width = 42;
        this.height = 65;
    }

    update(game) {
        // 阻止气球僵尸飞过（将高坚果视为障碍）
        for (let z of game.zombies) {
            if (
                z.row === this.row &&
                Math.abs(z.x - this.x) < 30
            ) {
                // 气球僵尸遇到高坚果被迫降落
                if (z instanceof BalloonZombie && z.hasBalloon) {
                    z.hasBalloon = false;
                    z.speed = 0.2;
                    z.baseSpeed = 0.2;
                }
                // 蹦蹦僵尸无法跳过
                if (z instanceof PogoZombie && z.canJump) {
                    z.canJump = false;
                }
                // 海豚僵尸无法跳过
                if (z instanceof DolphinZombie && z.canJump) {
                    z.canJump = false;
                }
            }
        }
    }

    draw(ctx) {
        const hp = this.health / this.maxHealth;
        ctx.fillStyle = '#c19a6b';
        ctx.fillRect(this.x - 18, this.y - 28, 36, 56);
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x - 18, this.y - 28, 36, 56);
        ctx.fillStyle = '#2c1810';
        if (hp < 0.3) {
            ctx.beginPath();
            ctx.arc(this.x - 6, this.y - 6, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x + 6, this.y - 6, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y + 4, 5, Math.PI, 0);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(this.x - 6, this.y - 8, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x + 6, this.y - 8, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y, 5, 0, Math.PI);
            ctx.stroke();
        }
        super.draw(ctx);
    }
}
// ==========================================
// 25. 海蘑菇（水生蘑菇，白天睡觉，可被咖啡豆唤醒，
//     仅水中种植，不可与睡莲/南瓜叠种）
// ==========================================
class SeaShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 70;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        // 白天睡觉检查
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }

        if (this.isSleeping) return;

        this.shootCooldown--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row && z.x > this.x && z.x < this.x + 180
        );
        if (hasZombie && this.shootCooldown <= 0) {
            game.bullets.push(
                new PeaBullet(this.x + 12, this.y, this.row)
            );
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
        } else {
            ctx.fillStyle = '#00CED1';
        }
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();
        if (!this.isSleeping) {
            ctx.fillStyle = '#008B8B';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
            ctx.fill();
        }
        if (this.isSleeping) {
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
        }
        ctx.globalAlpha = 1;
        super.draw(ctx);
    }
}

// ==========================================
// 26. 路灯花（驱散迷雾）
// ==========================================
class Plantern extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.lightRadius = 120;
    }

    update(game) {
        if (game.fogOfWar) {
            game.fogClearZones = game.fogClearZones || [];
            const existing = game.fogClearZones.find(z => z.plant === this);
            if (existing) {
                existing.x = this.x;
                existing.y = this.y;
                existing.radius = this.lightRadius;
            } else {
                game.fogClearZones.push({
                    plant: this,
                    x: this.x,
                    y: this.y,
                    radius: this.lightRadius
                });
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFA500';
        ctx.fillRect(this.x - 4, this.y - 14, 8, 10);
        super.draw(ctx);
    }
}

// ==========================================
// 27. 仙人掌（优先攻击气球僵尸，可伸缩）
// ==========================================
class Cactus extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 55;
        this.extended = false;
    }

    update(game) {
        this.shootCooldown--;

        // 检测本行是否有气球僵尸
        const balloonInRow = game.zombies.some(
            z => z.row === this.row && z instanceof BalloonZombie && z.hasBalloon
        );
        this.extended = balloonInRow; // 有气球则升高

        if (balloonInRow || game.zombies.some(z => z.row === this.row && z.x > this.x)) {
            if (this.shootCooldown <= 0) {
                const bullet = new PeaBullet(this.x + 14, this.y, this.row);
                bullet.canHitBalloon = true;
                bullet.color = '#2E8B57';
                if (balloonInRow) {
                    // 优先攻击气球僵尸
                    const target = game.zombies.find(
                        z => z.row === this.row && z instanceof BalloonZombie && z.hasBalloon
                    );
                    if (target) {
                        bullet.row = target.row;
                        bullet.y = target.y;
                    }
                }
                game.bullets.push(bullet);
                this.shootCooldown = this.shootRate;
                game.sound.play('shoot');
            }
        }
    }

    draw(ctx) {
        const baseY = this.extended ? this.y - 15 : this.y;
        ctx.fillStyle = '#2E8B57';
        ctx.fillRect(this.x - 6, baseY - 12, 12, 24 + (this.extended ? 15 : 0));
        ctx.fillStyle = '#1a5c32';
        ctx.fillRect(this.x + 6, baseY - 6, 16, 4);
        // 刺
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = '#FFFAF0';
            ctx.fillRect(this.x - 8 + i * 6, baseY - 14 + i * 4, 3, 6);
        }
        super.draw(ctx);
    }
}

// ==========================================
// 28. 三叶草（吹走气球僵尸，驱散15秒迷雾）
// ==========================================
class Blover extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.activated = false;
        this.timer = 10;
    }

    update(game) {
        this.timer--;
        if (this.timer <= 0 && !this.activated) {
            this.activated = true;
            game.sound.play('blover');

            // 吹走所有气球僵尸
            for (let i = game.zombies.length - 1; i >= 0; i--) {
                const z = game.zombies[i];
                if (z instanceof BalloonZombie && z.hasBalloon) {
                    z.health = 0;
                    game.effects.push(new DeathEffect(z.x, z.y));
                    game.zombiesKilled++;
                    game.coinManager.tryDropCoin(game, z.x, z.y);
                    game.zombies.splice(i, 1);
                }
            }

            // 驱散迷雾15秒
            game.fogClearTimer = 900; // 15秒 * 60帧

            // 风粒子特效
            for (let i = 0; i < 20; i++) {
                game.effects.push(
                    new WindParticle(
                        Math.random() * game.canvas.width,
                        Math.random() * game.canvas.height
                    )
                );
            }
            this.health = 0;
            game.checkAllClear();
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#3CB371';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🍀', this.x, this.y + 5);
    }
}

// ==========================================
// 29. 裂荚射手（前方一发，后方两发）
// ==========================================
class SplitPea extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 55;
    }

    update(game) {
        this.shootCooldown--;
        if (this.shootCooldown <= 0) {
            let shot = false;
            // 前方有僵尸
            if (game.zombies.some(z => z.row === this.row && z.x > this.x)) {
                game.bullets.push(
                    new PeaBullet(this.x + 16, this.y, this.row)
                );
                shot = true;
            }
            // 后方有僵尸，发射两发向后
            if (game.zombies.some(z => z.row === this.row && z.x < this.x)) {
                const b1 = new PeaBullet(this.x - 10, this.y, this.row);
                b1.speed = -5;
                game.bullets.push(b1);
                const b2 = new PeaBullet(this.x - 10, this.y + 5, this.row);
                b2.speed = -5;
                game.bullets.push(b2);
                shot = true;
            }
            if (shot) {
                this.shootCooldown = this.shootRate;
                game.sound.play('shoot');
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1a5c1a';
        ctx.fillRect(this.x + 10, this.y - 6, 12, 5);
        ctx.fillRect(this.x - 22, this.y, 12, 5);
        super.draw(ctx);
    }
}

// ==========================================
// 30. 杨桃（五方向射击，身后有僵尸时触发）
// ==========================================
class Starfruit extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 50;
    }

    update(game) {
        this.shootCooldown--;
        // 只要有僵尸就射击（包括身后）
        if (game.zombies.length > 0 && this.shootCooldown <= 0) {
            const directions = [
                { dx: 1, dy: 0 },
                { dx: 0.7, dy: -0.7 },
                { dx: 0.7, dy: 0.7 },
                { dx: -0.7, dy: -0.7 },
                { dx: -0.7, dy: 0.7 }
            ];
            for (let dir of directions) {
                const b = new PeaBullet(this.x, this.y, this.row);
                b.speed = 4 * dir.dx;
                b.vy = 4 * dir.dy;
                b.update = function () {
                    this.x += this.speed;
                    this.y += (this.vy || 0);
                };
                game.bullets.push(b);
            }
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FFD700';
        const spikes = 5;
        const outerR = 14;
        const innerR = 6;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (i * Math.PI) / spikes - Math.PI / 2;
            const px = this.x + Math.cos(angle) * r;
            const py = this.y + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        super.draw(ctx);
    }
}

// ==========================================
// 31. 南瓜头（保护套，复杂种植逻辑）
// ==========================================
class Pumpkin extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 400);
        this.width = 48;
        this.height = 48;
        this.protecting = null;
    }

    update(game) {
        if (!this.protecting) {
            const plant = game.plants.find(p =>
                p !== this &&
                p.row === this.row &&
                p.col === this.col &&
                !(p instanceof Pumpkin) &&
                !(p instanceof LilyPad) &&
                !(p instanceof FlowerPot) &&
                !p.invincible
            );
            if (plant) {
                this.protecting = plant;
                plant.isProtected = true;
            }
        }
        if (this.protecting && this.protecting.health <= 0) {
            this.protecting.isProtected = false;
            this.protecting = null;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, 22, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#CC7000';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = '#E07800';
        ctx.lineWidth = 1;
        for (let i = -1; i <= 1; i += 2) {
            ctx.beginPath();
            ctx.arc(this.x + i * 8, this.y, 10, -0.5, 0.5);
            ctx.stroke();
        }
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 6, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 6, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x, this.y + 2, 7, 0, Math.PI);
        ctx.stroke();
        super.draw(ctx);
    }
}

// ==========================================
// 32. 磁力菇（蘑菇特性，吸取金属道具）
// ==========================================
class MagnetShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.magnetTimer = 0;
        this.magnetRate = 300;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }
        if (this.isSleeping) return;

        this.magnetTimer++;
        if (this.magnetTimer >= this.magnetRate) {
            this.magnetTimer = 0;
            for (let z of game.zombies) {
                if (z.row === this.row && Math.abs(z.x - this.x) < 150) {
                    if (z.metalItem) {
                        z.metalItem = false;
                        game.effects.push(
                            new MagnetEffect(z.x, z.y, this.x, this.y)
                        );
                        game.sound.play('button_click');
                        break;
                    }
                }
            }
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
        } else {
            ctx.fillStyle = '#808080';
        }
        ctx.beginPath();
        ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
        ctx.fill();
        if (!this.isSleeping) {
            ctx.fillStyle = '#FF0000';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 7, 0.5, Math.PI - 0.5);
            ctx.strokeStyle = '#FF0000';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = '#0000FF';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 7, Math.PI + 0.5, -0.5);
            ctx.strokeStyle = '#0000FF';
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        if (this.isSleeping) {
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
        }
        ctx.globalAlpha = 1;
        super.draw(ctx);
    }
}

// ==========================================
// 33. 卷心菜投手（索敌：最前方僵尸抛物线，智能追踪）
// ==========================================
class CabbagePult extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 70;
    }

    update(game) {
        this.shootCooldown--;
        const targets = game.zombies.filter(
            z => z.row === this.row && z.x > this.x
        );
        if (targets.length > 0 && this.shootCooldown <= 0) {
            const target = targets.reduce((a, b) => (a.x < b.x ? a : b));
            const bullet = new PeaBullet(this.x + 10, this.y - 15, this.row);
            bullet.damage = 40;
            bullet.radius = 8;
            bullet.color = '#7CFC00';
            bullet.isLobbed = true;
            bullet.isHoming = true;
            bullet.target = target;
            bullet.speed = 4;
            bullet.vy = -6;
            bullet.startY = this.y - 15;
            bullet.update = function () {
                if (this.target && this.target.health > 0) {
                    // 智能追踪：持续调整方向朝目标移动
                    const dx = this.target.x - this.x;
                    const dy = (this.target.y - this.y) * 0.5;
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    this.x += (dx / dist) * this.speed;
                    this.y += (dy / dist) * this.speed;
                    // 添加重力效果使弹道有弧度
                    this.vy += 0.12;
                    this.y += this.vy * 0.3;
                } else {
                    this.x += this.speed;
                    this.y += this.vy;
                    this.vy += 0.15;
                }
            };
            game.bullets.push(bullet);
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#7CFC00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#32CD32';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 34. 花盆（屋顶平台，不可叠种，优先度最低）
// ==========================================
class FlowerPot extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.width = 40;
        this.height = 25;
    }

    update(game) {}

    draw(ctx) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x - 16, this.y - 6, 32, 16);
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(this.x - 14, this.y - 8, 28, 4);
        ctx.fillStyle = '#654321';
        ctx.fillRect(this.x - 12, this.y + 6, 6, 6);
        ctx.fillRect(this.x + 6, this.y + 6, 6, 6);
        super.draw(ctx);
    }
}

// ==========================================
// 35. 玉米投手（索敌，概率黄油，智能追踪）
// ==========================================
class KernelPult extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 70;
    }

    update(game) {
        this.shootCooldown--;
        const targets = game.zombies.filter(
            z => z.row === this.row && z.x > this.x
        );
        if (targets.length > 0 && this.shootCooldown <= 0) {
            const target = targets.reduce((a, b) => (a.x < b.x ? a : b));
            const bullet = new PeaBullet(this.x + 10, this.y - 15, this.row);
            bullet.damage = 20;
            bullet.radius = 6;
            bullet.color = '#FFD700';
            bullet.isLobbed = true;
            bullet.isHoming = true;
            bullet.target = target;
            bullet.speed = 4;
            bullet.vy = -6;
            bullet.startY = this.y - 15;
            if (Math.random() < 0.3) {
                bullet.isButter = true;
                bullet.color = '#FFFACD';
                bullet.damage = 40;
            }
            bullet.update = function () {
                if (this.target && this.target.health > 0) {
                    const dx = this.target.x - this.x;
                    const dy = (this.target.y - this.y) * 0.5;
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    this.x += (dx / dist) * this.speed;
                    this.y += (dy / dist) * this.speed;
                    this.vy += 0.12;
                    this.y += this.vy * 0.3;
                } else {
                    this.x += this.speed;
                    this.y += this.vy;
                    this.vy += 0.15;
                }
            };
            game.bullets.push(bullet);
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#F5DEB3';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 36. 咖啡豆（唤醒蘑菇，1.5秒延迟后生效，消失）
// ==========================================
class CoffeeBean extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 1);
        this.invincible = true;
        this.used = false;
        this.wakeTimer = 90; // 1.5秒 * 60帧
    }

    update(game) {
        if (this.used) {
            this.wakeTimer--;
            if (this.wakeTimer <= 0) {
                this.health = 0; // 咖啡豆消失
            }
            return;
        }

       // 查找同格子的蘑菇（扩大匹配范围）
const mushroom = game.plants.find(p =>
    p !== this &&
    Math.abs(p.row - this.row) <= 0 &&
    Math.abs(p.col - this.col) <= 0 &&
    (p.isSleeping === true) &&
    (p instanceof PuffShroom || p instanceof ScaredyShroom || p instanceof FumeShroom ||
     p instanceof SunShroom || p instanceof IceShroom || p instanceof HypnoShroom ||
     p instanceof DoomShroom || p instanceof MagnetShroom || p instanceof GloomShroom ||
     p instanceof GoldMagnet || p instanceof SeaShroom)
);

if (mushroom) {
    // 先标记使用，再唤醒
    this.used = true;
    this.wakeTimer = 90;
    // 使用wokenByCoffee标记来防止蘑菇的update重新将isSleeping设为true
    // 1.5秒后唤醒
    setTimeout(() => {
        if (mushroom && mushroom.wokenByCoffee === false) {
            // 设置wokenByCoffee标记，蘑菇的update会检查此标记不再设置isSleeping
        }
    }, 1500);
    // 立即设置wokenByCoffee，延迟设置isSleeping
    mushroom.wokenByCoffee = true;
    // 延迟1.5秒后将isSleeping设为false（此时wokenByCoffee已生效阻止update覆盖）
    setTimeout(() => {
        if (mushroom) {
            mushroom.isSleeping = false;
        }
    }, 1500);
    game.sound.play('plant');
} else {
    this.health = 0;
}
    }

    draw(ctx) {
        if (this.used) {
            ctx.fillStyle = '#6B3A2A';
            ctx.globalAlpha = 0.5;
        } else {
            ctx.fillStyle = '#6B3A2A';
        }
        ctx.beginPath();
        ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        super.draw(ctx);
    }
}
// ==========================================
// 37. 大蒜（让僵尸换行）
// ==========================================
class Garlic extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 200);
        this.width = 30;
        this.height = 30;
        this.biteCount = 0;
    }

    update(game) {
        for (let z of game.zombies) {
            if (
                z.row === this.row &&
                z.isEating &&
                Math.abs(z.x - this.x) < 25
            ) {
                this.biteCount++;
                if (this.biteCount >= 5) {
                    const newRow = this.row > 0 ? this.row - 1 : this.row + 1;
                    if (newRow >= 0 && newRow < game.rows) {
                        z.row = newRow;
                        z.y = game.offsetY + newRow * game.cellHeight + game.cellHeight / 2;
                    }
                    z.isEating = false;
                    this.biteCount = 0;
                    this.health -= 50;
                }
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FFFAF0';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E8DCD0';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 38. 萝卜伞（保护九宫格，击杀飞贼，弹开投篮）
// ==========================================
class UmbrellaLeaf extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.width = 44;
        this.height = 40;
    }

    update(game) {
        // 保护九宫格范围：行-1到+1，列-1到+1
        for (let z of game.zombies) {
            if (z instanceof BungeeZombie && z.targetCol !== undefined) {
                const colDiff = Math.abs(z.targetCol - this.col);
                const rowDiff = Math.abs(z.targetRow - this.row);
                if (colDiff <= 1 && rowDiff <= 1) {
                    // 飞贼在保护范围内，直接击杀
                    z.health = 0;
                    game.effects.push(new DeathEffect(z.x, z.y));
                    game.zombiesKilled++;
                    game.coinManager.tryDropCoin(game, z.x, z.y);
                    game.zombies = game.zombies.filter(item => item !== z);
                }
            }
            // 弹开投篮车投掷物
            if (z instanceof CatapultZombie && z.ballX !== undefined) {
                const dist = Math.sqrt(
                    (z.ballX - this.x) ** 2 + (z.ballY - this.y) ** 2
                );
                if (dist < 60) {
                    z.ballX = -100; // 将球移出屏幕
                    z.ballY = -100;
                    game.effects.push(new HitEffect(this.x, this.y));
                }
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FF6347';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 10, 22, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x - 2, this.y - 12, 4, 20);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 5, this.y - 5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 5, 2, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 39. 金盏花（产出银币金币）
// ==========================================
class Marigold extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.coinTimer = 0;
        this.coinRate = 600;
    }

    update(game) {
        this.coinTimer++;
        if (this.coinTimer >= this.coinRate) {
            this.coinTimer = 0;
            const amount = Math.random() < 0.1 ? 50 : 10;
            game.coinManager.addCoins(amount);
            game.updateCoinDisplay();
            game.effects.push(
                new CoinSpawnEffect(this.x, this.y - 15, amount)
            );
        }
    }

    draw(ctx) {
        const colors = ['#FFD700', '#FFA500', '#FF6347', '#FF69B4', '#FF1493'];
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2 + Date.now() * 0.001;
            const r = i % 2 === 0 ? 12 : 6;
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.arc(
                this.x + Math.cos(angle) * r,
                this.y + Math.sin(angle) * r,
                4, 0, Math.PI * 2
            );
            ctx.fill();
        }
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 40. 西瓜投手（索敌，溅射伤害，智能追踪）
// ==========================================
class MelonPult extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 80;
    }

    update(game) {
        this.shootCooldown--;
        const targets = game.zombies.filter(
            z => z.row === this.row && z.x > this.x
        );
        if (targets.length > 0 && this.shootCooldown <= 0) {
            const target = targets.reduce((a, b) => (a.x < b.x ? a : b));
            const bullet = new PeaBullet(this.x + 10, this.y - 15, this.row);
            bullet.damage = 80;
            bullet.radius = 10;
            bullet.color = '#2E8B57';
            bullet.isLobbed = true;
            bullet.isSplash = true;
            bullet.isHoming = true;
            bullet.target = target;
            bullet.speed = 4.5;
            bullet.vy = -7;
            bullet.startY = this.y - 15;
            bullet.update = function () {
                if (this.target && this.target.health > 0) {
                    const dx = this.target.x - this.x;
                    const dy = (this.target.y - this.y) * 0.5;
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    this.x += (dx / dist) * this.speed;
                    this.y += (dy / dist) * this.speed;
                    this.vy += 0.14;
                    this.y += this.vy * 0.3;
                } else {
                    this.x += this.speed;
                    this.y += this.vy;
                    this.vy += 0.18;
                }
            };
            game.bullets.push(bullet);
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#2E8B57';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 41. 机枪射手（四连发）
// ==========================================
class GatlingPea extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 25;
        this.burstCount = 0;
    }

    update(game) {
        this.shootCooldown--;
        const hasZombie = game.zombies.some(
            z => z.row === this.row && z.x > this.x
        );
        if (hasZombie && this.shootCooldown <= 0) {
            game.bullets.push(
                new PeaBullet(this.x + 16, this.y - 6, this.row)
            );
            this.burstCount++;
            if (this.burstCount >= 4) {
                this.burstCount = 0;
                this.shootCooldown = this.shootRate;
            } else {
                this.shootCooldown = 5;
            }
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#1a5c2a';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0d3d18';
        ctx.fillRect(this.x + 12, this.y - 10, 18, 6);
        ctx.fillRect(this.x + 12, this.y - 2, 18, 6);
        ctx.fillRect(this.x + 12, this.y + 6, 18, 6);
        ctx.fillRect(this.x + 12, this.y + 14, 18, 6);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 5, this.y - 8, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 8, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 4, this.y - 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 42. 双子向日葵
// ==========================================
class TwinSunflower extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 80);
        this.sunTimer = 0;
        this.productionRate = 200;
    }

    update(game) {
        this.sunTimer++;
        if (this.sunTimer >= this.productionRate) {
            this.produceSun(game);
            this.sunTimer = 0;
        }
    }

    produceSun(game) {
        game.sun += 50;
        game.updateSunDisplay();
        game.effects.push(
            new SunProductionEffect(this.x, this.y - 25)
        );
        game.sound.play('produce_sun');
    }

    draw(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x - 10, this.y - 5, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y - 5, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(this.x - 10, this.y - 5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y - 5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#228B22';
        ctx.fillRect(this.x - 3, this.y, 6, 12);
        super.draw(ctx);
    }
}

// ==========================================
// 43. 忧郁菇（蘑菇特性，范围烟雾）
// ==========================================
class GloomShroom extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.puffTimer = 0;
        this.puffRate = 40;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }
        if (this.isSleeping) return;

        this.puffTimer++;
        if (this.puffTimer >= this.puffRate) {
            this.puffTimer = 0;
            for (let z of game.zombies) {
                if (
                    Math.abs(z.row - this.row) <= 1 &&
                    Math.abs(z.x - this.x) < 70
                ) {
                    z.health -= 25;
                    z.hitFlash = 5;
                }
            }
            if (
                game.zombies.some(
                    z => Math.abs(z.row - this.row) <= 1 &&
                        Math.abs(z.x - this.x) < 70
                )
            ) {
                game.sound.play('shoot');
            }
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 12, this.y - 10);
            ctx.globalAlpha = 1;
        } else {
            ctx.fillStyle = '#4B0082';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8B008B';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(75,0,130,0.3)';
            ctx.beginPath();
            ctx.arc(
                this.x, this.y,
                22 + Math.sin(Date.now() * 0.005) * 5,
                0, Math.PI * 2
            );
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 44. 猫尾草（水生，不可叠种，优先气球，全图索敌）
// ==========================================
class Cattail extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 30; // 更快射速优先击破气球
    }

    update(game) {
        this.shootCooldown--;
        if (game.zombies.length > 0 && this.shootCooldown <= 0) {
            let target = null;
            // 第一优先：气球僵尸中最靠近警戒线（x最小）的
            const balloons = game.zombies.filter(
                z => z instanceof BalloonZombie && z.hasBalloon
            );
            if (balloons.length > 0) {
                // 将所有气球按x从小到大排序，优先击破最靠近左边的
                balloons.sort((a, b) => a.x - b.x);
                target = balloons[0];
            } else {
                // 第二优先：全图索敌，最靠近警戒线的普通僵尸
                let minX = Infinity;
                for (let z of game.zombies) {
                    if (z.x < minX) {
                        minX = z.x;
                        target = z;
                    }
                }
            }
            if (target) {
                const bullet = new PeaBullet(this.x, this.y, target.row);
                bullet.speed = 7;
                bullet.damage = 20;
                bullet.radius = 4;
                bullet.color = '#FF69B4';
                bullet.isHoming = true;
                bullet.target = target;
                bullet.canHitBalloon = true;
                bullet.update = function () {
                    if (this.target && this.target.health > 0) {
                        const dx = this.target.x - this.x;
                        const dy = this.target.y - this.y;
                        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                        this.x += (dx / dist) * this.speed;
                        this.y += (dy / dist) * this.speed;
                    } else {
                        this.x += this.speed;
                    }
                };
                game.bullets.push(bullet);
                this.shootCooldown = this.shootRate;
                game.sound.play('shoot');
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF1493';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 7, 0, Math.PI * 2);
        ctx.fill();
        // 猫耳朵
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath();
        ctx.moveTo(this.x - 8, this.y - 8);
        ctx.lineTo(this.x - 14, this.y - 18);
        ctx.lineTo(this.x - 2, this.y - 10);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(this.x + 8, this.y - 8);
        ctx.lineTo(this.x + 14, this.y - 18);
        ctx.lineTo(this.x + 2, this.y - 10);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 45. 冰西瓜（索敌，溅射，减速，智能追踪）
// ==========================================
class WinterMelon extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.shootCooldown = 0;
        this.shootRate = 85;
    }

    update(game) {
        this.shootCooldown--;
        const targets = game.zombies.filter(
            z => z.row === this.row && z.x > this.x
        );
        if (targets.length > 0 && this.shootCooldown <= 0) {
            const target = targets.reduce((a, b) => (a.x < b.x ? a : b));
            const bullet = new PeaBullet(this.x + 10, this.y - 15, this.row);
            bullet.damage = 80;
            bullet.radius = 10;
            bullet.color = '#87CEEB';
            bullet.isLobbed = true;
            bullet.isSplash = true;
            bullet.slow = true;
            bullet.isHoming = true;
            bullet.target = target;
            bullet.speed = 4.5;
            bullet.vy = -7;
            bullet.startY = this.y - 15;
            bullet.update = function () {
                if (this.target && this.target.health > 0) {
                    const dx = this.target.x - this.x;
                    const dy = (this.target.y - this.y) * 0.5;
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    this.x += (dx / dist) * this.speed;
                    this.y += (dy / dist) * this.speed;
                    this.vy += 0.14;
                    this.y += this.vy * 0.3;
                } else {
                    this.x += this.speed;
                    this.y += this.vy;
                    this.vy += 0.18;
                }
            };
            game.bullets.push(bullet);
            this.shootCooldown = this.shootRate;
            game.sound.play('shoot');
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#87CEEB';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#B0E0E6';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx);
    }
}

// ==========================================
// 46. 吸金菇（蘑菇特性，自动收集金币）
// ==========================================
class GoldMagnet extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 100);
        this.collectTimer = 0;
        this.isSleeping = false;
        this.wokenByCoffee = false;
    }

    update(game) {
        const isDaytime = (
            game.levelConfig.background === 'day' ||
            game.levelConfig.background === 'pool' ||
            game.levelConfig.background === 'roof'
        );
        if (!this.wokenByCoffee) {
            this.isSleeping = isDaytime;
        }
        if (this.isSleeping) return;

        this.collectTimer++;
        if (this.collectTimer >= 300) {
            this.collectTimer = 0;
            for (let i = game.effects.length - 1; i >= 0; i--) {
                if (
                    game.effects[i] instanceof CoinDropEffect ||
                    game.effects[i] instanceof CoinSpawnEffect
                ) {
                    game.effects.splice(i, 1);
                    game.coinManager.addCoins(5);
                }
            }
            game.updateCoinDisplay();
        }
    }

    draw(ctx) {
        if (this.isSleeping) {
            ctx.fillStyle = '#8B7355';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.font = '8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Z', this.x + 10, this.y - 10);
            ctx.globalAlpha = 1;
        } else {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFA500';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('$', this.x, this.y + 3);
        }
        super.draw(ctx);
    }
}

// ==========================================
// 47. 地刺王
// ==========================================
class Spikerock extends Plant {
    constructor(x, y, row, col) {
        super(x, y, row, col, 500);
        this.width = 50;
        this.height = 25;
        this.damageTimer = 0;
    }

    update(game) {
        this.damageTimer--;
        if (this.damageTimer > 0) return;
        for (let z of game.zombies) {
            if (z.row === this.row && Math.abs(z.x - this.x) < 28) {
                z.health -= 20;
                z.hitFlash = 4;
                this.damageTimer = 10;
                if (z instanceof FootballZombie && z.health > 300) {
                    z.health = Math.max(200, z.health - 300);
                    game.sound.play('hit');
                }
            }
        }
    }

    draw(ctx) {
        for (let i = 0; i < 5; i++) {
            const sx = this.x - 22 + i * 11;
            ctx.fillStyle = '#555';
            ctx.beginPath();
            ctx.moveTo(sx, this.y + 6);
            ctx.lineTo(sx + 5, this.y - 10);
            ctx.lineTo(sx + 10, this.y + 6);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#888';
            ctx.beginPath();
            ctx.moveTo(sx + 2, this.y + 6);
            ctx.lineTo(sx + 5, this.y - 6);
            ctx.lineTo(sx + 8, this.y + 6);
            ctx.closePath();
            ctx.fill();
        }
        super.draw(ctx);
    }
}

// ==========================================
// 48. 玉米加农炮（占两格，瞄准模式，不可被飞贼窃取）
// ==========================================
class CobCannon extends Plant {
    constructor(x, y, row, col, cellWidth) {
        super(x, y, row, col, 300);
        this.invincible = false; // 可被僵尸啃食等方式清除
        this.aiming = false;
        this.aimX = 0;
        this.aimY = 0;
        this.cooldown = 0;
        this.maxCooldown = 1500; // 25秒CD
        this.ready = true;
        this.col2 = col + 1; // 占据两格
        this.cellWidth = cellWidth || 80;
        this.x2 = x + this.cellWidth; // 第二格中心x坐标
    }

    setTarget(x, y) {
        if (!this.ready) return;
        this.aiming = true;
        this.aimX = x;
        this.aimY = y;
    }

    cancelAim() {
        this.aiming = false;
        this.aimX = 0;
        this.aimY = 0;
    }

    fire(game) {
        if (!this.ready || !this.aiming || this.aimX <= 0) return;
        this.ready = false;
        this.cooldown = this.maxCooldown;
        this.aiming = false;
        game.sound.play('cannon');
        const missile = new CobMissile(
            this.x, this.y - 40,
            this.aimX, this.aimY,
            game
        );
        game.bullets.push(missile);
        this.aimX = 0;
        this.aimY = 0;
    }

    update(game) {
        if (this.cooldown > 0) {
            this.cooldown--;
            if (this.cooldown <= 0) {
                this.ready = true;
            }
        }
    }

    draw(ctx) {
        // 绘制两个占位格
        // 第一格
        ctx.fillStyle = '#8B7355';
        ctx.fillRect(this.x - 18, this.y - 16, 36, 32);
        // 第二格
        ctx.fillStyle = '#7A6345';
        ctx.fillRect(this.x2 - 18, this.y - 16, 36, 32);

        // 炮管
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 14, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 14, 6, 0, Math.PI * 2);
        ctx.fill();

        if (this.cooldown > 0) {
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            const progress = this.cooldown / this.maxCooldown;
            ctx.fillRect(
                this.x - 18, this.y - 16,
                36, 32 * progress
            );
            ctx.fillRect(
                this.x2 - 18, this.y - 16,
                36, 32 * progress
            );
        }

        if (this.aiming && this.aimX > 0) {
            ctx.strokeStyle = '#F00';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(this.aimX, this.aimY, 15, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        if (this.ready) {
            ctx.fillStyle = '#0F0';
            ctx.beginPath();
            ctx.arc(this.x + 14, this.y - 16, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0F0';
            ctx.beginPath();
            ctx.arc(this.x2 + 14, this.y - 16, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        // 炮管朝第二格延伸
        ctx.fillStyle = '#DAA520';
        ctx.fillRect(this.x + 14, this.y - 17, this.x2 - this.x - 10, 8);
    }
}

// ==========================================
// 玉米导弹
// ==========================================
class CobMissile {
    constructor(sx, sy, tx, ty, game) {
        this.x = sx;
        this.y = sy;
        this.tx = tx;
        this.ty = ty;
        this.game = game;
        this.speed = 10;
        this.damage = 2000;
        this.radius = 8;
        this.row = 0;
        this.color = '#FFD700';
        this.slow = false;
        this.canHitBalloon = true;
        this.isButter = false;
        this.isSplash = true;
        this.isFire = false;
        this.isLobbed = false;
        this.isHoming = false;
        this.finished = false;
        this.timer = 0;
    }

    update() {
        this.timer++;
        // 飞行1.5秒（90帧）后爆炸
        if (this.timer >= 90) {
            this.finished = true;
            this.game.effects.push(
                new DoomExplosionEffect(this.tx, this.ty)
            );
            this.game.craters.push({
                x: this.tx,
                y: this.ty,
                lifetime: 1200
            });
            const tr = [];
// ==========================================
// 49. 模仿者（复制上一株植物）
// ==========================================
class Imitater extends Plant {
    constructor(x, y, row, col, copiedType, game) {
        super(x, y, row, col, 100);
        this.copiedType = copiedType;
        this.game = game;
        // 复制目标植物的行为
        this._setupCopy();
    }

    _setupCopy() {
        // 模仿者会立即转化为目标植物类型
        if (!this.copiedType || !this.game) return;
        // 延迟转化，让植物正常放置
        const self = this;
        setTimeout(() => {
            if (self.health <= 0) return;
            const plants = self.game.plants;
            const idx = plants.indexOf(self);
            if (idx < 0) return;
            // 创建真实植物替换
            let realPlant = null;
            const gx = self.x, gy = self.y, row = self.row, col = self.col;
            switch (self.copiedType) {
                case 'peaShooter': realPlant = new PeaShooter(gx, gy, row, col); break;
                case 'sunflower': realPlant = new Sunflower(gx, gy, row, col); break;
                case 'wallNut': realPlant = new WallNut(gx, gy, row, col); break;
                case 'snowPea': realPlant = new SnowPea(gx, gy, row, col); break;
                case 'repeater': realPlant = new Repeater(gx, gy, row, col); break;
                case 'puffShroom': realPlant = new PuffShroom(gx, gy, row, col); break;
                case 'fumeShroom': realPlant = new FumeShroom(gx, gy, row, col); break;
                case 'cabbagePult': realPlant = new CabbagePult(gx, gy, row, col); break;
                case 'kernelPult': realPlant = new KernelPult(gx, gy, row, col); break;
                case 'melonPult': realPlant = new MelonPult(gx, gy, row, col); break;
                case 'winterMelon': realPlant = new WinterMelon(gx, gy, row, col); break;
                case 'gatlingPea': realPlant = new GatlingPea(gx, gy, row, col); break;
                case 'threepeater': realPlant = new Threepeater(gx, gy, row, col); break;
                case 'cattail': realPlant = new Cattail(gx, gy, row, col); break;
                case 'gloomShroom': realPlant = new GloomShroom(gx, gy, row, col); break;
                default: realPlant = new PeaShooter(gx, gy, row, col); break;
            }
            if (realPlant) {
                plants[idx] = realPlant;
                self.game.sound.play('plant');
            }
        }, 100);
    }

    update(game) {}

    draw(ctx) {
        ctx.fillStyle = '#9370DB';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🎭', this.x, this.y + 4);
    }
}


            for (let i = 0; i < this.game.zombies.length; i++) {
                const z = this.game.zombies[i];
                const dist = Math.sqrt(
                    (z.x - this.tx) ** 2 + (z.y - this.ty) ** 2
                );
                if (dist < 150) {
                    z.health -= this.damage;
                    if (z.health <= 0) {
                        tr.push(i);
                        this.game.effects.push(
                            new DeathEffect(z.x, z.y)
                        );
                        this.game.zombiesKilled++;
                    }
                }
            }
            for (let i = tr.length - 1; i >= 0; i--) {
                this.game.zombies.splice(tr[i], 1);
            }
            this.game.checkAllClear();
        } else {
            const dx = this.tx - this.x;
            const dy = this.ty - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    collidesWith(z) {
        return false;
    }
}

// ==========================================
// 增强子弹类
// ==========================================
class PeaBullet {
    constructor(x, y, row) {
        this.x = x;
        this.y = y;
        this.row = row;
        this.speed = 5;
        this.damage = 20;
        this.radius = 5;
        this.slow = false;
        this.color = '#0f0';
        this.canHitBalloon = false;
        this.isButter = false;
        this.isSplash = false;
        this.isFire = false;
        this.isLobbed = false;
        this.vy = 0;
        this.isHoming = false;
        this.target = null;
    }

    update() {
        this.x += this.speed;
        if (this.isLobbed) {
            this.y += this.vy;
            this.vy += 0.15;
        }
        if (this.isHoming && this.target && this.target.health > 0) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0) {
                this.x += (dx / dist) * this.speed;
                this.y += (dy / dist) * this.speed;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        if (this.isFire) {
            ctx.fillStyle = 'rgba(255, 165, 0, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 3, 0, Math.PI * 2);
            ctx.fill();
        }
        if (this.isButter) {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 1, 0, Math.PI * 2);
        ctx.fill();
    }

    collidesWith(z) {
        if (
            z instanceof BalloonZombie &&
            z.hasBalloon &&
            !this.canHitBalloon
        ) {
            return false;
        }
        return (
            Math.sqrt((this.x - z.x) ** 2 + (this.y - z.y) ** 2) <
            (this.radius + 16)
        );
    }
}
// ==========================================
// 僵尸基类
// ==========================================
class Zombie {
    constructor(x, y, row, health = 200) {
        this.x = x;
        this.y = y;
        this.row = row;
        this.speed = 0.3;
        this.health = health;
        this.maxHealth = health;
        this.damage = 5;
        this.attackCooldown = 0;
        this.isEating = false;
        this.hitFlash = 0;
        this.slowed = false;
        this.slowTimer = 0;
        this.eatSoundTimer = 0;
        this.typeName = '普通僵尸';
        this.baseSpeed = this.speed;
        this.metalItem = false; // 是否持有金属道具（磁力菇可吸）
    }

    update(game) {
        if (this.hitFlash > 0) this.hitFlash--;
        if (this.slowed) {
            this.slowTimer--;
            if (this.slowTimer <= 0) {
                this.slowed = false;
                this.speed = this.baseSpeed;
            }
        }
        const spd = this.slowed ? this.speed * 0.4 : this.speed;
        const block = game.plants.find(p =>
            p.row === this.row &&
            (Math.abs(p.x - this.x) < 22 ||
             (p instanceof CobCannon && Math.abs(p.x + p.cellWidth - this.x) < 22)) &&
            p.health > 0 &&
            !p.invincible &&
            !(p instanceof FlowerPot) &&
            !(p instanceof Spikeweed) &&
            !(p instanceof Spikerock) &&
            !(p instanceof TangleKelp) &&
            !(p instanceof GraveBuster) &&
            !(p instanceof CoffeeBean)
        );
        // 如果没有非睡莲植物阻挡，检查是否有单独睡莲（无植物在上面的睡莲可以被吃）
        if (!block) {
            const lilyPadBlock = game.plants.find(p =>
                p.row === this.row &&
                Math.abs(p.x - this.x) < 22 &&
                p instanceof LilyPad &&
                p.health > 0 &&
                !game.plants.some(other => other !== p && other.row === p.row && other.col === p.col &&
                    !(other instanceof LilyPad) && !(other instanceof Pumpkin) && !(other instanceof FlowerPot))
            );
            if (lilyPadBlock) {
                this.isEating = true;
            } else {
                this.isEating = false;
                this.x -= spd;
            }
        } else {
            this.isEating = true;
        }
    }

    attackPlant(plants, game) {
        if (!this.isEating) return;
        this.attackCooldown--;
        if (this.attackCooldown > 0) return;

        // 优先攻击南瓜头（保护套），否则攻击未被保护的植物
        const t = plants.find(p =>
            p.row === this.row &&
            Math.abs(p.x - this.x) < 22 &&
            p.health > 0 &&
            !p.invincible &&
            !(p instanceof Spikeweed) &&
            !(p instanceof Spikerock) &&
            !(p instanceof TangleKelp) &&
            !(p instanceof GraveBuster) &&
            !(p instanceof CoffeeBean) &&
            (p instanceof Pumpkin || !p.isProtected) &&
            // 睡莲只有在没有其他非睡莲植物在上面时才可被攻击
            (!(p instanceof LilyPad) || !plants.some(other => other !== p && other.row === p.row && other.col === p.col &&
                !(other instanceof LilyPad) && !(other instanceof Pumpkin) && !(other instanceof FlowerPot) && other.health > 0)) &&
            // 花盆同理
            (!(p instanceof FlowerPot) || !plants.some(other => other !== p && other.row === p.row && other.col === p.col &&
                !(other instanceof LilyPad) && !(other instanceof Pumpkin) && !(other instanceof FlowerPot) && other.health > 0))
        );

        if (t) {
            t.health -= this.damage;

            // 魅惑菇效果：仅在不睡觉时生效
            if (t instanceof HypnoShroom && !t.activated && t.health <= 0 && !t.isSleeping) {
                t.activated = true;
                this.speed = -Math.abs(this.speed);
                this.typeName = '魅惑僵尸';
                this.isEating = false;
                const origUpdate = this.update.bind(this);
                this.update = function(g) {
                    this.x += 0.3;
                    for (let z of g.zombies) {
                        if (z !== this && z.row === this.row && Math.abs(z.x - this.x) < 25) {
                            z.health -= this.damage * 2;
                        }
                    }
                    if (this.x > g.canvas.width) this.health = 0;
                };
            }

            this.attackCooldown = 35;
            this.eatSoundTimer++;
            if (this.eatSoundTimer >= 3) {
                game.sound.play('zombie_eat');
                this.eatSoundTimer = 0;
            }
        }
    }

    draw(ctx, animTimer) {
        const fc = this.hitFlash > 0 && this.hitFlash % 2 === 0;
        const w = this.isEating ? 0 : Math.sin(animTimer * 0.08 + this.x) * 2.5;
        // 身体
        ctx.fillStyle = fc ? '#fff' : '#808080';
        ctx.fillRect(this.x - 10, this.y - 16 + w, 20, 38);
        // 头部
        ctx.fillStyle = fc ? '#fff' : '#90EE90';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 24 + w, 12, 0, Math.PI * 2);
        ctx.fill();
        // 头饰
        this.drawHeadgear(ctx, w, fc);
        // 眼睛
        ctx.fillStyle = '#f00';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 27 + w, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 27 + w, 2.5, 0, Math.PI * 2);
        ctx.fill();
        // 手臂
        ctx.fillStyle = fc ? '#fff' : '#808080';
        if (this.isEating) {
            const e = Math.sin(animTimer * 0.25) * 4;
            ctx.fillRect(this.x - 18, this.y - 12 + e, 8, 28);
            ctx.fillRect(this.x + 10, this.y - 12 - e, 8, 28);
        } else {
            const s = Math.sin(animTimer * 0.08 + this.x) * 8;
            ctx.fillRect(this.x - 18 + s * 0.2, this.y - 12, 7, 25);
            ctx.fillRect(this.x + 11 - s * 0.2, this.y - 12, 7, 25);
        }
        // 减速效果
        if (this.slowed) {
            ctx.fillStyle = 'rgba(135,206,235,0.3)';
            ctx.fillRect(this.x - 13, this.y - 30, 26, 50);
        }
        this.drawHealthBar(ctx);
    }

    drawHeadgear(ctx, w, fc) {}

    drawHealthBar(ctx) {
        const bw = 30;
        const bh = 4;
        const bx = this.x - bw / 2;
        const by = this.y - 40;
        ctx.fillStyle = '#f00';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#0f0';
        ctx.fillRect(bx, by, bw * (this.health / this.maxHealth), bh);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(bx, by, bw, bh);
    }
}

// ==========================================
// 路障僵尸（金属道具）
// ==========================================
class ConeZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 400);
        this.speed = 0.32;
        this.baseSpeed = this.speed;
        this.typeName = '路障僵尸';
        this.metalItem = true; // 路障可被磁力菇吸走
    }

    drawHeadgear(ctx, w, fc) {
        if (this.metalItem) {
            ctx.fillStyle = fc ? '#fff' : '#FF8C00';
            ctx.beginPath();
            ctx.moveTo(this.x - 9, this.y - 27 + w);
            ctx.lineTo(this.x, this.y - 42 + w);
            ctx.lineTo(this.x + 9, this.y - 27 + w);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#FF6600';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
}

// ==========================================
// 铁桶僵尸（金属道具）
// ==========================================
class BucketZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 700);
        this.speed = 0.22;
        this.baseSpeed = this.speed;
        this.typeName = '铁桶僵尸';
        this.metalItem = true;
    }

    drawHeadgear(ctx, w, fc) {
        if (this.metalItem) {
            ctx.fillStyle = fc ? '#fff' : '#808080';
            ctx.fillRect(this.x - 10, this.y - 40 + w, 20, 17);
            ctx.strokeStyle = '#606060';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(this.x - 10, this.y - 40 + w, 20, 17);
        }
    }
}

// ==========================================
// 旗帜僵尸
// ==========================================
class FlagZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 350);
        this.speed = 0.38;
        this.baseSpeed = this.speed;
        this.typeName = '旗帜僵尸';
        this.auraRange = 130;
    }

    update(game) {
        super.update(game);
        for (let z of game.zombies) {
            if (z !== this && Math.abs(z.x - this.x) < this.auraRange && z.row === this.row) {
                z.speed = Math.max(z.speed, 0.32);
            }
        }
    }

    draw(ctx, animTimer) {
        super.draw(ctx, animTimer);
        const w = this.isEating ? 0 : Math.sin(animTimer * 0.08 + this.x) * 2.5;
        ctx.fillStyle = '#F00';
        ctx.fillRect(this.x - 2, this.y - 52 + w, 18, 14);
        ctx.fillStyle = '#FFF';
        ctx.fillRect(this.x - 2, this.y - 52 + w, 3, 14);
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x + 7, this.y - 38 + w);
        ctx.lineTo(this.x + 7, this.y - 52 + w);
        ctx.stroke();
    }
}

// ==========================================
// 读报僵尸
// ==========================================
class NewspaperZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 300);
        this.speed = 0.3;
        this.baseSpeed = this.speed;
        this.typeName = '读报僵尸';
        this.hasNewspaper = true;
    }

    update(game) {
        if (this.hasNewspaper && this.health < this.maxHealth * 0.5) {
            this.hasNewspaper = false;
            this.speed = 0.7;
            this.baseSpeed = this.speed;
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        super.draw(ctx, animTimer);
        if (this.hasNewspaper) {
            ctx.fillStyle = '#f5f5dc';
            ctx.fillRect(this.x - 15, this.y - 20, 12, 16);
            ctx.fillStyle = '#333';
            ctx.font = '6px Arial';
            ctx.fillText('PVZ', this.x - 13, this.y - 8);
        }
    }
}

// ==========================================
// 橄榄球僵尸（金属道具）
// ==========================================
class FootballZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 900);
        this.speed = 0.45;
        this.baseSpeed = this.speed;
        this.typeName = '橄榄球僵尸';
        this.metalItem = true;
    }

    drawHeadgear(ctx, w, fc) {
        if (this.metalItem) {
            ctx.fillStyle = fc ? '#fff' : '#8B4513';
            ctx.beginPath();
            ctx.ellipse(this.x, this.y - 28 + w, 14, 16, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#5D3A1A';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#ccc';
            ctx.fillRect(this.x - 8, this.y - 32 + w, 16, 3);
        }
    }
}

// ==========================================
// 撑杆跳僵尸（跳过第一株植物）
// ==========================================
class PoleVaultZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 350);
        this.speed = 0.45;
        this.baseSpeed = this.speed;
        this.typeName = '撑杆跳僵尸';
        this.hasPole = true;
        this.jumping = false;
        this.jumpProgress = 0;
        this.jumpX = 0;
    }

    update(game) {
        if (this.hasPole && !this.jumping) {
            const block = game.plants.find(p =>
                p.row === this.row && Math.abs(p.x - this.x) < 40 &&
                p.health > 0 && !p.invincible &&
                !(p instanceof LilyPad) && !(p instanceof FlowerPot)
            );
            if (block) {
                this.jumping = true;
                this.jumpX = block.x + 60;
                this.jumpProgress = 0;
            }
        }
        if (this.jumping) {
            this.jumpProgress += 0.05;
            this.x += (this.jumpX - this.x) * 0.1;
            if (this.jumpProgress >= 1 || this.x >= this.jumpX) {
                this.jumping = false;
                this.hasPole = false;
                this.speed = 0.25;
                this.baseSpeed = 0.25;
            }
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(this.x - 10, this.y - 16, 20, 38);
        if (this.hasPole) {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x + 5, this.y - 40, 3, 40);
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 梯子僵尸（放梯子跨过植物）
// ==========================================
class LadderZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 500);
        this.speed = 0.3;
        this.baseSpeed = this.speed;
        this.typeName = '梯子僵尸';
        this.hasLadder = true;
        this.placingLadder = false;
        this.ladderTimer = 0;
    }

    update(game) {
        if (this.hasLadder && !this.placingLadder) {
            const block = game.plants.find(p =>
                p.row === this.row && Math.abs(p.x - this.x) < 30 &&
                p.health > 0 && !p.invincible &&
                !(p instanceof LilyPad) && !(p instanceof FlowerPot) &&
                !(p instanceof Spikeweed) && !(p instanceof Spikerock)
            );
            if (block) {
                this.placingLadder = true;
                this.ladderTimer = 60;
            }
        }
        if (this.placingLadder) {
            this.ladderTimer--;
            if (this.ladderTimer <= 0) {
                this.placingLadder = false;
                this.hasLadder = false;
                // 跳过当前植物继续前进
                this.x += 80;
            }
            return;
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        ctx.fillStyle = '#8B6914';
        ctx.fillRect(this.x - 10, this.y - 16, 20, 38);
        if (this.hasLadder) {
            ctx.fillStyle = '#CD853F';
            ctx.fillRect(this.x - 15, this.y - 10, 30, 4);
            ctx.fillRect(this.x - 15, this.y, 30, 4);
            // 梯子横杆
            for (let i = 0; i < 5; i++) {
                ctx.fillRect(this.x - 12 + i * 6, this.y - 10, 2, 10);
            }
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 钢铁门僵尸（高血量屏障）
// ==========================================
class ScreenDoorZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 650);
        this.speed = 0.22;
        this.baseSpeed = this.speed;
        this.typeName = '钢铁门僵尸';
        this.hasDoor = true;
        this.doorHealth = 400;
        this.maxDoorHealth = 400;
    }

    update(game) {
        if (this.hasDoor && this.doorHealth <= 0) {
            this.hasDoor = false;
        }
        super.update(game);
    }

    attackPlant(plants, game) {
        // 门受到的伤害由门承担
        super.attackPlant(plants, game);
    }

    draw(ctx, animTimer) {
        ctx.fillStyle = '#708090';
        ctx.fillRect(this.x - 10, this.y - 16, 20, 38);
        if (this.hasDoor) {
            ctx.fillStyle = '#A9A9A9';
            ctx.fillRect(this.x - 12, this.y - 22, 24, 44);
            ctx.strokeStyle = '#808080';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 12, this.y - 22, 24, 44);
            // 门上的横条
            for (let i = 0; i < 4; i++) {
                ctx.fillStyle = '#696969';
                ctx.fillRect(this.x - 10, this.y - 16 + i * 10, 20, 2);
            }
            // 门血量条
            if (this.doorHealth < this.maxDoorHealth) {
                const bw = 28, bh = 3;
                ctx.fillStyle = '#f00';
                ctx.fillRect(this.x - bw/2, this.y - 40, bw, bh);
                ctx.fillStyle = '#0f0';
                ctx.fillRect(this.x - bw/2, this.y - 40, bw * (this.doorHealth / this.maxDoorHealth), bh);
            }
        }
        super.draw(ctx, animTimer);
    }
}



// ==========================================
// 气球僵尸
// ==========================================
class BalloonZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 150);
        this.speed = 0.35;
        this.baseSpeed = this.speed;
        this.typeName = '气球僵尸';
        this.hasBalloon = true;
    }

    update(game) {
        if (this.hasBalloon && this.health < 50) {
            this.hasBalloon = false;
            this.speed = 0.2;
            this.baseSpeed = this.speed;
        }
        if (this.hasBalloon) {
            this.x -= this.speed;
            return;
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        if (this.hasBalloon) {
            const w = Math.sin(animTimer * 0.1 + this.x) * 2;
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            ctx.arc(this.x, this.y - 40 + w, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - 30 + w);
            ctx.lineTo(this.x, this.y - 15);
            ctx.stroke();
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 潜水僵尸（仅水路出现）
// ==========================================
class SnorkelZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 250);
        this.speed = 0.28;
        this.baseSpeed = this.speed;
        this.typeName = '潜水僵尸';
        this.isSubmerged = true;
    }

    update(game) {
        if (this.isSubmerged) {
            const block = game.plants.find(p =>
                p.row === this.row &&
                Math.abs(p.x - this.x) < 22 &&
                p.health > 0 &&
                !p.invincible &&
                !(p instanceof LilyPad) &&
                !(p instanceof TangleKelp) &&
                !(p instanceof SeaShroom)
            );
            if (block) {
                this.isSubmerged = false;
            } else {
                this.x -= this.speed;
                return;
            }
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        if (this.isSubmerged) {
            ctx.fillStyle = 'rgba(0,100,200,0.5)';
            ctx.fillRect(this.x - 8, this.y - 4, 16, 8);
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x + 2, this.y - 12, 3, 10);
        } else {
            super.draw(ctx, animTimer);
        }
    }
}

// ==========================================
// 海豚僵尸（跳跃第一株植物，高坚果阻挡）
// ==========================================
class DolphinZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 350);
        this.speed = 0.5;
        this.baseSpeed = this.speed;
        this.typeName = '海豚僵尸';
        this.canJump = true;
        this.hasDolphin = true;
    }

    update(game) {
        if (this.canJump && this.hasDolphin) {
            const firstPlant = game.plants.find(p =>
                p.row === this.row &&
                p.x > game.offsetX &&
                p.health > 0 &&
                !p.invincible &&
                !(p instanceof LilyPad) &&
                !(p instanceof TallNut) &&
                !(p instanceof Pumpkin)
            );
            if (firstPlant) {
                this.x = firstPlant.x + 25;
                this.hasDolphin = false;
                this.speed = 0.28;
                this.baseSpeed = this.speed;
                return;
            }
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        if (this.hasDolphin) {
            ctx.fillStyle = '#4682B4';
            ctx.beginPath();
            ctx.arc(this.x + 10, this.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(this.x + 14, this.y - 4, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 蹦蹦僵尸（金属弹跳器，高坚果阻挡）
// ==========================================
class PogoZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 350);
        this.speed = 0.4;
        this.baseSpeed = this.speed;
        this.typeName = '蹦蹦僵尸';
        this.canJump = true;
        this.metalItem = true; // 弹跳器可被磁力菇吸走
    }

    update(game) {
        if (this.canJump && this.metalItem) {
            const block = game.plants.find(p =>
                p.row === this.row &&
                Math.abs(p.x - this.x) < 30 &&
                p.health > 0 &&
                !p.invincible &&
                !(p instanceof TallNut) &&
                !(p instanceof Pumpkin)
            );
            if (block) {
                this.x -= 50;
                return;
            }
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        const bounce = this.metalItem ? Math.abs(Math.sin(animTimer * 0.15 + this.x * 0.1)) * 10 : 0;
        ctx.fillStyle = '#FF6347';
        ctx.fillRect(this.x - 8, this.y - 20 + bounce, 16, 30);
        if (this.metalItem) {
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(this.x - 4, this.y - 40 + bounce, 3, 20);
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 飞贼僵尸（偷取植物）
// ==========================================
class BungeeZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 200);
        this.speed = 0.5;
        this.baseSpeed = this.speed;
        this.typeName = '飞贼僵尸';
        this.targetCol = -1;
        this.targetRow = -1;
        this.hasStolen = false;
        this.descending = false;
        this.ropeY = -50;
    }

    update(game) {
        if (!this.descending) {
            this.x -= this.speed;
            if (this.x < game.offsetX + 6 * game.cellWidth) {
                this.descending = true;
                this.targetCol = Math.floor(Math.random() * game.cols);
                this.targetRow = Math.floor(Math.random() * game.rows);
            }
            return;
        }
        if (this.ropeY < 0) {
            this.ropeY += 2;
            return;
        }
        if (!this.hasStolen) {
            // 优先偷非平台植物，其次是南瓜，再是花盆，最后是睡莲
            // 玉米加农炮不可被飞贼窃取
            const targetX = game.offsetX + this.targetCol * game.cellWidth + game.cellWidth / 2;
            const targetY = game.offsetY + this.targetRow * game.cellHeight + game.cellHeight / 2;
            const plantsHere = game.plants.filter(p => p.row === this.targetRow && p.col === this.targetCol &&
                !(p instanceof CobCannon)); // 跳过玉米加农炮
            let target = plantsHere.find(p => !(p instanceof Pumpkin) && !(p instanceof LilyPad) && !(p instanceof FlowerPot) && !p.invincible);
            if (!target) target = plantsHere.find(p => p instanceof Pumpkin);
            if (!target) target = plantsHere.find(p => p instanceof FlowerPot);
            if (!target) target = plantsHere.find(p => p instanceof LilyPad);
            if (target) {
                target.health = 0;
                game.effects.push(new DeathEffect(target.x, target.y));
                game.plants = game.plants.filter(p => p !== target);
                this.hasStolen = true;
            }
            this.ropeY -= 2;
            setTimeout(() => { this.health = 0; }, 1500);
        }
    }

    draw(ctx, animTimer) {
        if (!this.descending) {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(this.x - 8, this.y - 30, 16, 20);
            ctx.fillStyle = '#FFF';
            ctx.fillRect(this.x + 6, this.y - 50, 2, 20);
        } else {
            ctx.fillStyle = '#FF4500';
            ctx.fillRect(this.x - 8, this.y - 30 + this.ropeY, 16, 20);
        }
        super.draw(ctx, animTimer);
    }
}


// ==========================================
// 舞王僵尸（召唤伴舞僵尸）
// ==========================================
class DancerZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 400);
        this.speed = 0.25;
        this.baseSpeed = this.speed;
        this.typeName = '舞王僵尸';
        this.danceTimer = 0;
        this.danceInterval = 300; // 每5秒召唤一次伴舞
        this.backupSpawned = 0;
        this.maxBackups = 4;
    }

    update(game) {
        super.update(game);
        this.danceTimer++;
        // 首次召唤：出场后2秒召唤
        if (this.danceTimer >= 120 && this.backupSpawned === 0) {
            this.spawnBackup(game);
        }
        // 后续周期性召唤
        if (this.danceTimer >= this.danceInterval && this.backupSpawned < this.maxBackups) {
            this.danceTimer = 0;
            this.spawnBackup(game);
        }
    }

    spawnBackup(game) {
        const backupRow = this.row;
        const backupX = this.x - 30 - Math.random() * 40;
        const backupY = game.offsetY + backupRow * game.cellHeight + game.cellHeight / 2;
        const backup = new Zombie(backupX, backupY, backupRow, 150);
        backup.speed = 0.35;
        backup.baseSpeed = 0.35;
        backup.typeName = '伴舞僵尸';
        game.zombies.push(backup);
        this.backupSpawned++;
        // 同时在上方或下方也召唤一个（如行数允许）
        const altRow = backupRow > 0 ? backupRow - 1 : backupRow + 1;
        if (altRow >= 0 && altRow < game.rows && this.backupSpawned < this.maxBackups) {
            const altY = game.offsetY + altRow * game.cellHeight + game.cellHeight / 2;
            const altBackup = new Zombie(backupX - 10, altY, altRow, 150);
            altBackup.speed = 0.35;
            altBackup.baseSpeed = 0.35;
            altBackup.typeName = '伴舞僵尸';
            game.zombies.push(altBackup);
            this.backupSpawned++;
        }
    }

    draw(ctx, animTimer) {
        ctx.fillStyle = '#FF1493';
        ctx.fillRect(this.x - 12, this.y - 20, 24, 40);
        ctx.fillStyle = '#8B008B';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 24, 12, 0, Math.PI * 2);
        ctx.fill();
        // 舞王标志：闪亮星光
        const sparkle = Math.sin(animTimer * 0.2 + this.x) * 3;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x + sparkle, this.y - 30, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x - sparkle, this.y - 28, 3, 0, Math.PI * 2);
        ctx.fill();
        super.draw(ctx, animTimer);
    }
}


// ==========================================
// 投篮车僵尸
// ==========================================
class CatapultZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 600);
        this.speed = 0.2;
        this.baseSpeed = this.speed;
        this.typeName = '投篮车僵尸';
        this.throwTimer = 0;
        this.ballX = -100;
        this.ballY = -100;
        this.ballTargetX = 0;
        this.ballTargetY = 0;
    }

    update(game) {
        super.update(game);
        this.throwTimer++;
        if (this.throwTimer >= 200 && this.ballX === -100) {
            this.throwTimer = 0;
            // 只索敌同行最右侧（最前方）的植物
            const targetPlant = game.plants.find(
                p => p.row === this.row && p.x > game.offsetX && p.x < this.x &&
                !(p instanceof Spikeweed) && !(p instanceof Spikerock) && !(p instanceof LilyPad) && !(p instanceof FlowerPot)
            );
            // 如果同行没有普通植物，再找同行最右侧的植物（包括花盆睡莲）
            const altTarget = !targetPlant ? game.plants.find(
                p => p.row === this.row && p.x > game.offsetX && p.x < this.x
            ) : null;
            const finalTarget = targetPlant || altTarget;
            if (finalTarget) {
                this.ballTargetX = finalTarget.x;
                this.ballTargetY = finalTarget.y;
                this.ballX = this.x;
                this.ballY = this.y - 20;
            }
        }
        if (this.ballX !== -100) {
            const dx = this.ballTargetX - this.ballX;
            const dy = this.ballTargetY - this.ballY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 10) {
                for (let p of game.plants) {
                    if (Math.abs(p.x - this.ballTargetX) < 40 && Math.abs(p.y - this.ballTargetY) < 40) {
                        p.health -= 50;
                    }
                }
                this.ballX = -100;
                this.ballY = -100;
            } else {
                this.ballX += (dx / dist) * 4;
                this.ballY += (dy / dist) * 4;
            }
        }
    }

    draw(ctx, animTimer) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x - 14, this.y - 20, 28, 40);
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 10, this.y + 22, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y + 22, 8, 0, Math.PI * 2);
        ctx.fill();
        if (this.ballX !== -100) {
            ctx.fillStyle = '#FF8C00';
            ctx.beginPath();
            ctx.arc(this.ballX, this.ballY, 8, 0, Math.PI * 2);
            ctx.fill();
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 矿工僵尸（地下绕后，金属矿镐）
// ==========================================
class MinerZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 400);
        this.speed = 0.25;
        this.baseSpeed = this.speed;
        this.typeName = '矿工僵尸';
        this.isUnderground = true;
        this.metalItem = true; // 矿镐可被磁力菇吸走
        this.emergeX = game.offsetX + Math.random() * 3 * game.cellWidth;
    }

    update(game) {
        if (this.isUnderground) {
            this.x -= this.speed;
            if (this.x <= game.offsetX + 4 * game.cellWidth) {
                this.isUnderground = false;
                this.row = Math.floor(Math.random() * game.rows);
                this.y = game.offsetY + this.row * game.cellHeight + game.cellHeight / 2;
            }
            return;
        }
        super.update(game);
    }

    draw(ctx, animTimer) {
        if (this.isUnderground) {
            ctx.fillStyle = 'rgba(139, 90, 43, 0.4)';
            ctx.fillRect(this.x - 8, this.y - 2, 16, 4);
            if (this.metalItem) {
                ctx.fillStyle = '#808080';
                ctx.fillRect(this.x - 2, this.y - 16, 4, 14);
            }
            return;
        }
        ctx.fillStyle = '#8B5A2B';
        ctx.fillRect(this.x - 12, this.y - 18, 24, 40);
        if (this.metalItem) {
            ctx.fillStyle = '#808080';
            ctx.fillRect(this.x - 2, this.y - 28, 4, 12);
        }
        super.draw(ctx, animTimer);
    }
}

// ==========================================
// 巨人僵尸
// ==========================================
class GargantuarZombie extends Zombie {
    constructor(x, y, row) {
        super(x, y, row, 2000);
        this.speed = 0.2;
        this.baseSpeed = this.speed;
        this.typeName = '巨人僵尸';
        this.throwTimer = 0;
        this.throwing = false;
    }

    update(game) {
        super.update(game);
        this.throwTimer++;
        if (this.throwTimer >= 300) {
            this.throwTimer = 0;
            this.throwing = true;
            const impRow = Math.max(0, Math.min(game.rows - 1, this.row + Math.floor(Math.random() * 3) - 1));
            const imp = new Zombie(
                this.x - 30,
                game.offsetY + impRow * game.cellHeight + game.cellHeight / 2,
                impRow,
                100
            );
            imp.speed = 0.5;
            imp.baseSpeed = 0.5;
            imp.typeName = '小鬼僵尸';
            game.zombies.push(imp);
            game.zombiesSpawned++;
            // 碾压前方植物
            for (let i = game.plants.length - 1; i >= 0; i--) {
                const p = game.plants[i];
                if (p.row === this.row && Math.abs(p.x - this.x) < 40) {
                    p.health = 0;
                    game.effects.push(new DeathEffect(p.x, p.y));
                    game.plants.splice(i, 1);
                }
            }
        }
    }

    draw(ctx, animTimer) {
        super.draw(ctx, animTimer);
        ctx.fillStyle = '#555';
        ctx.fillRect(this.x - 14, this.y - 22, 32, 54);
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - 10, this.y - 30, 8, 12);
        if (this.throwing) {
            ctx.fillStyle = '#FF0000';
            ctx.beginPath();
            ctx.arc(this.x - 20, this.y - 25, 5, 0, Math.PI * 2);
            ctx.fill();
            setTimeout(() => { this.throwing = false; }, 500);
        }
    }
}

// ==========================================
// 游戏主类
// ==========================================
class Game {
    constructor(world, level, selectedPlants = null) {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 900;
        this.canvas.height = 600;

        this.currentWorld = world;
        this.currentLevel = level;
        this.levelConfig = getLevelConfig(world, level);

        this.rows = this.levelConfig.hasWater ? 6 : 5;
        this.cols = 9;
        this.cellWidth = 100;
        this.cellHeight = this.levelConfig.hasWater ? 80 : 100;
        this.offsetX = 250;
        this.offsetY = this.levelConfig.hasWater ? 60 : 50;
        this.defeatLine = this.offsetX - 40;

        this.sun = this.levelConfig.sunAmount;
        this.selectedPlant = null;
        this.plants = [];
        this.zombies = [];
        this.bullets = [];
        this.effects = [];
        this.sunDrops = [];
        this.lawnMowers = [];
        this.craters = [];
        this.graves = [];
        this.fogClearZones = [];

        this.gameLoopId = null;
        this.lastSpawnTime = 0;
        this.lastSunDropTime = 0;
        this.frameCount = 0;

        this.gameSpeed = 1;
        this.speedBtn = null;

        this.zombiesToKill = this.levelConfig.zombiesRequired;
        this.zombiesKilled = 0;
        this.zombiesSpawned = 0;
        this.maxZombies = this.levelConfig.zombiesRequired * 2;
        this.currentWave = 1;
        this.totalWaves = this.levelConfig.waves;
        this.allZombiesSpawned = false;

        this.isPaused = false;
        this.gameEnded = false;
        this.gameStartTime = Date.now();
        this.plantsPlanted = 0;
        this.animationTimer = 0;

        this.sound = sound;
        this.coinManager = new CoinManager();
        this.cooldownManager = new CooldownManager();
        this.shovelMode = false;
        this.aimingCannon = null;
        this._lastPlantedType = null;

        this.longPressTimer = null;
        this.longPressDuration = 500;
        this.isLongPress = false;
        this.longPressTarget = null;

        this.lastFrameTime = performance.now();

        this.selectedPlants = selectedPlants || [
            'peaShooter', 'sunflower', 'wallNut', 'puffShroom',
            'snowPea', 'cherryBomb', 'repeater', 'potatoMine'
        ];
        this.maxSlots = 8;

        // 初始化小推车
        for (let r = 0; r < this.rows; r++) {
            this.lawnMowers.push(
                new LawnMower(r, this.offsetX - 25, this.offsetY + r * this.cellHeight + this.cellHeight / 2)
            );
        }

        // 夜间墓地生成墓碑（右方1-4列）
        if (this.levelConfig.background === 'night') {
            for (let i = 0; i < 5; i++) {
                const col = 5 + Math.floor(Math.random() * 4);
                const row = Math.floor(Math.random() * this.rows);
                this.graves.push({
                    x: this.offsetX + col * this.cellWidth + this.cellWidth / 2,
                    y: this.offsetY + row * this.cellHeight + this.cellHeight / 2
                });
            }
        }

        // 迷雾标记
        this.fogOfWar = (this.levelConfig.background === 'fog');
        this.fogClearTimer = 0;

        // 屋顶开局后三列花盆
        if (this.levelConfig.background === 'roof') {
            for (let r = 0; r < this.rows; r++) {
                for (let c = 6; c < 9; c++) {
                    const px = this.offsetX + c * this.cellWidth + this.cellWidth / 2;
                    const py = this.offsetY + r * this.cellHeight + this.cellHeight / 2;
                    this.plants.push(new FlowerPot(px, py, r, c));
                }
            }
        }

        // 泳池开局中间两行各两个睡莲
        if (this.levelConfig.hasWater) {
            for (let r = 2; r <= 3; r++) {
                for (let c = 2; c <= 3; c++) {
                    const px = this.offsetX + c * this.cellWidth + this.cellWidth / 2;
                    const py = this.offsetY + r * this.cellHeight + this.cellHeight / 2;
                    this.plants.push(new LilyPad(px, py, r, c));
                }
            }
        }

        this.initDOMElements();
        this.init();
    }

    initDOMElements() {
        this.pauseBtn = document.getElementById('pauseBtn');
        this.pauseOverlay = document.getElementById('pauseOverlay');
        this.resumeBtn = document.getElementById('resumeBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.backToMenuBtn = document.getElementById('backToMenuBtn');
        this.gameOverOverlay = document.getElementById('gameOverOverlay');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.nextLevelBtn = document.getElementById('nextLevelBtn');
        this.shareBtn = document.getElementById('shareBtn');
        this.reviveBtn = document.getElementById('reviveBtn');
        this.coinDisplay = document.getElementById('coinDisplay');
        this.shovelBtn = document.getElementById('shovelBtn');
        this.restoreMowerBtn2 = document.getElementById('restoreMowerBtn2');
        this.zombieTooltip = document.getElementById('zombieTooltip');
        this.speedBtn = document.getElementById('speedBtn');
        this.backToLevelSelectBtn = document.getElementById('backToLevelSelectBtn');
        this.backToWorldBtn2 = document.getElementById('backToWorldBtn2');
    }

    init() {
        document.getElementById('levelName').textContent =
            `${this.currentWorld}-${this.currentLevel} ${this.levelConfig.name}`;
        document.getElementById('waveInfo').textContent = `波次: ${this.currentWave}/${this.totalWaves}`;
        document.getElementById('zombieRemaining').textContent = `场上: 0`;
        this.updateCoinDisplay();

        // 动态生成植物卡片
        const plantSelector = document.getElementById('plant-selector');
        plantSelector.innerHTML = '';
        const displayPlants = this.selectedPlants.slice(0, this.maxSlots);
        for (let plantKey of displayPlants) {
            const plantData = PLANT_INFO[plantKey];
            if (!plantData) continue;
            const card = document.createElement('div');
            card.className = 'plant-card';
            card.dataset.plant = plantKey;
            card.innerHTML = `
                <div class="plant-icon">${plantData.icon}</div>
                <div class="plant-name">${plantData.name}</div>
                <div class="plant-cost">☀️${plantData.cost}</div>
                <div class="cooldown-overlay"></div>
            `;
            card.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectPlant(plantKey);
            });
            plantSelector.appendChild(card);
        }

        this.canvas.addEventListener('click', e => this.onCanvasClick(e));
        this.canvas.addEventListener('contextmenu', e => {
            e.preventDefault();
            this.onCanvasRightClick(e);
        });
        this.canvas.addEventListener('mousedown', e => {
            if (e.button === 0) this.onMouseDown(e);
        });
        this.canvas.addEventListener('mouseup', () => this.onMouseUp());
        this.canvas.addEventListener('mousemove', e => this.onMouseMove(e));

        this.initUIEvents();

        document.getElementById('prep-screen').style.display = 'none';
        document.getElementById('game-screen').style.display = 'block';

        this.sound.init();
        setTimeout(() => this.sound.playBGM(), 500);
        this.start();
    }

    initUIEvents() {
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.backToMenuBtn.addEventListener('click', () => this.backToMenu());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.nextLevelBtn.addEventListener('click', () => this.nextLevel());
        this.shareBtn.addEventListener('click', () => this.shareResult());

        this.shovelBtn.addEventListener('click', () => {
            this.shovelMode = !this.shovelMode;
            this.aimingCannon = null;
            this.shovelBtn.classList.toggle('active', this.shovelMode);
            this.canvas.classList.toggle('shoveling', this.shovelMode);
            if (this.shovelMode) {
                this.selectedPlant = null;
                document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
            }
        });

        this.restoreMowerBtn2.addEventListener('click', () => this.restoreMower());

        if (this.speedBtn) {
            this.speedBtn.addEventListener('click', () => {
                this.gameSpeed = this.gameSpeed >= 3 ? 1 : this.gameSpeed + 1;
                this.speedBtn.textContent = `⚡ ${this.gameSpeed}x`;
                this.speedBtn.classList.remove('speed2x', 'speed3x');
                if (this.gameSpeed === 2) this.speedBtn.classList.add('speed2x');
                if (this.gameSpeed === 3) this.speedBtn.classList.add('speed3x');
            });
        }

        if (this.backToLevelSelectBtn) {
            this.backToLevelSelectBtn.addEventListener('click', () => {
                this.cleanup();
                document.getElementById('game-screen').style.display = 'none';
                document.getElementById('gameOverOverlay').style.display = 'none';
                document.getElementById('level-select').style.display = 'flex';
                showLevelSelect(this.currentWorld);
            });
        }

        if (this.backToWorldBtn2) {
            this.backToWorldBtn2.addEventListener('click', () => {
                this.cleanup();
                document.getElementById('game-screen').style.display = 'none';
                document.getElementById('gameOverOverlay').style.display = 'none';
                document.getElementById('world-select').style.display = 'flex';
                initWorldSelect();
            });
        }

        const muteBtn = document.getElementById('muteBtn');
        let muteLongPress = false;
        muteBtn.addEventListener('mousedown', () => {
            muteLongPress = false;
            setTimeout(() => { muteLongPress = true; this.sound.switchBGM(); }, 600);
        });
        muteBtn.addEventListener('mouseup', () => {
            if (!muteLongPress) {
                const m = this.sound.toggleMute();
                muteBtn.textContent = m ? '🔇' : '🔊';
                muteBtn.classList.toggle('muted', m);
            }
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' || e.key === ' ') {
                e.preventDefault();
                if (this.gameEnded) this.restartGame();
                else this.togglePause();
            }
            if (e.key === 's' || e.key === 'S') {
                this.shovelMode = !this.shovelMode;
                this.aimingCannon = null;
                this.shovelBtn.classList.toggle('active', this.shovelMode);
                this.canvas.classList.toggle('shoveling', this.shovelMode);
            }
        });
    }

    // ========== 鼠标事件 ==========
    onCanvasClick(e) {
        if (this.gameEnded || this.isPaused) return;
        const pos = this.getMousePos(e);

        // 铲子模式
        if (this.shovelMode) { this.shovelPlant(pos.x, pos.y); return; }

        // 收集阳光
        for (let i = this.sunDrops.length - 1; i >= 0; i--) {
            const d = this.sunDrops[i];
            if (d.isCollectable() && Math.sqrt((pos.x - d.x) ** 2 + (pos.y - d.y) ** 2) < 20) {
                this.sun += 25;
                this.updateSunDisplay();
                this.sunDrops.splice(i, 1);
                this.sound.play('collect_sun');
                return;
            }
        }

        // 玉米加农炮瞄准模式
        if (this.aimingCannon) {
            const cannon = this.aimingCannon;
            const cannonCol = cannon.col;
            const cannonRow = cannon.row;
            const clickedCol = Math.floor((pos.x - this.offsetX) / this.cellWidth);
            const clickedRow = Math.floor((pos.y - this.offsetY) / this.cellHeight);
            // 点击自身占位格：取消瞄准
            if ((clickedRow === cannonRow && clickedCol === cannonCol) ||
                (clickedRow === cannonRow && clickedCol === cannon.col2)) {
                cannon.cancelAim();
                this.aimingCannon = null;
                document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
                return;
            }
            // 点击其他格：设置瞄准目标并发射
            cannon.setTarget(pos.x, pos.y);
            cannon.fire(this);
            this.aimingCannon = null;
            document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
            return;
        }

        // 检查是否点击了玉米加农炮（进入瞄准模式）—— 无需选中cobCannon卡片也能触发
        const col = Math.floor((pos.x - this.offsetX) / this.cellWidth);
        const row = Math.floor((pos.y - this.offsetY) / this.cellHeight);
        const clickedCannon = this.plants.find(p =>
            p instanceof CobCannon && p.ready &&
            p.row === row && (p.col === col || p.col2 === col)
        );
        if (clickedCannon) {
            this.aimingCannon = clickedCannon;
            clickedCannon.aiming = true;
            this.selectedPlant = null;
            document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
            return;
        }

        // 如果用cobCannon卡片选中了，再点击场上种植新的加农炮
        if (this.selectedPlant === 'cobCannon' && this.cooldownManager.isReady('cobCannon')) {
            // （点击空地会走placePlant种植逻辑）
        }

        // 种植植物
        if (this.selectedPlant && this.cooldownManager.isReady(this.selectedPlant)) {
            if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
                this.placePlant(row, col);
            }
        }
    }

    onCanvasRightClick(e) { if (this.gameEnded || this.isPaused) return; const pos = this.getMousePos(e); this.shovelPlant(pos.x, pos.y); }
    onMouseDown(e) { if (this.gameEnded || this.isPaused) return; const pos = this.getMousePos(e); const z = this.findZombieAt(pos.x, pos.y); if (z) { this.longPressTarget = z; this.longPressTimer = setTimeout(() => { this.isLongPress = true; this.showZombieTooltip(z, pos.x, pos.y); }, this.longPressDuration); } }
    onMouseMove(e) { if (!this.longPressTimer || !this.longPressTarget) return; const pos = this.getMousePos(e); if (Math.sqrt((pos.x - this.longPressTarget.x) ** 2 + (pos.y - this.longPressTarget.y) ** 2) > 20) { clearTimeout(this.longPressTimer); this.longPressTimer = null; this.longPressTarget = null; } }
    onMouseUp() { if (this.longPressTimer) { clearTimeout(this.longPressTimer); this.longPressTimer = null; } if (this.isLongPress) { this.hideZombieTooltip(); this.isLongPress = false; this.longPressTarget = null; } }

    getMousePos(e) { const r = this.canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * (this.canvas.width / r.width), y: (e.clientY - r.top) * (this.canvas.height / r.height) }; }
    findZombieAt(x, y) { for (let z of this.zombies) if (Math.sqrt((x - z.x) ** 2 + (y - z.y) ** 2) < 25) return z; return null; }
    findPlantAt(x, y) { for (let p of this.plants) if (Math.sqrt((x - p.x) ** 2 + (y - p.y) ** 2) < 25) return p; return null; }

    shovelPlant(x, y) { const plant = this.findPlantAt(x, y); if (plant) { this.plants = this.plants.filter(p => p !== plant); this.effects.push(new DeathEffect(plant.x, plant.y)); this.sound.play('shovel'); this.shovelMode = false; this.aimingCannon = null; this.shovelBtn.classList.remove('active'); this.canvas.classList.remove('shoveling'); } }
    showZombieTooltip(z, x, y) { this.zombieTooltip.style.display = 'block'; this.zombieTooltip.style.left = Math.min(x + 15, this.canvas.width - 120) + 'px'; this.zombieTooltip.style.top = Math.max(y - 60, 10) + 'px'; document.getElementById('tooltipName').textContent = z.typeName; document.getElementById('tooltipHealth').textContent = Math.max(0, Math.floor(z.health)); document.getElementById('tooltipSpeed').textContent = z.speed.toFixed(2); document.getElementById('tooltipDamage').textContent = z.damage; }
    hideZombieTooltip() { this.zombieTooltip.style.display = 'none'; }

    togglePause() { if (!this.gameEnded) this.isPaused ? this.resumeGame() : this.pauseGame(); }
    pauseGame() { this.isPaused = true; this.pauseOverlay.style.display = 'flex'; this.pauseBtn.textContent = '▶️ 继续'; }
    resumeGame() { this.isPaused = false; this.pauseOverlay.style.display = 'none'; this.pauseBtn.textContent = '⏸️ 暂停'; }
    backToMenu() { this.cleanup(); document.getElementById('game-screen').style.display = 'none'; document.getElementById('level-select').style.display = 'flex'; window.currentGame = null; }

    start() { this.gameStartTime = Date.now(); this.lastFrameTime = performance.now(); this.lastSpawnTime = performance.now(); this.lastSunDropTime = performance.now(); this.gameLoop(); }

    gameLoop() {
        if (!this.gameEnded && !this.isPaused) {
            const now = performance.now();
            this.lastFrameTime = now;

            if (!this.allZombiesSpawned) {
                if (now - this.lastSpawnTime >= this.levelConfig.spawnInterval / this.gameSpeed && this.zombies.length < 8) {
                    this.lastSpawnTime = now;
                    this.spawnZombie();
                    if (this.zombiesSpawned >= this.maxZombies) this.allZombiesSpawned = true;
                }
            }

            if (this.levelConfig.skySun !== false && now - this.lastSunDropTime >= (8000 + Math.random() * 4000) / this.gameSpeed) {
                this.lastSunDropTime = now;
                this.spawnSunDrop();
            }

            if (this.fogClearTimer > 0) this.fogClearTimer--;

            const updates = Math.max(1, Math.round(this.gameSpeed));
            for (let u = 0; u < updates; u++) this._singleUpdate();
        }
        this.draw();
        this.gameLoopId = requestAnimationFrame(() => this.gameLoop());
    }

    selectPlant(type) {
        if (!this.cooldownManager.isReady(type)) return;
        this.shovelMode = false;
        this.aimingCannon = null;
        this.shovelBtn.classList.remove('active');
        this.canvas.classList.remove('shoveling');
        document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
        const card = document.querySelector(`[data-plant="${type}"]`);
        if (card) { card.classList.add('selected'); this.selectedPlant = type; }
    }

    placePlant(row, col) {
        // 获取同格子的植物
        const plantsHere = this.plants.filter(p => p.row === row && p.col === col);

        // 花盆只能种在靠近小推车的列（列0-2）
        if (this.selectedPlant === 'flowerPot' && col > 2) return;

        // 南瓜头特殊处理：允许重叠
        if (this.selectedPlant === 'pumpkin') {
            if (plantsHere.some(p => p instanceof Pumpkin)) return;
        } else if (this.selectedPlant !== 'coffeeBean' && this.selectedPlant !== 'graveBuster') {
            const blocker = plantsHere.find(p =>
                !(p instanceof Pumpkin) && !(p instanceof LilyPad) && !(p instanceof FlowerPot)
            );
            if (blocker) return;
        }

        // 玉米加农炮占两格检查
        if (this.selectedPlant === 'cobCannon') {
            if (col + 1 >= this.cols) return;
            const rightPlants = this.plants.filter(p => p.row === row && p.col === col + 1);
            const rightBlocker = rightPlants.find(p =>
                !(p instanceof Pumpkin) && !(p instanceof LilyPad) && !(p instanceof FlowerPot)
            );
            if (rightBlocker) return;
            // 如果当前格是水路，右格也需要有睡莲
            const isRightWaterRow = this.levelConfig.hasWater && row >= 2 && row <= 3;
            if (isRightWaterRow) {
                if (!this.plants.some(p => p instanceof LilyPad && p.row === row && p.col === col + 1)) return;
            }
            // 如果是屋顶，右格也需要有花盆
            if (this.levelConfig.background === 'roof' && this.selectedPlant !== 'flowerPot') {
                if (!this.plants.some(p => p instanceof FlowerPot && p.row === row && p.col === col + 1)) return;
            }
        }

        // 检查弹坑和墓碑
        for (let crater of this.craters) {
            if (Math.floor((crater.x - this.offsetX) / this.cellWidth) === col &&
                Math.floor((crater.y - this.offsetY) / this.cellHeight) === row) return;
        }
        for (let grave of this.graves) {
            if (Math.floor((grave.x - this.offsetX) / this.cellWidth) === col &&
                Math.floor((grave.y - this.offsetY) / this.cellHeight) === row) return;
        }

        const gx = this.offsetX + col * this.cellWidth + this.cellWidth / 2;
        const gy = this.offsetY + row * this.cellHeight + this.cellHeight / 2;

        // 水路/屋顶检查
        const isWaterRow = this.levelConfig.hasWater && row >= 2 && row <= 3;
        const isWaterPlant = ['lilyPad', 'tangleKelp', 'seaShroom', 'cattail'].includes(this.selectedPlant);
        if (isWaterRow && !isWaterPlant) {
            if (!this.plants.some(p => p instanceof LilyPad && p.row === row && p.col === col)) return;
        }
        if (this.levelConfig.background === 'roof' && this.selectedPlant !== 'flowerPot' && this.selectedPlant !== 'coffeeBean') {
            if (!this.plants.some(p => p instanceof FlowerPot && p.row === row && p.col === col)) return;
        }

        // 水生植物限制
        if (isWaterPlant && (!this.levelConfig.hasWater || row < 2 || row > 3)) return;

        // 海蘑菇不可与睡莲/南瓜叠种
        if (this.selectedPlant === 'seaShroom') {
            if (plantsHere.some(p => p instanceof LilyPad || p instanceof Pumpkin)) return;
        }

        // 猫尾草不可叠种
        if (this.selectedPlant === 'cattail') {
            if (plantsHere.some(p => !(p instanceof Pumpkin) && !(p instanceof LilyPad) && !(p instanceof FlowerPot))) return;
        }

        // 咖啡豆必须种在蘑菇上
        if (this.selectedPlant === 'coffeeBean') {
            const hasMushroom = plantsHere.some(p =>
                p instanceof PuffShroom || p instanceof ScaredyShroom || p instanceof FumeShroom ||
                p instanceof SunShroom || p instanceof IceShroom || p instanceof HypnoShroom ||
                p instanceof DoomShroom || p instanceof MagnetShroom || p instanceof GloomShroom ||
                p instanceof GoldMagnet || p instanceof SeaShroom
            );
            if (!hasMushroom) return;
        }

        let plant = null, cost = 0;
        switch (this.selectedPlant) {
            case 'peaShooter': if (this.sun >= 100) { plant = new PeaShooter(gx, gy, row, col); cost = 100; } break;
            case 'sunflower': if (this.sun >= 50) { plant = new Sunflower(gx, gy, row, col); cost = 50; } break;
            case 'cherryBomb': if (this.sun >= 150) { plant = new CherryBomb(gx, gy, row, col); cost = 150; } break;
            case 'wallNut': if (this.sun >= 50) { plant = new WallNut(gx, gy, row, col); cost = 50; } break;
            case 'potatoMine': if (this.sun >= 25) { plant = new PotatoMine(gx, gy, row, col); cost = 25; } break;
            case 'snowPea': if (this.sun >= 175) { plant = new SnowPea(gx, gy, row, col); cost = 175; } break;
            case 'chomper': if (this.sun >= 150) { plant = new Chomper(gx, gy, row, col); cost = 150; } break;
            case 'repeater': if (this.sun >= 200) { plant = new Repeater(gx, gy, row, col); cost = 200; } break;
            case 'puffShroom': if (this.sun >= 0) { plant = new PuffShroom(gx, gy, row, col); cost = 0; } break;
            case 'sunShroom': if (this.sun >= 25) { plant = new SunShroom(gx, gy, row, col); cost = 25; } break;
            case 'fumeShroom': if (this.sun >= 75) { plant = new FumeShroom(gx, gy, row, col); cost = 75; } break;
            case 'graveBuster': if (this.sun >= 75) { plant = new GraveBuster(gx, gy, row, col); cost = 75; } break;
            case 'hypnoShroom': if (this.sun >= 75) { plant = new HypnoShroom(gx, gy, row, col); cost = 75; } break;
            case 'scaredyShroom': if (this.sun >= 25) { plant = new ScaredyShroom(gx, gy, row, col); cost = 25; } break;
            case 'iceShroom': if (this.sun >= 75) { plant = new IceShroom(gx, gy, row, col); cost = 75; } break;
            case 'doomShroom': if (this.sun >= 125) { plant = new DoomShroom(gx, gy, row, col); cost = 125; } break;
            case 'lilyPad': if (this.sun >= 25) { plant = new LilyPad(gx, gy, row, col); cost = 25; } break;
            case 'squash': if (this.sun >= 50) { plant = new Squash(gx, gy, row, col); cost = 50; } break;
            case 'threepeater': if (this.sun >= 325) { plant = new Threepeater(gx, gy, row, col); cost = 325; } break;
            case 'tangleKelp': if (this.sun >= 25) { plant = new TangleKelp(gx, gy, row, col); cost = 25; } break;
            case 'jalapeno': if (this.sun >= 125) { plant = new Jalapeno(gx, gy, row, col); cost = 125; } break;
            case 'spikeweed': if (this.sun >= 100) { plant = new Spikeweed(gx, gy, row, col); cost = 100; } break;
            case 'torchwood': if (this.sun >= 175) { plant = new Torchwood(gx, gy, row, col); cost = 175; } break;
            case 'tallNut': if (this.sun >= 125) { plant = new TallNut(gx, gy, row, col); cost = 125; } break;
            case 'seaShroom': if (this.sun >= 0) { plant = new SeaShroom(gx, gy, row, col); cost = 0; } break;
            case 'plantern': if (this.sun >= 25) { plant = new Plantern(gx, gy, row, col); cost = 25; } break;
            case 'cactus': if (this.sun >= 125) { plant = new Cactus(gx, gy, row, col); cost = 125; } break;
            case 'blover': if (this.sun >= 100) { plant = new Blover(gx, gy, row, col); cost = 100; } break;
            case 'splitPea': if (this.sun >= 125) { plant = new SplitPea(gx, gy, row, col); cost = 125; } break;
            case 'starfruit': if (this.sun >= 125) { plant = new Starfruit(gx, gy, row, col); cost = 125; } break;
            case 'pumpkin': if (this.sun >= 125) { plant = new Pumpkin(gx, gy, row, col); cost = 125; } break;
            case 'magnetShroom': if (this.sun >= 100) { plant = new MagnetShroom(gx, gy, row, col); cost = 100; } break;
            case 'cabbagePult': if (this.sun >= 100) { plant = new CabbagePult(gx, gy, row, col); cost = 100; } break;
            case 'flowerPot': if (this.sun >= 25) { plant = new FlowerPot(gx, gy, row, col); cost = 25; } break;
            case 'kernelPult': if (this.sun >= 100) { plant = new KernelPult(gx, gy, row, col); cost = 100; } break;
            case 'coffeeBean': if (this.sun >= 75) { plant = new CoffeeBean(gx, gy, row, col); cost = 75; } break;
            case 'garlic': if (this.sun >= 50) { plant = new Garlic(gx, gy, row, col); cost = 50; } break;
            case 'umbrellaLeaf': if (this.sun >= 100) { plant = new UmbrellaLeaf(gx, gy, row, col); cost = 100; } break;
            case 'marigold': if (this.sun >= 50) { plant = new Marigold(gx, gy, row, col); cost = 50; } break;
            case 'melonPult': if (this.sun >= 300) { plant = new MelonPult(gx, gy, row, col); cost = 300; } break;
            case 'gatlingPea': if (this.sun >= 450) { plant = new GatlingPea(gx, gy, row, col); cost = 450; } break;
            case 'twinSunflower': if (this.sun >= 150) { plant = new TwinSunflower(gx, gy, row, col); cost = 150; } break;
            case 'gloomShroom': if (this.sun >= 200) { plant = new GloomShroom(gx, gy, row, col); cost = 200; } break;
            case 'cattail': if (this.sun >= 225) { plant = new Cattail(gx, gy, row, col); cost = 225; } break;
            case 'winterMelon': if (this.sun >= 400) { plant = new WinterMelon(gx, gy, row, col); cost = 400; } break;
            case 'goldMagnet': if (this.sun >= 50) { plant = new GoldMagnet(gx, gy, row, col); cost = 50; } break;
            case 'spikerock': if (this.sun >= 200) { plant = new Spikerock(gx, gy, row, col); cost = 200; } break;
            case 'cobCannon': if (this.sun >= 500) { plant = new CobCannon(gx, gy, row, col, this.cellWidth); cost = 500; } break;
            case 'imitater': {
                const lastPlanted = this._lastPlantedType;
                if (lastPlanted && PLANT_INFO[lastPlanted]) {
                    const targetCost = PLANT_INFO[lastPlanted].cost;
                    if (this.sun >= targetCost) {
                        plant = new Imitater(gx, gy, row, col, lastPlanted, this);
                        cost = targetCost;
                    }
                }
            } break;
        }

        if (plant) {
            this.plants.push(plant);
            this.sun -= cost;
            this.plantsPlanted++;
            this._lastPlantedType = this.selectedPlant; // 追踪用于模仿者
            this.cooldownManager.triggerCooldown(this.selectedPlant);
            this.updateSunDisplay();
            this.effects.push(new PlantEffect(gx, gy));
            this.sound.play('plant');
            // 南瓜头保护关系
            if (plant instanceof Pumpkin) {
                const target = this.plants.find(p =>
                    p !== plant && p.row === row && p.col === col &&
                    !(p instanceof Pumpkin) && !(p instanceof LilyPad) && !(p instanceof FlowerPot)
                );
                if (target) { plant.protecting = target; target.isProtected = true; }
            }
            this.selectedPlant = null;
            document.querySelectorAll('.plant-card').forEach(c => c.classList.remove('selected'));
        }
    }

    spawnZombie() {
        let row = Math.floor(Math.random() * this.rows);
        let x = this.canvas.width;
        let y = this.offsetY + row * this.cellHeight + this.cellHeight / 2;
        const types = this.levelConfig.zombieTypes;
        let type = types[Math.floor(Math.random() * types.length)];

        // 水生限制：潜水/海豚只在有水的关卡出现
        if (type === 'snorkel' || type === 'dolphin') {
            if (!this.levelConfig.hasWater) { type = 'normal'; }
            else { row = 2 + Math.floor(Math.random() * 2); y = this.offsetY + row * this.cellHeight + this.cellHeight / 2; }
        }

        // 飞贼、投篮车、蹦蹦仅在有对应地图出现（已在levelData中配置）
        // 气球仅在泳池和迷雾出现（已在levelData中配置）

        let z;
        switch (type) {
            case 'normal': z = new Zombie(x, y, row, this.levelConfig.zombieHealth); break;
            case 'cone': z = new ConeZombie(x, y, row); break;
            case 'bucket': z = new BucketZombie(x, y, row); break;
            case 'flag': z = new FlagZombie(x, y, row); break;
            case 'newspaper': z = new NewspaperZombie(x, y, row); break;
            case 'football': z = new FootballZombie(x, y, row); break;
            case 'balloon': z = new BalloonZombie(x, y, row); break;
            case 'snorkel': z = new SnorkelZombie(x, y, row); break;
            case 'dolphin': z = new DolphinZombie(x, y, row); break;
            case 'pogo': z = new PogoZombie(x, y, row); break;
            case 'bungee': z = new BungeeZombie(x, y, row); break;
            case 'catapult': z = new CatapultZombie(x, y, row); break;
            case 'dancer': z = new DancerZombie(x, y, row); break;
            case 'miner': z = new MinerZombie(x, y, row); break;
            case 'polevault': z = new PoleVaultZombie(x, y, row); break;
            case 'ladder': z = new LadderZombie(x, y, row); break;
            case 'screendoor': z = new ScreenDoorZombie(x, y, row); break;
            case 'gargantuar': z = new GargantuarZombie(x, y, row); break;
            default: z = new Zombie(x, y, row, this.levelConfig.zombieHealth);
        }
        this.zombies.push(z);
        this.zombiesSpawned++;
    }

    spawnSunDrop() {
        this.sunDrops.push(new SunDrop(
            this.offsetX + 40 + Math.random() * (this.cols * this.cellWidth - 80),
            -20,
            this.offsetY + 20 + Math.random() * (this.rows * this.cellHeight - 40)
        ));
    }

    _singleUpdate() {
        this.frameCount++; this.animationTimer++; this.cooldownManager.update();
        if (this.checkDefeat()) return;
        for (let m of this.lawnMowers) { m.checkTrigger(this.zombies); m.update(this); }
        for (let i = this.sunDrops.length - 1; i >= 0; i--) { this.sunDrops[i].update(); if (this.sunDrops[i].isExpired()) this.sunDrops.splice(i, 1); }
        for (let i = this.effects.length - 1; i >= 0; i--) { this.effects[i].update(); if (this.effects[i].finished) this.effects.splice(i, 1); }
        for (let p of this.plants) p.update(this);
        for (let i = this.zombies.length - 1; i >= 0; i--) {
            this.zombies[i].update(this);
            this.zombies[i].attackPlant(this.plants, this);
            if (this.zombies[i].health <= 0) {
                this.sound.play('zombie_death');
                this.effects.push(new DeathEffect(this.zombies[i].x, this.zombies[i].y));
                this.coinManager.tryDropCoin(this, this.zombies[i].x, this.zombies[i].y);
                this.zombies.splice(i, 1);
                this.zombiesKilled++;
            }
        }
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            this.bullets[i].update();
            // 屋顶机制：前6列子弹被屋檐挡住（投掷类除外）
            if (this.levelConfig.background === 'roof' && !this.bullets[i].isLobbed && !this.bullets[i].isHoming) {
                const bulletCol = Math.floor((this.bullets[i].x - this.offsetX) / this.cellWidth);
                if (bulletCol >= 0 && bulletCol < 6 && this.bullets[i].y < this.offsetY + 2 * this.cellHeight) {
                    this.effects.push(new HitEffect(this.bullets[i].x, this.bullets[i].y));
                    this.bullets.splice(i, 1); continue;
                }
            }
            if (this.bullets[i].x > this.canvas.width + 30 || this.bullets[i].finished) { this.bullets.splice(i, 1); continue; }
            let hit = false;
            for (let j = this.zombies.length - 1; j >= 0; j--) {
                if (this.bullets[i] && this.bullets[i].collidesWith(this.zombies[j])) {
                    const zombie = this.zombies[j];
                    // 钢铁门僵尸：门吸收伤害
                    if (zombie instanceof ScreenDoorZombie && zombie.hasDoor && zombie.doorHealth > 0) {
                        zombie.doorHealth -= this.bullets[i].damage;
                        zombie.hitFlash = 8;
                        this.effects.push(new HitEffect(this.bullets[i].x, this.bullets[i].y));
                        hit = true; break;
                    }
                    zombie.health -= this.bullets[i].damage;
                    this.zombies[j].hitFlash = 8;
                    if (this.bullets[i].slow) { this.zombies[j].slowed = true; this.zombies[j].slowTimer = 100; this.zombies[j].speed = this.zombies[j].baseSpeed * 0.4; }
                    if (this.bullets[i].isButter) { this.zombies[j].slowed = true; this.zombies[j].slowTimer = 180; this.zombies[j].speed = 0; this.effects.push(new ButterEffect(this.zombies[j].x, this.zombies[j].y)); }
                    if (this.bullets[i].isSplash) {
                        for (let k = this.zombies.length - 1; k >= 0; k--) {
                            if (k !== j && this.zombies[k] && Math.abs(this.zombies[k].x - this.zombies[j].x) < 50 && this.zombies[k].row === this.zombies[j].row) {
                                this.zombies[k].health -= 30; this.zombies[k].hitFlash = 5;
                                if (this.zombies[k].health <= 0) { this.sound.play('zombie_death'); this.effects.push(new DeathEffect(this.zombies[k].x, this.zombies[k].y)); this.coinManager.tryDropCoin(this, this.zombies[k].x, this.zombies[k].y); this.zombies.splice(k, 1); this.zombiesKilled++; }
                            }
                        }
                    }
                    this.effects.push(new HitEffect(this.bullets[i].x, this.bullets[i].y));
                    hit = true; break;
                }
            }
            if (hit) { this.bullets.splice(i, 1); this.sound.play('hit'); }
        }
        for (let i = this.plants.length - 1; i >= 0; i--) {
            if (this.plants[i].health <= 0) {
                const plant = this.plants[i];
                if (plant instanceof Pumpkin && plant.protecting) { plant.protecting.isProtected = false; }
                this.effects.push(new DeathEffect(plant.x, plant.y));
                this.plants.splice(i, 1);
            }
        }
        for (let i = this.craters.length - 1; i >= 0; i--) { this.craters[i].lifetime--; if (this.craters[i].lifetime <= 0) this.craters.splice(i, 1); }
        this.checkWaveProgress(); this.checkAllClear(); this.updateCooldownUI();
        document.getElementById('zombieRemaining').textContent = `场上: ${this.zombies.length}`;
    }

    checkDefeat() { for (let z of this.zombies) { if (z.x <= this.defeatLine) { const mower = this.lawnMowers.find(m => m.row === z.row && !m.used && !m.active); if (!mower) { this.gameOver('defeat'); return true; } } } return false; }

    checkWaveProgress() {
        const killsPerWave = Math.ceil(this.levelConfig.zombiesRequired / this.totalWaves);
        const killsNeeded = killsPerWave * this.currentWave;
        if (this.zombiesKilled >= killsNeeded && this.currentWave < this.totalWaves && this.zombies.length === 0) {
            this.currentWave++;
            this.maxZombies = killsPerWave * 2; this.zombiesSpawned = 0; this.allZombiesSpawned = false;
            this.lastSpawnTime = performance.now();
            document.getElementById('waveInfo').textContent = `波次: ${this.currentWave}/${this.totalWaves}`;
            this.effects.push(new WaveEffect(this.canvas.width / 2, this.canvas.height / 2, `第 ${this.currentWave} 波来袭！`));
            this.sound.play('wave_start');
            // 墓碑生成僵尸
            for (let grave of this.graves) {
                if (Math.random() < 0.4) {
                    const z = new Zombie(grave.x, grave.y, Math.floor((grave.y - this.offsetY) / this.cellHeight), this.levelConfig.zombieHealth);
                    this.zombies.push(z); this.zombiesSpawned++;
                }
            }
        }
    }

    checkAllClear() {
        const killsPerWave = Math.ceil(this.levelConfig.zombiesRequired / this.totalWaves);
        const totalNeeded = killsPerWave * this.totalWaves;
        if (this.zombies.length === 0 && this.zombiesKilled >= totalNeeded && !this.gameEnded) this.gameOver('victory');
    }

    gameOver(reason) {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.sound.stopBGM();
        if (this.gameLoopId) { cancelAnimationFrame(this.gameLoopId); this.gameLoopId = null; }
        const survivalTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
        const rp = this.plants.length;
        let score = '★★★'; if (rp < 3) score = '★☆☆'; else if (rp < 6) score = '★★☆';
        document.getElementById('survivalTime').textContent = survivalTime + '秒';
        document.getElementById('zombiesKilled').textContent = this.zombiesKilled;
        document.getElementById('remainingPlants').textContent = rp;
        document.getElementById('gameScore').textContent = score;
        const gc = document.getElementById('gameOverContent');
        this.nextLevelBtn.style.display = 'none'; this.reviveBtn.style.display = 'none';
        if (reason === 'defeat') {
            document.getElementById('gameOverIcon').textContent = '💀';
            document.getElementById('gameOverTitle').textContent = '防线失守！';
            document.getElementById('gameOverMessage').textContent = '僵尸突破了你的防线...';
            gc.classList.remove('victory'); this.sound.play('defeat'); this.triggerDefeatEffects();
            this.reviveBtn.style.display = 'inline-block';
        } else {
            document.getElementById('gameOverIcon').textContent = '🏆';
            document.getElementById('gameOverTitle').textContent = '胜利！';
            document.getElementById('gameOverMessage').textContent = '你成功保卫了家园！';
            gc.classList.add('victory'); this.saveProgress(); this.nextLevelBtn.style.display = 'inline-block';
            this.sound.play('victory'); this.triggerVictoryEffects();
        }
        setTimeout(() => { if (this.gameOverOverlay) this.gameOverOverlay.style.display = 'flex'; }, reason === 'defeat' ? 500 : 300);
    }

    reviveGame() { if (!this.coinManager.spendCoins(50)) { alert('金币不足！'); return; } this.zombies = []; this.gameEnded = false; this.isPaused = false; this.gameOverOverlay.style.display = 'none'; this.reviveBtn.style.display = 'none'; this.lastFrameTime = performance.now(); this.lastSpawnTime = performance.now(); this.gameLoop(); this.updateCoinDisplay(); }
    restoreMower() { if (!this.coinManager.spendCoins(30)) { alert('金币不足！'); return; } for (let m of this.lawnMowers) { if (m.used) { m.restore(); this.updateCoinDisplay(); return; } } alert('没有需要恢复的小推车！'); }
    saveProgress() { try { localStorage.setItem(`pvz_${this.currentWorld}_${this.currentLevel}`, 'completed'); if (this.currentLevel < 10) { const nextKey = `pvz_${this.currentWorld}_${this.currentLevel + 1}`; if (localStorage.getItem(nextKey) !== 'completed') { localStorage.setItem(nextKey, 'unlocked'); } } if (this.currentLevel === 10 && this.currentWorld < 5) { const nextWorldKey = `pvz_${this.currentWorld + 1}_1`; if (localStorage.getItem(nextWorldKey) !== 'completed') { localStorage.setItem(nextWorldKey, 'unlocked'); } } } catch (e) {} }
    triggerDefeatEffects() { const c = document.getElementById('game-container'); c.classList.add('screen-shake'); setTimeout(() => c.classList.remove('screen-shake'), 500); const f = document.createElement('div'); f.className = 'red-flash'; c.appendChild(f); setTimeout(() => f.remove(), 900); }
    triggerVictoryEffects() { const cols = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7']; const ct = document.getElementById('game-container'); for (let i = 0; i < 40; i++) setTimeout(() => { const cf = document.createElement('div'); cf.style.cssText = `position:absolute;width:10px;height:10px;background:${cols[Math.floor(Math.random()*cols.length)]};left:${Math.random()*100}%;top:-10px;z-index:999;pointer-events:none;animation:confettiFall ${1+Math.random()*3}s linear;`; ct.appendChild(cf); setTimeout(() => cf.remove(), 3000); }, i * 25); }
    shareResult() { const t = `🎮 ${this.currentWorld}-${this.currentLevel}\n⏱️ ${document.getElementById('survivalTime').textContent}\n💀 ${this.zombiesKilled}击杀\n⭐ ${document.getElementById('gameScore').textContent}`; if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => alert('已复制！')); }
    restartGame() { this.gameEnded = true; this.sound.stopBGM(); if (this.gameLoopId) { cancelAnimationFrame(this.gameLoopId); this.gameLoopId = null; } this.plants = []; this.zombies = []; this.bullets = []; this.effects = []; this.sunDrops = []; if (this.gameOverOverlay) this.gameOverOverlay.style.display = 'none'; if (this.pauseOverlay) this.pauseOverlay.style.display = 'none'; document.getElementById('game-screen').style.display = 'none'; const w = this.currentWorld, l = this.currentLevel, plants = [...this.selectedPlants]; setTimeout(() => { window.currentGame = new Game(w, l, plants); }, 100); }
    nextLevel() { const nl = this.currentLevel + 1; if (nl > 10) { const nw = this.currentWorld + 1; if (nw > 5) { alert('恭喜通关全部50关！'); this.backToMenu(); return; } this.cleanup(); if (this.gameOverOverlay) this.gameOverOverlay.style.display = 'none'; setTimeout(() => { window.currentGame = new Game(nw, 1); }, 150); return; } this.cleanup(); if (this.gameOverOverlay) this.gameOverOverlay.style.display = 'none'; setTimeout(() => { window.currentGame = new Game(this.currentWorld, nl, this.selectedPlants); }, 150); }
    cleanup() { this.sound.stopBGM(); if (this.gameLoopId) { cancelAnimationFrame(this.gameLoopId); this.gameLoopId = null; } this.plants = []; this.zombies = []; this.bullets = []; this.effects = []; this.sunDrops = []; this.craters = []; }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBackground(); this.drawLawn(); this.drawGraves(); this.drawDefeatLine(); this.drawCraters();
        for (let m of this.lawnMowers) m.draw(this.ctx);
        for (let d of this.sunDrops) d.draw(this.ctx);
        for (let p of this.plants) p.draw(this.ctx, this.animationTimer);
        for (let b of this.bullets) b.draw(this.ctx);
        for (let z of this.zombies) z.draw(this.ctx, this.animationTimer);
        for (let e of this.effects) e.draw(this.ctx);
        // 迷雾绘制
        if (this.fogOfWar && this.fogClearTimer <= 0) {
            const fogStartX = this.offsetX;
            const fogEndX = this.offsetX + 6 * this.cellWidth;
            this.ctx.fillStyle = 'rgba(80, 80, 80, 0.85)';
            this.ctx.fillRect(fogStartX, this.offsetY, fogEndX - fogStartX, this.rows * this.cellHeight);
            if (this.fogClearZones) {
                this.ctx.save();
                this.ctx.globalCompositeOperation = 'destination-out';
                for (let zone of this.fogClearZones) { this.ctx.beginPath(); this.ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2); this.ctx.fill(); }
                this.ctx.restore();
            }
            // 气球僵尸在迷雾上可见
            for (let z of this.zombies) { if (z instanceof BalloonZombie && z.hasBalloon) { z.draw(this.ctx, this.animationTimer); } }
        }
        if (this.isPaused && !this.gameEnded) { this.ctx.fillStyle = 'rgba(0,0,0,0.4)'; this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); }
    }

    drawBackground() { const colors = { day: '#87CEEB', night: '#1a1a3e', pool: '#1a3a5c', fog: '#3a4a5a', roof: '#4a4a4a' }; this.ctx.fillStyle = colors[this.levelConfig.background] || '#87CEEB'; this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); this.ctx.fillStyle = '#8B4513'; this.ctx.fillRect(0, 0, this.offsetX - 40, this.canvas.height); this.ctx.fillStyle = this.levelConfig.background === 'night' || this.levelConfig.background === 'fog' ? '#333' : '#D2691E'; this.ctx.fillRect(25, this.canvas.height / 2 - 50, 70, 100); this.ctx.fillStyle = this.levelConfig.background === 'night' || this.levelConfig.background === 'fog' ? '#555' : '#FF6347'; this.ctx.beginPath(); this.ctx.moveTo(10, this.canvas.height / 2 - 50); this.ctx.lineTo(60, this.canvas.height / 2 - 85); this.ctx.lineTo(110, this.canvas.height / 2 - 50); this.ctx.closePath(); this.ctx.fill(); this.ctx.fillStyle = '#654321'; this.ctx.fillRect(this.canvas.width - 40, 0, 40, this.canvas.height); if (this.levelConfig.hasWater) { this.ctx.fillStyle = 'rgba(30,100,200,0.6)'; this.ctx.fillRect(this.offsetX, this.offsetY + this.cellHeight * 2, this.cols * this.cellWidth, this.cellHeight * 2); } }
    drawLawn() { const night = this.levelConfig.background === 'night' || this.levelConfig.background === 'fog'; for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) { if (this.levelConfig.hasWater && r >= 2 && r <= 3) continue; const x = this.offsetX + c * this.cellWidth, y = this.offsetY + r * this.cellHeight; this.ctx.fillStyle = night ? ((r + c) % 2 === 0 ? '#2d5a1e' : '#1e4a12') : ((r + c) % 2 === 0 ? '#5c9e3e' : '#4d8c2e'); this.ctx.fillRect(x, y, this.cellWidth, this.cellHeight); } }
    drawGraves() { for (let grave of this.graves) { this.ctx.fillStyle = '#808080'; this.ctx.fillRect(grave.x - 15, grave.y - 20, 30, 40); this.ctx.fillStyle = '#666'; this.ctx.fillRect(grave.x - 12, grave.y - 17, 24, 34); this.ctx.fillStyle = '#FFF'; this.ctx.font = 'bold 8px Arial'; this.ctx.textAlign = 'center'; this.ctx.fillText('RIP', grave.x, grave.y + 5); } }
    drawDefeatLine() { this.ctx.save(); this.ctx.strokeStyle = 'rgba(255,0,0,0.5)'; this.ctx.lineWidth = 2.5; this.ctx.setLineDash([8, 4]); this.ctx.beginPath(); this.ctx.moveTo(this.defeatLine, this.offsetY); this.ctx.lineTo(this.defeatLine, this.offsetY + this.rows * this.cellHeight); this.ctx.stroke(); this.ctx.setLineDash([]); this.ctx.restore(); }
    drawCraters() { for (let crater of this.craters) { this.ctx.fillStyle = `rgba(60,30,10,${Math.min(1, crater.lifetime / 600)})`; this.ctx.beginPath(); this.ctx.arc(crater.x, crater.y, 40, 0, Math.PI * 2); this.ctx.fill(); this.ctx.strokeStyle = 'rgba(40,20,5,0.8)'; this.ctx.lineWidth = 2; this.ctx.stroke(); } }
    updateSunDisplay() { document.getElementById('sunValue').textContent = this.sun; }
    updateCoinDisplay() { const c = this.coinManager.getCoins(); if (this.coinDisplay) this.coinDisplay.textContent = c; const md = document.getElementById('menuCoinDisplay'); if (md) md.textContent = c; const wd = document.getElementById('worldCoinDisplay'); if (wd) wd.textContent = c; }
    updateCooldownUI() { document.querySelectorAll('.plant-card').forEach(card => { const t = card.dataset.plant; if (!this.cooldownManager.isReady(t)) { card.classList.add('cooling'); card.style.setProperty('--cooldown-pct', (this.cooldownManager.getPercent(t) * 100) + '%'); } else card.classList.remove('cooling'); }); }
}

// ==========================================
// 战前准备界面
// ==========================================
let prepSelectedPlants = [];

function showPrepScreen(world, level) {
    document.getElementById('level-select').style.display = 'none';
    document.getElementById('prep-screen').style.display = 'flex';
    const config = getLevelConfig(world, level);
    prepSelectedPlants = [];
    document.getElementById('prepWorldName').textContent = `世界 ${world} - 关卡 ${level}`;
    document.getElementById('prepWaves').textContent = config.waves;
    document.getElementById('prepSun').textContent = config.sunAmount;
    document.getElementById('prepSkySun').textContent = config.skySun ? '🌤️ 天空掉落阳光' : '🌙 黑夜无天空阳光';
    document.getElementById('prepWater').style.display = config.hasWater ? 'block' : 'none';
    document.getElementById('prepWaterTip').style.display = config.hasWater ? 'block' : 'none';

    const zombieList = document.getElementById('zombiePreviewList');
    zombieList.innerHTML = '';
    const uniqueZombies = [...new Set(config.zombieTypes)];
    uniqueZombies.forEach(type => {
        const info = ZOMBIE_INFO[type]; if (!info) return;
        const card = document.createElement('div'); card.className = 'zombie-preview-card';
        card.innerHTML = `<div class="zombie-preview-icon">${info.icon}</div><div class="zombie-preview-info"><div class="zombie-preview-name">${info.name}</div><div class="zombie-preview-stats">❤️${info.health} | 🏃${info.speed}</div><div class="zombie-preview-desc">${info.desc}</div></div>`;
        zombieList.appendChild(card);
    });

    const plantPool = document.getElementById('prepPlantPool');
    plantPool.innerHTML = '';
    const unlockedPlants = getUnlockedPlants();
    for (let key of unlockedPlants) {
        const plant = PLANT_INFO[key];
        const card = document.createElement('div'); card.className = 'prep-plant-card'; card.dataset.plant = key;
        card.innerHTML = `<div class="prep-plant-icon">${plant.icon}</div><div class="prep-plant-name">${plant.name}</div><div class="prep-plant-cost">☀️${plant.cost}</div><div class="prep-plant-desc">${plant.desc}</div>`;
        card.addEventListener('click', () => { if (prepSelectedPlants.includes(key)) { prepSelectedPlants = prepSelectedPlants.filter(p => p !== key); card.classList.remove('in-slot'); } else { if (prepSelectedPlants.length >= 8) { alert('最多选择8种植物！'); return; } prepSelectedPlants.push(key); card.classList.add('in-slot'); } renderPrepSlots(); updateStartButton(); });
        plantPool.appendChild(card);
    }
    for (let key in PLANT_INFO) { if (unlockedPlants.includes(key)) continue; const unlock = PLANT_UNLOCK[key]; if (!unlock) continue; const card = document.createElement('div'); card.className = 'prep-plant-card'; card.style.opacity = '0.4'; card.style.cursor = 'not-allowed'; card.style.filter = 'grayscale(1)'; card.innerHTML = `<div class="prep-plant-icon">🔒</div><div class="prep-plant-name">???</div><div class="prep-plant-desc">通过世界${unlock.world}-关卡${unlock.level}解锁</div>`; plantPool.appendChild(card); }

    function renderPrepSlots() { const slotsContainer = document.getElementById('prepSlots'); slotsContainer.innerHTML = ''; for (let i = 0; i < 8; i++) { const slot = document.createElement('div'); slot.className = 'prep-slot'; if (i < prepSelectedPlants.length) { const key = prepSelectedPlants[i]; const plant = PLANT_INFO[key]; slot.classList.remove('empty'); slot.innerHTML = `<div class="slot-remove" data-index="${i}">✕</div><div class="prep-slot-icon">${plant.icon}</div><div class="prep-slot-name">${plant.name}</div><div class="prep-slot-cost">☀️${plant.cost}</div>`; slot.querySelector('.slot-remove').addEventListener('click', (e) => { e.stopPropagation(); const removedKey = prepSelectedPlants[i]; prepSelectedPlants.splice(i, 1); document.querySelector(`.prep-plant-card[data-plant="${removedKey}"]`).classList.remove('in-slot'); renderPrepSlots(); updateStartButton(); }); } else { slot.classList.add('empty'); slot.innerHTML = '<div class="prep-slot-empty-text">空卡槽</div>'; } slotsContainer.appendChild(slot); } document.getElementById('prepSlotCount').textContent = prepSelectedPlants.length; }
    function updateStartButton() { const btn = document.getElementById('prepStartBtn'); if (prepSelectedPlants.length > 0) { btn.disabled = false; btn.textContent = `⚔️ 开始战斗！(${prepSelectedPlants.length}/8)`; } else { btn.disabled = true; btn.textContent = '⚔️ 选择植物后开始战斗'; } }
    renderPrepSlots(); updateStartButton();
    document.getElementById('prepStartBtn').onclick = () => { if (prepSelectedPlants.length === 0) { alert('请至少选择一种植物！'); return; } document.getElementById('prep-screen').style.display = 'none'; window.currentGame = new Game(world, level, [...prepSelectedPlants]); };
    document.getElementById('prepBackBtn').onclick = () => { document.getElementById('prep-screen').style.display = 'none'; document.getElementById('level-select').style.display = 'flex'; prepSelectedPlants = []; };
}

// ==========================================
// 界面初始化
// ==========================================
function initWorldSelect() {
    const grid = document.getElementById('worldGrid'); if (!grid) return; grid.innerHTML = '';
    for (let w = 1; w <= 5; w++) { const world = WORLDS[w]; const isUnlocked = w === 1 || localStorage.getItem(`pvz_${w}_1`) === 'unlocked' || localStorage.getItem(`pvz_${w-1}_10`) === 'completed'; const card = document.createElement('div'); card.className = 'world-card' + (isUnlocked ? '' : ' locked'); card.innerHTML = `<div class="world-icon">${world.icon}</div><div class="world-name">${world.name}</div><div class="world-progress">${isUnlocked?'已解锁':'🔒 未解锁'}</div>`; if (isUnlocked) card.addEventListener('click', () => showLevelSelect(w)); grid.appendChild(card); }
    document.getElementById('worldCoinDisplay').textContent = new CoinManager().getCoins();
    const devBtn = document.getElementById('devUnlockAllBtn'); if (devBtn) { devBtn.addEventListener('click', () => { if (confirm('🔓 解锁全部50关？')) { for (let w = 1; w <= 5; w++) for (let l = 1; l <= 10; l++) localStorage.setItem(`pvz_${w}_${l}`, 'completed'); alert('✅ 全部解锁！刷新生效。'); location.reload(); } }); }
}

function showLevelSelect(world) {
    document.getElementById('world-select').style.display = 'none'; document.getElementById('level-select').style.display = 'flex'; document.getElementById('worldTitle').textContent = WORLDS[world].name;
    const grid = document.getElementById('levelGrid'); grid.innerHTML = '';
    for (let l = 1; l <= 10; l++) { const isCompleted = localStorage.getItem(`pvz_${world}_${l}`) === 'completed'; const isUnlocked = l === 1 || isCompleted || localStorage.getItem(`pvz_${world}_${l}`) === 'unlocked'; const card = document.createElement('div'); card.className = 'level-card' + (isUnlocked ? '' : ' locked') + (isCompleted ? ' completed' : ''); card.innerHTML = `<div class="level-num">${isUnlocked?l:'?'}</div><div class="level-stars">${isCompleted?'⭐':''}</div>`; if (isUnlocked) card.addEventListener('click', () => { document.getElementById('level-select').style.display = 'none'; showPrepScreen(world, l); }); grid.appendChild(card); }
    document.getElementById('backToWorldBtn').onclick = () => { document.getElementById('level-select').style.display = 'none'; document.getElementById('world-select').style.display = 'flex'; initWorldSelect(); };
    document.getElementById('menuCoinDisplay').textContent = new CoinManager().getCoins();
}

window.onload = () => { console.log('🌱 植物大战僵尸 完整版启动...'); initWorldSelect(); };