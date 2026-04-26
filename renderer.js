const surfaces = {};

function createSurface(w, h, drawFn) {
    const s = document.createElement('canvas');
    s.width = w; s.height = h;
    drawFn(s.getContext('2d'));
    return s;
}

function initSurfaces(WIDTH, HEIGHT) {
    // 1. 玩家戰機
    surfaces.player = createSurface(60, 40, c => {
        c.shadowBlur = 10; c.shadowColor = '#0f8';
        c.fillStyle = '#064'; 
        c.beginPath(); c.moveTo(5, 20); c.lineTo(50, 20); c.lineTo(15, 30); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(5, 20); c.lineTo(50, 20); c.lineTo(15, 10); c.closePath(); c.fill();
        c.fillStyle = '#0f8';
        c.beginPath(); c.moveTo(10, 20); c.lineTo(45, 20); c.lineTo(20, 25); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(10, 20); c.lineTo(45, 20); c.lineTo(20, 15); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(25, 20); c.lineTo(35, 20); c.lineTo(28, 17); c.closePath(); c.fill();
    });

    // 2. 隕石
    surfaces.meteor = createSurface(100, 100, c => {
        c.fillStyle = '#443322';
        c.beginPath(); c.moveTo(50, 5); c.lineTo(90, 30); c.lineTo(95, 70); c.lineTo(60, 95); c.lineTo(20, 85); c.lineTo(5, 50); c.lineTo(15, 15); c.closePath(); c.fill();
        c.strokeStyle = '#221100'; c.lineWidth = 5; c.stroke();
        c.fillStyle = '#221100';
        c.beginPath(); c.arc(30, 40, 8, 0, 7); c.fill();
        c.beginPath(); c.arc(70, 60, 12, 0, 7); c.fill();
    });

    // 3. 敵機
    surfaces.scout = createSurface(30, 30, c => {
        c.shadowBlur = 10; c.shadowColor = '#f5c';
        c.fillStyle = '#f5c'; c.beginPath(); c.moveTo(25, 15); c.lineTo(5, 5); c.lineTo(10, 15); c.lineTo(5, 25); c.closePath(); c.fill();
    });
    surfaces.tank = createSurface(50, 50, c => {
        c.shadowBlur = 12; c.shadowColor = '#a3f';
        c.fillStyle = '#305'; c.fillRect(5, 5, 40, 40);
        c.fillStyle = '#a3f'; c.fillRect(10, 15, 30, 20);
        c.fillStyle = '#fff'; c.fillRect(35, 20, 10, 10);
    });

    // 4. 魔王
    surfaces.boss = createSurface(160, 220, c => {
        c.fillStyle = '#1a1a1a';
        c.beginPath(); c.moveTo(80, 10); c.lineTo(150, 110); c.lineTo(130, 210); c.lineTo(80, 180); c.lineTo(30, 210); c.lineTo(10, 110); c.closePath(); c.fill();
        c.fillStyle = '#333';
        c.beginPath(); c.moveTo(80, 30); c.lineTo(130, 110); c.lineTo(80, 160); c.lineTo(30, 110); c.closePath(); c.fill();
        c.shadowBlur = 15; c.shadowColor = '#f00'; c.strokeStyle = '#f00'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(40, 100); c.lineTo(120, 100); c.moveTo(60, 130); c.lineTo(100, 130); c.stroke();
    });

    // 5. UI 星星
    surfaces.starUI = createSurface(30, 30, c => {
        c.fillStyle = '#fc0'; c.shadowBlur = 10; c.shadowColor = '#fc0';
        c.font = '24px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 15, 15);
    });

    // 6. 星空
    surfaces.bgLayers = [0.3, 0.6, 0.9].map(op => createSurface(WIDTH, HEIGHT, c => {
        c.fillStyle = '#fff'; c.globalAlpha = op;
        for(let i=0; i<40; i++) c.fillRect(Math.random()*WIDTH, Math.random()*HEIGHT, 2, 2);
    }));

    // 7. 道具
    const createItemSfc = (color, char) => createSurface(30, 30, c => {
        c.shadowBlur = 10; c.shadowColor = color;
        c.fillStyle = color; c.beginPath(); c.arc(15, 15, 12, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 16px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(char, 15, 15);
    });
    surfaces.itemH = createItemSfc('#0f0', 'H');
    surfaces.itemS = createItemSfc('#0cf', 'S');
    surfaces.itemF = createItemSfc('#ff0', 'F');
}
