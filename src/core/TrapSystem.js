import { CONFIG, TRAP_TYPES } from '../config/config.js';

export class TrapSystem {
    constructor(map) {
        this.map = map;
        this.traps = [];
        this.trapEffects = [];
        this.generate();
    }

    generate() {
        this.traps = [];

        this.traps.push({
            type: 'slippery',
            x: 200,
            y: 180,
            width: 120,
            height: 80,
            config: TRAP_TYPES.slippery
        });

        this.traps.push({
            type: 'slippery',
            x: 800,
            y: 180,
            width: 100,
            height: 80,
            config: TRAP_TYPES.slippery
        });

        this.traps.push({
            type: 'maintenance',
            x: 500,
            y: 680,
            width: 160,
            height: 60,
            config: TRAP_TYPES.maintenance
        });

        this.traps.push({
            type: 'maintenance',
            x: 900,
            y: 180,
            width: 100,
            height: 80,
            config: TRAP_TYPES.maintenance
        });

        this.traps.push({
            type: 'crowded',
            x: 300,
            y: 420,
            width: 140,
            height: 80,
            config: TRAP_TYPES.crowded
        });

        this.traps.push({
            type: 'crowded',
            x: 700,
            y: 420,
            width: 140,
            height: 80,
            config: TRAP_TYPES.crowded
        });
    }

    getTraps() {
        return this.traps;
    }

    getTrapsAt(x, y) {
        return this.traps.filter(trap => 
            x >= trap.x && x <= trap.x + trap.width &&
            y >= trap.y && y <= trap.y + trap.height
        );
    }

    isInTrap(x, y) {
        return this.getTrapsAt(x, y).length > 0;
    }

    isTrapArea(x, y, radius = 50) {
        for (const trap of this.traps) {
            const trapCenterX = trap.x + trap.width / 2;
            const trapCenterY = trap.y + trap.height / 2;
            
            const dist = Math.sqrt(
                Math.pow(x - trapCenterX, 2) +
                Math.pow(y - trapCenterY, 2)
            );
            
            if (dist < radius) {
                return true;
            }
        }
        return false;
    }

    addTrapEffect(trap, x, y) {
        this.trapEffects.push({
            trap: trap,
            x: x,
            y: y,
            startTime: Date.now(),
            duration: 2000
        });
    }

    update() {
        const now = Date.now();
        this.trapEffects = this.trapEffects.filter(
            effect => now - effect.startTime < effect.duration
        );
    }

    render(ctx) {
        const now = Date.now();

        for (const trap of this.traps) {
            ctx.save();
            
            const pulseIntensity = 0.15 + Math.sin(now / 1000) * 0.05;
            ctx.globalAlpha = 0.6 + pulseIntensity;

            switch (trap.type) {
                case 'slippery':
                    this.renderSlippery(ctx, trap, now);
                    break;
                case 'maintenance':
                    this.renderMaintenance(ctx, trap, now);
                    break;
                case 'crowded':
                    this.renderCrowded(ctx, trap, now);
                    break;
            }

            ctx.restore();
        }
    }

    renderSlippery(ctx, trap, now) {
        const gradient = ctx.createLinearGradient(
            trap.x, trap.y,
            trap.x + trap.width, trap.y + trap.height
        );
        gradient.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
        gradient.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
        gradient.addColorStop(1, 'rgba(56, 189, 248, 0.3)');

        ctx.fillStyle = gradient;
        ctx.fillRect(trap.x, trap.y, trap.width, trap.height);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 4]);
        ctx.strokeRect(trap.x, trap.y, trap.width, trap.height);
        ctx.setLineDash([]);

        const dropOffset = (now / 50) % 40;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let i = 0; i < 3; i++) {
            const dropX = trap.x + 20 + i * 40 + Math.sin(now / 500 + i) * 5;
            const dropY = trap.y + trap.height / 2 + Math.sin(now / 300 + i * 2) * 10;
            ctx.beginPath();
            ctx.arc(dropX, dropY, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = '#fff';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('💧 湿滑', trap.x + trap.width / 2, trap.y + trap.height / 2 + 6);
    }

    renderMaintenance(ctx, trap, now) {
        const flashAlpha = 0.3 + Math.sin(now / 300) * 0.15;
        const gradient = ctx.createLinearGradient(
            trap.x, trap.y,
            trap.x, trap.y + trap.height
        );
        gradient.addColorStop(0, `rgba(249, 115, 22, ${flashAlpha})`);
        gradient.addColorStop(1, `rgba(234, 88, 12, ${flashAlpha - 0.1})`);

        ctx.fillStyle = gradient;
        ctx.fillRect(trap.x, trap.y, trap.width, trap.height);

        ctx.strokeStyle = 'rgba(249, 115, 22, 0.7)';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 6]);
        ctx.strokeRect(trap.x, trap.y, trap.width, trap.height);
        ctx.setLineDash([]);

        const stripeOffset = (now / 20) % 40;
        ctx.save();
        ctx.beginPath();
        ctx.rect(trap.x, trap.y, trap.width, trap.height);
        ctx.clip();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 4;
        for (let x = trap.x - 40 + stripeOffset; x < trap.x + trap.width + 40; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, trap.y);
            ctx.lineTo(x - 40, trap.y + trap.height);
            ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = '#fff';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🔧 维修', trap.x + trap.width / 2, trap.y + trap.height / 2 + 6);
    }

    renderCrowded(ctx, trap, now) {
        const pulseScale = 1 + Math.sin(now / 400) * 0.05;
        const gradient = ctx.createRadialGradient(
            trap.x + trap.width / 2, trap.y + trap.height / 2, 0,
            trap.x + trap.width / 2, trap.y + trap.height / 2, Math.max(trap.width, trap.height) / 2
        );
        gradient.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
        gradient.addColorStop(0.7, 'rgba(168, 85, 247, 0.2)');
        gradient.addColorStop(1, 'rgba(168, 85, 247, 0.05)');

        ctx.fillStyle = gradient;
        ctx.fillRect(trap.x, trap.y, trap.width, trap.height);

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(trap.x, trap.y, trap.width, trap.height);
        ctx.setLineDash([]);

        const peoplePositions = [
            { x: trap.x + trap.width * 0.2, y: trap.y + trap.height * 0.3 },
            { x: trap.x + trap.width * 0.4, y: trap.y + trap.height * 0.6 },
            { x: trap.x + trap.width * 0.6, y: trap.y + trap.height * 0.4 },
            { x: trap.x + trap.width * 0.8, y: trap.y + trap.height * 0.7 }
        ];

        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        for (let i = 0; i < peoplePositions.length; i++) {
            const pos = peoplePositions[i];
            const bobOffset = Math.sin(now / 300 + i) * 3;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y + bobOffset, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(pos.x - 4, pos.y + bobOffset + 5, 8, 12);
        }

        ctx.fillStyle = '#fff';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('👥 拥挤', trap.x + trap.width / 2, trap.y + trap.height / 2 + 6);
    }
}
