const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d', { alpha: false });

const WIDTH = 800;
const HEIGHT = 600;
const SCROLL_SPEED = 4;
canvas.width = WIDTH;
canvas.height = HEIGHT;

// --- 遊戲狀態 ---
let score = 0, gameOver = false, bossMode = false, frameCount = 0;
let keys = {};
let bullets = [], enemies = [], meteors = [], items = [];
let bgOffsets = [0, 0, 0];

const player = { 
    x: 100, y: 300, w: 40, h: 30, hp: 6, inv: 0, shootCD: 0,
    shield: 0, rapid: 0 
};

function init() {
    initSurfaces(WIDTH, HEIGHT);
    for(let i=0; i<4; i++) meteors.push(new Meteor(WIDTH + i * 250, HEIGHT));
}

function update() {
    if (gameOver) return;
    frameCount++;

    // 控制
    const speed = 6;
    if (keys['KeyW'] || keys['ArrowUp']) player.y -= speed;
    if (keys['KeyS'] || keys['ArrowDown']) player.y += speed;
    if (keys['KeyA'] || keys['ArrowLeft']) player.x -= speed;
    if (keys['KeyD'] || keys['ArrowRight']) player.x += speed;
    player.x = Math.max(0, Math.min(WIDTH - player.w, player.x));
    player.y = Math.max(0, Math.min(HEIGHT - player.h, player.y));

    // 射擊
    if (keys['Space'] && player.shootCD <= 0) {
        bullets.push(new Bullet(player.x + 40, player.y + 15, 15, 0, true));
        player.shootCD = player.rapid > 0 ? 5 : 12;
    }
    if (player.shootCD > 0) player.shootCD--;

    bgOffsets = bgOffsets.map((o, i) => (o + (i + 1) * 0.8) % WIDTH);

    // 隕石
    for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]; m.update(SCROLL_SPEED);
        if (player.inv <= 0 && player.shield <= 0 && 
            player.x < m.x + m.size - 10 && player.x + player.w > m.x + 10 &&
            player.y < m.y + m.size - 10 && player.y + player.h > m.y + 10) {
            takeDamage(1);
        }
        if (m.x + m.size < 0) meteors[i] = new Meteor(WIDTH + 100, HEIGHT);
    }

    // 道具
    if (frameCount % 400 === 0) items.push(new Item(WIDTH, HEIGHT));
    for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i]; it.update(SCROLL_SPEED);
        if (player.x < it.x + 30 && player.x + player.w > it.x && player.y < it.y + 30 && player.y + player.h > it.y) {
            if (it.type === 'H') player.hp = Math.min(6, player.hp + 1);
            else if (it.type === 'S') player.shield = 300;
            else if (it.type === 'F') player.rapid = 300;
            items.splice(i, 1);
        } else if (it.x < -50) items.splice(i, 1);
    }

    if (player.shield > 0) player.shield--;
    if (player.rapid > 0) player.rapid--;

    // 敵人
    if (!bossMode) {
        if (frameCount % 120 === 0) enemies.push(new Enemy(Math.random()>0.6?'tank':'scout', WIDTH, HEIGHT));
        if (score >= 2000) { bossMode = true; enemies = [new Boss(WIDTH)]; }
    }

    bullets.forEach((b, bi) => {
        b.update();
        if (b.x < -50 || b.x > WIDTH + 50) bullets.splice(bi, 1);
    });

    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i]; e.update(SCROLL_SPEED, WIDTH);
        if (e.type === 'tank' && frameCount % 90 === 0) bullets.push(new Bullet(e.x, e.y + 20, -8, 0, false));
        if (e.type === 'boss' && frameCount % 50 === 0) bullets.push(new Bullet(e.x, e.y + 110, -9, (Math.random()-0.5)*4, false));

        bullets.forEach((b, bi) => {
            if (b.isPlayer && b.x > e.x && b.x < e.x + (e.type==='boss'?160:50) && b.y > e.y && b.y < e.y + (e.type==='boss'?220:50)) {
                e.hp--; bullets.splice(bi, 1);
                if (e.hp <= 0) { score += e.type==='boss'?20000:200; enemies.splice(i, 1); if(e.type==='boss'){ alert('VICTORY!'); location.reload(); } }
            }
        });
        if (player.inv <= 0 && player.shield <= 0 && player.x < e.x + 40 && player.x + player.w > e.x && player.y < e.y + 40 && player.y + player.h > e.y) takeDamage(1);
    }

    bullets.forEach((b, bi) => {
        if (!b.isPlayer && player.inv <= 0 && player.shield <= 0 && b.x > player.x && b.x < player.x + player.w && b.y > player.y && b.y < player.y + player.h) {
            bullets.splice(bi, 1); takeDamage(1);
        }
    });

    if (player.inv > 0) player.inv--;
}

