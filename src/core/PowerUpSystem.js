import { CONFIG, POWERUP_TYPES } from '../config/config.js';

export class PowerupSystem {
    constructor(map, trapSystem, gameConfig = {}) {
        this.map = map;
        this.trapSystem = trapSystem;
        this.powerups = [];
        this.lastSpawn = 0;
        this.pickupCallbacks = [];
        this.setConfig(gameConfig);
    }

    setConfig(gameConfig = {}) {
        this.powerupSpawnInterval = gameConfig.POWERUP_SPAWN_INTERVAL || 15000;
        this.maxPowerups = gameConfig.MAX_POWERUPS || CONFIG.MAX_POWERUPS;
    }

    reset() {
        this.powerups = [];
        this.lastSpawn = Date.now();
    }

    spawnPowerups() {
        const now = Date.now();
        
        if (now - this.lastSpawn >= this.powerupSpawnInterval && 
            this.powerups.length < this.maxPowerups) {
            
            this.spawnRandomPowerup();
            this.lastSpawn = now;
        }
    }

    spawnRandomPowerup() {
        const types = Object.keys(POWERUP_TYPES);
        const type = types[Math.floor(Math.random() * types.length)];
        const powerupConfig = POWERUP_TYPES[type];

        const position = this.getValidSpawnPosition();

        const powerup = {
            id: Date.now() + Math.random(),
            type: type,
            x: position.x,
            y: position.y,
            config: powerupConfig,
            spawnTime: Date.now()
        };

        this.powerups.push(powerup);
        return powerup;
    }

    getValidSpawnPosition() {
        const maxAttempts = 50;
        
        for (let i = 0; i < maxAttempts; i++) {
            const pos = this.map.getRandomValidPosition();
            
            if (!this.trapSystem.isTrapArea(pos.x, pos.y)) {
                return pos;
            }
        }

        return this.map.getRandomValidPosition();
    }

    getPowerups() {
        return this.powerups;
    }

    checkPickup(playerX, playerY) {
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const powerup = this.powerups[i];
            const dist = Math.sqrt(
                Math.pow(playerX - powerup.x, 2) + 
                Math.pow(playerY - powerup.y, 2)
            );
            
            if (dist <= CONFIG.POWERUP_PICKUP_DISTANCE) {
                const pickedUp = this.powerups.splice(i, 1)[0];
                this.onPickup(pickedUp);
                return pickedUp;
            }
        }
        return null;
    }

    onPickup(powerup) {
        for (const callback of this.pickupCallbacks) {
            callback(powerup);
        }
    }

    onPickupAdd(callback) {
        this.pickupCallbacks.push(callback);
    }

    render(ctx) {
        const now = Date.now();
        
        for (const powerup of this.powerups) {
            this.renderPowerup(ctx, powerup, now);
        }
    }

    renderPowerup(ctx, powerup, now) {
        const config = powerup.config;
        const age = now - powerup.spawnTime;
        
        const pulseScale = 1 + Math.sin(now / 300) * 0.1;
        const baseRadius = 25;
        const radius = baseRadius * pulseScale;
        
        ctx.save();
        
        const outerGlow = ctx.createRadialGradient(
            powerup.x, powerup.y, 0,
            powerup.x, powerup.y, radius + 30
        );
        outerGlow.addColorStop(0, config.color + '40');
        outerGlow.addColorStop(0.5, config.color + '10');
        outerGlow.addColorStop(1, config.color + '00');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(powerup.x, powerup.y, radius + 30, 0, Math.PI * 2);
        ctx.fill();
        
        const innerGlow = ctx.createRadialGradient(
            powerup.x, powerup.y, 0,
            powerup.x, powerup.y, radius
        );
        innerGlow.addColorStop(0, config.color + 'AA');
        innerGlow.addColorStop(0.7, config.color + '44');
        innerGlow.addColorStop(1, config.color + '22');
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(powerup.x, powerup.y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.icon, powerup.x, powerup.y);
        
        const bounceOffset = Math.sin(now / 200) * 5;
        ctx.font = 'bold 11px Microsoft YaHei';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = 3;
        ctx.strokeText(config.name, powerup.x, powerup.y + radius + 15 + bounceOffset);
        ctx.fillText(config.name, powerup.x, powerup.y + radius + 15 + bounceOffset);
        
        ctx.restore();
    }
}
