class Bullet {
    constructor(x, y, vx, vy, isPlayer = true) {
        this.x = x; this.y = y; this.vx = vx; this.vy = vy;
        this.isPlayer = isPlayer;
    }
    update() { this.x += this.vx; this.y += this.vy; }
}

class Enemy {
    constructor(type, WIDTH, HEIGHT) {
        this.type = type;
        this.x = WIDTH;
        this.y = 50 + Math.random() * (HEIGHT - 100);
        this.hp = type === 'scout' ? 4 : 8;
        this.maxHp = this.hp;
        this.timer = 0;
    }
    update(SCROLL_SPEED) {
        this.x -= SCROLL_SPEED + 1;
        this.timer++;
    }
}

class Boss extends Enemy {
    constructor(WIDTH) {
        super('boss', WIDTH, 300);
        this.x = WIDTH + 100; this.y = 150;
        this.hp = 150; this.maxHp = 150;
    }
    update(SCROLL_SPEED, WIDTH) {
        this.timer++;
        if (this.x > WIDTH - 200) this.x -= 1;
        this.y += Math.sin(this.timer * 0.04) * 3;
    }
}

class Meteor {
    constructor(x, HEIGHT) {
        this.x = x;
        this.y = Math.random() * (HEIGHT - 100);
        this.size = 60 + Math.random() * 40;
        this.speed = 1 + Math.random() * 2;
    }
    update(SCROLL_SPEED) { this.x -= SCROLL_SPEED + this.speed; }
}

class Item {
    constructor(WIDTH, HEIGHT) {
        const types = ['H', 'S', 'F'];
        this.type = types[Math.floor(Math.random() * types.length)];
        this.x = WIDTH + 50;
        this.y = 50 + Math.random() * (HEIGHT - 100);
    }
    update(SCROLL_SPEED) { this.x -= SCROLL_SPEED; }
}
