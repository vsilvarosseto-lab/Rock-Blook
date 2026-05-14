// ========== PARTICLE SYSTEM ==========
class Particle {
    constructor(x, y, color, opts = {}) {
        this.x = x; this.y = y;
        this.vx = opts.vx || (Math.random() - 0.5) * 300;
        this.vy = opts.vy || (Math.random() - 0.5) * 300 - 100;
        this.life = opts.life || (0.5 + Math.random() * 0.8);
        this.maxLife = this.life;
        this.size = opts.size || (2 + Math.random() * 4);
        this.color = color;
        this.gravity = opts.gravity !== undefined ? opts.gravity : 400;
        this.friction = opts.friction || 0.98;
        this.glow = opts.glow || false;
    }

    update(dt) {
        this.vy += this.gravity * dt;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.globalAlpha = alpha;
        if (this.glow) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
        }
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }

    get dead() { return this.life <= 0; }
}

class FloatingText {
    constructor(x, y, text, color, size) {
        this.x = x; this.y = y;
        this.text = text;
        this.color = color;
        this.size = size || 28;
        this.life = 1.2;
        this.maxLife = 1.2;
        this.vy = -80;
        this.scale = 0;
    }

    update(dt) {
        this.y += this.vy * dt;
        this.vy *= 0.97;
        this.life -= dt;
        const t = 1 - this.life / this.maxLife;
        if (t < 0.15) this.scale = t / 0.15;
        else this.scale = 1;
    }

    draw(ctx) {
        const alpha = Math.max(0, Math.min(1, this.life / (this.maxLife * 0.3)));
        ctx.globalAlpha = alpha;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        ctx.font = `900 ${this.size}px Outfit`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.fillText(this.text, 0, 0);
        ctx.shadowBlur = 0;
        ctx.restore();
        ctx.globalAlpha = 1;
    }

    get dead() { return this.life <= 0; }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
        this.texts = [];
    }

    emit(x, y, color, count, opts) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color, opts));
        }
    }

    emitLine(x1, y1, x2, y2, color, count, opts) {
        for (let i = 0; i < count; i++) {
            const t = Math.random();
            const px = x1 + (x2 - x1) * t;
            const py = y1 + (y2 - y1) * t;
            this.particles.push(new Particle(px, py, color, opts));
        }
    }

    addText(x, y, text, color, size) {
        this.texts.push(new FloatingText(x, y, text, color, size));
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(dt);
            if (this.particles[i].dead) this.particles.splice(i, 1);
        }
        for (let i = this.texts.length - 1; i >= 0; i--) {
            this.texts[i].update(dt);
            if (this.texts[i].dead) this.texts.splice(i, 1);
        }
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
        this.texts.forEach(t => t.draw(ctx));
    }

    clear() {
        this.particles = [];
        this.texts = [];
    }
}

window.ParticleSystem = ParticleSystem;
