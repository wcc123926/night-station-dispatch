import { CONFIG } from '../config/config.js';

export class Map {
    constructor() {
        this.elements = [];
        this.obstacles = [];
        this.generate();
    }

    generate() {
        this.elements = [];
        this.obstacles = [];

        for (let x = 0; x < CONFIG.MAP_WIDTH; x += CONFIG.TILE_SIZE) {
            const wallTop = { type: 'wall', x: x, y: 0, width: CONFIG.TILE_SIZE, height: CONFIG.TILE_SIZE };
            const wallBottom = { type: 'wall', x: x, y: CONFIG.MAP_HEIGHT - CONFIG.TILE_SIZE, width: CONFIG.TILE_SIZE, height: CONFIG.TILE_SIZE };
            this.elements.push(wallTop);
            this.elements.push(wallBottom);
            this.obstacles.push(wallTop);
            this.obstacles.push(wallBottom);
        }

        for (let y = 0; y < CONFIG.MAP_HEIGHT; y += CONFIG.TILE_SIZE) {
            const wallLeft = { type: 'wall', x: 0, y: y, width: CONFIG.TILE_SIZE, height: CONFIG.TILE_SIZE };
            const wallRight = { type: 'wall', x: CONFIG.MAP_WIDTH - CONFIG.TILE_SIZE, y: y, width: CONFIG.TILE_SIZE, height: CONFIG.TILE_SIZE };
            this.elements.push(wallLeft);
            this.elements.push(wallRight);
            this.obstacles.push(wallLeft);
            this.obstacles.push(wallRight);
        }

        const platform1 = { type: 'platform', x: 40, y: 240, width: 1120, height: 120 };
        const platform2 = { type: 'platform', x: 40, y: 540, width: 1120, height: 120 };
        this.elements.push(platform1);
        this.elements.push(platform2);
        this.obstacles.push(platform1);
        this.obstacles.push(platform2);

        const track = { type: 'track', x: 40, y: 360, width: 1120, height: 180 };
        this.elements.push(track);
        this.obstacles.push(track);

        const kiosks = [
            { type: 'kiosk', x: 80, y: 80, width: 60, height: 60, name: '售票厅' },
            { type: 'kiosk', x: 300, y: 80, width: 60, height: 60, name: '服务台' },
            { type: 'kiosk', x: 520, y: 80, width: 60, height: 60, name: '便利店' },
            { type: 'kiosk', x: 740, y: 80, width: 60, height: 60, name: 'ATM' },
            { type: 'kiosk', x: 960, y: 80, width: 60, height: 60, name: '出口' },
            { type: 'kiosk', x: 80, y: 740, width: 60, height: 60, name: '入口' },
            { type: 'kiosk', x: 300, y: 740, width: 60, height: 60, name: '洗手间' },
            { type: 'kiosk', x: 520, y: 740, width: 60, height: 60, name: '问询处' },
            { type: 'kiosk', x: 740, y: 740, width: 60, height: 60, name: '商店' },
            { type: 'kiosk', x: 960, y: 740, width: 60, height: 60, name: '出口' }
        ];

        for (const kiosk of kiosks) {
            this.elements.push(kiosk);
            this.obstacles.push(kiosk);
        }

        for (let i = 0; i < 8; i++) {
            const seat1 = { type: 'seat', x: 120 + i * 120, y: 140, width: 40, height: 40 };
            const seat2 = { type: 'seat', x: 120 + i * 120, y: 700, width: 40, height: 40 };
            this.elements.push(seat1);
            this.elements.push(seat2);
            this.obstacles.push(seat1);
            this.obstacles.push(seat2);
        }
    }

    getElements() {
        return this.elements;
    }

    getObstacles() {
        return this.obstacles;
    }

    isInObstacle(x, y) {
        for (const obstacle of this.obstacles) {
            if (x >= obstacle.x && x <= obstacle.x + obstacle.width &&
                y >= obstacle.y && y <= obstacle.y + obstacle.height) {
                return true;
            }
        }
        return false;
    }

    getValidSpawnAreas() {
        return [
            { x: 160, y: 160, w: 880, h: 40 },
            { x: 160, y: 400, w: 880, h: 100 },
            { x: 160, y: 660, w: 880, h: 40 }
        ];
    }

    getRandomValidPosition() {
        const areas = this.getValidSpawnAreas();
        const maxAttempts = 100;

        for (let i = 0; i < maxAttempts; i++) {
            const area = areas[Math.floor(Math.random() * areas.length)];
            const x = area.x + Math.random() * area.w;
            const y = area.y + Math.random() * area.h;

            if (!this.isInObstacle(x, y)) {
                return { x, y };
            }
        }

        return { x: CONFIG.MAP_WIDTH / 2, y: 160 };
    }