function takeDamage(amt) {
    player.hp -= amt; player.inv = 80;
    if (player.hp <= 0) { gameOver = true; alert('FAILED!'); location.reload(); }
}

function draw() {
    ctx.fillStyle = '#000510'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    surfaces.bgLayers.forEach((layer, i) => {
        const offset = bgOffsets[i] | 0;
        ctx.drawImage(layer, -offset, 0); ctx.drawImage(layer, WIDTH - offset, 0);
    });

    meteors.forEach(m => ctx.drawImage(surfaces.meteor, 0, 0, 100, 100, m.x | 0, m.y | 0, m.size, m.size));
    items.forEach(it => {
        const img = it.type === 'H' ? surfaces.itemH : (it.type === 'S' ? surfaces.itemS : surfaces.itemF);
        ctx.drawImage(img, it.x | 0, it.y | 0);
    });

    if (player.inv % 10 < 5) {
        ctx.fillStyle = player.rapid > 0 ? '#ff0' : '#0ff'; 
        const tailW = 15 + (frameCount % 6) * 2;
        ctx.fillRect((player.x - tailW) | 0, (player.y + 12) | 0, tailW, 6);
        ctx.drawImage(surfaces.player, player.x | 0, player.y | 0);
        if (player.shield > 0) {
            ctx.strokeStyle = '#0cf'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.arc(player.x + 25, player.y + 20, 40, 0, 7); ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    enemies.forEach(e => {
        const img = e.type==='boss'?surfaces.boss:(e.type==='scout'?surfaces.scout:surfaces.tank);
        ctx.drawImage(img, e.x | 0, e.y | 0);
        if (e.type === 'boss') {
            ctx.fillStyle = '#222'; ctx.fillRect(250, 20, 300, 12);
            ctx.fillStyle = '#f00'; ctx.fillRect(250, 20, (e.hp/e.maxHp)*300, 12);
            ctx.strokeStyle = '#fff'; ctx.strokeRect(250, 20, 300, 12);
        }
    });

    bullets.forEach(b => { 
        if (b.isPlayer) {
            ctx.shadowBlur = 15; ctx.shadowColor = '#0ff'; ctx.fillStyle = '#0ff';
            ctx.fillRect(b.x | 0, b.y | 0, 30, 8); ctx.fillStyle = '#fff'; ctx.fillRect(b.x | 0, (b.y + 2) | 0, 30, 4);
        } else {
            ctx.fillStyle = '#f44'; ctx.shadowBlur = 10; ctx.shadowColor = '#f44';
            ctx.fillRect(b.x | 0, b.y | 0, 10, 6);
        }
        ctx.shadowBlur = 0;
    });

    for (let i = 0; i < 3; i++) {
        const starIndex = i * 2, x = 20 + i * 35;
        if (player.hp > starIndex + 1) ctx.drawImage(surfaces.starUI, x, 20);
        else if (player.hp === starIndex + 1) {
            ctx.drawImage(surfaces.starUI, 0, 0, 15, 30, x, 20, 15, 30);
            ctx.globalAlpha = 0.2; ctx.drawImage(surfaces.starUI, 15, 0, 15, 30, x+15, 20, 15, 30); ctx.globalAlpha = 1;
        } else {
            ctx.globalAlpha = 0.2; ctx.drawImage(surfaces.starUI, x, 20); ctx.globalAlpha = 1;
        }
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Arial'; ctx.fillText(`SCORE: ${score}`, 20, 75);
}

function loop() { update(); draw(); requestAnimationFrame(loop); }

window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (['Space', 'KeyW', 'KeyS'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => keys[e.code] = false);

init();
loop();