    render(ctx) {
        for (const element of this.elements) {
            ctx.save();
            
            switch (element.type) {
                case 'wall':
                    const wallGradient = ctx.createLinearGradient(
                        element.x, element.y, 
                        element.x + element.width, element.y + element.height
                    );
                    wallGradient.addColorStop(0, '#3d4a5c');
                    wallGradient.addColorStop(1, '#2d3a4a');
                    ctx.fillStyle = wallGradient;
                    ctx.fillRect(element.x, element.y, element.width, element.height);
                    ctx.strokeStyle = '#1a202c';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(element.x, element.y, element.width, element.height);
                    
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
                    ctx.setLineDash([4, 4]);
                    ctx.strokeRect(element.x + 4, element.y + 4, element.width - 8, element.height - 8);
                    ctx.setLineDash([]);
                    break;
                    
                case 'platform':
                    const platformGradient = ctx.createLinearGradient(
                        element.x, element.y, 
                        element.x, element.y + element.height
                    );
                    platformGradient.addColorStop(0, '#3d4a5c');
                    platformGradient.addColorStop(1, '#2d3a4a');
                    ctx.fillStyle = platformGradient;
                    ctx.fillRect(element.x, element.y, element.width, element.height);
                    
                    ctx.strokeStyle = '#fbbf24';
                    ctx.lineWidth = 3;
                    ctx.setLineDash([12, 6]);
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(element.x, element.y);
                    ctx.lineTo(element.x + element.width, element.y);
                    ctx.moveTo(element.x, element.y + element.height);
                    ctx.lineTo(element.x + element.width, element.y + element.height);
                    ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.lineCap = 'butt';
                    
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
                    for (let x = element.x; x < element.x + element.width; x += 20) {
                        ctx.fillRect(x, element.y, 1, element.height);
                    }
                    break;
                    
                case 'track':
                    ctx.fillStyle = '#0a0e12';
                    ctx.fillRect(element.x, element.y, element.width, element.height);
                    
                    ctx.strokeStyle = '#4a5568';
                    ctx.lineWidth = 4;
                    for (let i = 0; i < 3; i++) {
                        ctx.beginPath();
                        ctx.moveTo(element.x, element.y + 30 + i * 30);
                        ctx.lineTo(element.x + element.width, element.y + 30 + i * 30);
                        ctx.stroke();
                    }
                    
                    ctx.fillStyle = '#3d4a5c';
                    for (let x = element.x; x < element.x + element.width; x += 28) {
                        ctx.fillRect(x, element.y + 18, 12, element.height - 36);
                        
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                        ctx.fillRect(x + 2, element.y + 20, 8, 2);
                        ctx.fillStyle = '#3d4a5c';
                    }
                    break;
                    
                case 'kiosk':
                    const kioskGradient = ctx.createLinearGradient(
                        element.x, element.y, 
                        element.x + element.width, element.y + element.height
                    );
                    kioskGradient.addColorStop(0, '#5a6778');
                    kioskGradient.addColorStop(1, '#4a5568');
                    ctx.fillStyle = kioskGradient;
                    
                    const radius = 8;
                    ctx.beginPath();
                    ctx.moveTo(element.x + radius, element.y);
                    ctx.lineTo(element.x + element.width - radius, element.y);
                    ctx.quadraticCurveTo(element.x + element.width, element.y, element.x + element.width, element.y + radius);
                    ctx.lineTo(element.x + element.width, element.y + element.height - radius);
                    ctx.quadraticCurveTo(element.x + element.width, element.y + element.height, element.x + element.width - radius, element.y + element.height);
                    ctx.lineTo(element.x + radius, element.y + element.height);
                    ctx.quadraticCurveTo(element.x, element.y + element.height, element.x, element.y + element.height - radius);
                    ctx.lineTo(element.x, element.y + radius);
                    ctx.quadraticCurveTo(element.x, element.y, element.x + radius, element.y);
                    ctx.fill();
                    
                    ctx.strokeStyle = '#718096';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    
                    ctx.fillStyle = '#e2e8f0';
                    ctx.font = 'bold 11px Microsoft YaHei';
                    ctx.textAlign = 'center';
                    ctx.fillText(element.name, element.x + element.width/2, element.y + element.height/2 + 4);
                    break;
                    
                case 'seat':
                    ctx.fillStyle = '#3d4a5c';
                    ctx.fillRect(element.x, element.y, element.width, element.height);
                    ctx.strokeStyle = '#2d3a4a';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(element.x, element.y, element.width, element.height);
                    
                    ctx.fillStyle = '#5a6778';
                    ctx.fillRect(element.x + 6, element.y + 6, element.width - 12, element.height - 12);
                    
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                    ctx.fillRect(element.x + 6, element.y + 6, element.width - 12, 3);
                    break;
            }
            
            ctx.restore();
        }
    }
}
