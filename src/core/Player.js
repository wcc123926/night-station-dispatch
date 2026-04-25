import { CONFIG } from '../config/config.js';

export class Player {
    constructor() {
        this.x = CONFIG.MAP_WIDTH / 2;
        this.y = CONFIG.MAP_HEIGHT / 2;
        this.direction = 'down';
        this.isMoving = false;
        this.frame = 0;
        this.size = CONFIG.PLAYER_SIZE;
        this.speed = CONFIG.PLAYER_SPEED;
        this.baseSpeed = CONFIG.PLAYER_SPEED;
        this.health = CONFIG.INITIAL_HEALTH;
        this.maxHealth = CONFIG.INITIAL_HEALTH;
        this.trapEffects = {
            speed: 1,
            safety: 0,
            eventSpeed: 1
        };
        this.trapCooldowns = {};
        this.onTrapEnter = null;
        this.maintenanceStayTimer = 0;
        this.maintenanceDamageCooldown = 0;
        this.obstaclePushTimer = 0;
        this.activeBuffs = {};
        this.damageSources = {
            maintenance: 0,
            obstacle: 0,
            eventTimeout: 0
        };
    }

    reset() {
        this.x = CONFIG.MAP_WIDTH / 2;
        this.y = CONFIG.MAP_HEIGHT / 2;
        this.direction = 'down';
        this.isMoving = false;
        this.frame = 0;
        this.speed = this.baseSpeed;
        this.health = this.maxHealth;
        this.trapEffects = {
            speed: 1,
            safety: 0,
            eventSpeed: 1
        };
        this.trapCooldowns = {};
        this.maintenanceStayTimer = 0;
        this.maintenanceDamageCooldown = 0;
        this.obstaclePushTimer = 0;
        this.activeBuffs = {};
        this.damageSources = {
            maintenance: 0,
            obstacle: 0,
            eventTimeout: 0
        };
    }

    update(keys, collisionSystem, trapSystem, gameState, deltaTime = 16) {
        let dx = 0;
        let dy = 0;

        let speedMultiplier = this.trapEffects.speed;
        if (this.activeBuffs.speedBoost) {
            speedMultiplier *= this.activeBuffs.speedBoost.value;
        }
        const currentSpeed = this.speed * speedMultiplier;

        if (keys['w'] || keys['arrowup']) {
            dy = -currentSpeed;
            this.direction = 'up';
        }
        if (keys['s'] || keys['arrowdown']) {
            dy = currentSpeed;
            this.direction = 'down';
        }
        if (keys['a'] || keys['arrowleft']) {
            dx = -currentSpeed;
            this.direction = 'left';
        }
        if (keys['d'] || keys['arrowright']) {
            dx = currentSpeed;
            this.direction = 'right';
        }

        this.isMoving = dx !== 0 || dy !== 0;

        let blocked = false;
        if (this.isMoving) {
            if (collisionSystem) {
                if (dx !== 0) {
                    const xCollision = collisionSystem.checkCollision(
                        this.x + dx, this.y, this.size
                    );
                    if (!xCollision || !xCollision.blockedX) {
                        this.x = this.x + dx;
                    } else {
                        blocked = true;
                    }
                }
                if (dy !== 0) {
                    const yCollision = collisionSystem.checkCollision(
                        this.x, this.y + dy, this.size
                    );
                    if (!yCollision || !yCollision.blockedY) {
                        this.y = this.y + dy;
                    } else {
                        blocked = true;
                    }
                }
            } else {
                let newX = this.x + dx;
                let newY = this.y + dy;
                if (newX > this.size && newX < CONFIG.MAP_WIDTH - this.size) {
                    this.x = newX;
                }
                if (newY > this.size && newY < CONFIG.MAP_HEIGHT - this.size) {
                    this.y = newY;
                }
            }

            if (trapSystem && gameState) {
                this.checkTraps(trapSystem, gameState);
            }

            this.frame = (this.frame + 0.15) % 4;
        }

        this.updateBlockedTimer(blocked, deltaTime);
        this.updateMaintenanceTimer(trapSystem, deltaTime);
        this.updateBuffExpiration();
    }

    updateBlockedTimer(blocked, deltaTime) {
        if (blocked) {
            this.obstaclePushTimer += deltaTime;
            if (this.obstaclePushTimer >= CONFIG.OBSTACLE_PUSH_DAMAGE_THRESHOLD) {
                this.takeDamage(CONFIG.OBSTACLE_PUSH_DAMAGE_AMOUNT, 'obstacle');
                this.obstaclePushTimer = 0;
            }
        } else {
            this.obstaclePushTimer = Math.max(0, this.obstaclePushTimer - deltaTime);
        }
    }

    updateMaintenanceTimer(trapSystem, deltaTime) {
        if (!trapSystem) return;

        const traps = trapSystem.getTrapsAt(this.x, this.y);
        const inMaintenance = traps.some(trap => trap.type === 'maintenance');
        const hasShield = this.activeBuffs.shield !== undefined;

        if (inMaintenance && !hasShield) {
            this.maintenanceStayTimer += deltaTime;
            
            const now = Date.now();
            if (this.maintenanceStayTimer >= CONFIG.MAINTENANCE_DAMAGE_THRESHOLD) {
                if (now - this.maintenanceDamageCooldown >= CONFIG.MAINTENANCE_DAMAGE_COOLDOWN) {
                    this.takeDamage(CONFIG.MAINTENANCE_DAMAGE_AMOUNT, 'maintenance');
                    this.maintenanceDamageCooldown = now;
                }
            }
        } else {
            this.maintenanceStayTimer = Math.max(0, this.maintenanceStayTimer - deltaTime);
        }
    }

    updateBuffExpiration() {
        const now = Date.now();
        const buffKeys = Object.keys(this.activeBuffs);
        
        for (const key of buffKeys) {
            const buff = this.activeBuffs[key];
            if (buff && now >= buff.expirationTime) {
                delete this.activeBuffs[key];
            }
        }
    }

    takeDamage(amount, source) {
        this.health = Math.max(0, this.health - amount);
        
        if (source && this.damageSources[source] !== undefined) {
            this.damageSources[source] += amount;
        }
        
        return this.health <= 0;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
        return this.health;
    }

    applyBuff(type, config) {
        const now = Date.now();
        
        switch (type) {
            case 'heal':
                this.heal(config.value);
                break;
            case 'speedBoost':
                this.activeBuffs.speedBoost = {
                    value: config.value,
                    expirationTime: now + config.duration,
                    config: config
                };
                break;
            case 'shield':
                this.activeBuffs.shield = {
                    expirationTime: now + config.duration,
                    config: config
                };
                break;
        }
    }

    getActiveBuffs() {
        const now = Date.now();
        const result = [];
        
        for (const [type, buff] of Object.entries(this.activeBuffs)) {
            if (buff && buff.config) {
                result.push({
                    type: type,
                    remainingTime: Math.max(0, buff.expirationTime - now),
                    config: buff.config
                });
            }
        }
        
        return result;
    }

    getPrimaryDamageSource() {
        let maxDamage = 0;
        let primarySource = 'unknown';
        
        for (const [source, amount] of Object.entries(this.damageSources)) {
            if (amount > maxDamage) {
                maxDamage = amount;
                primarySource = source;
            }
        }
        
        return { source: primarySource, amount: maxDamage };
    }

    checkTraps(trapSystem, gameState) {
        const traps = trapSystem.getTrapsAt(this.x, this.y);
        
        for (const trap of traps) {
            if (trap.type === 'maintenance') {
                continue;
            }
            
            const now = Date.now();
            const cooldownKey = `trap_${trap.type}`;
            
            if (!this.trapCooldowns[cooldownKey] || 
                now - this.trapCooldowns[cooldownKey] > trap.config.cooldown) {
                
                this.trapCooldowns[cooldownKey] = now;
                this.applyTrapEffect(trap, gameState);
                
                if (this.onTrapEnter) {
                    this.onTrapEnter(trap);
                }
            }
        }
    }

    applyTrapEffect(trap, gameState) {
        const config = trap.config;
        
        switch (config.effect) {
            case 'speed':
                this.trapEffects.speed = config.value;
                setTimeout(() => {
                    this.trapEffects.speed = 1;
                }, 2000);
                break;
                
            case 'safety':
                if (gameState) {
                    gameState.safety = Math.max(0, gameState.safety - config.value);
                }
                break;
                
            case 'eventSpeed':
                this.trapEffects.eventSpeed = config.value;
                setTimeout(() => {
                    this.trapEffects.eventSpeed = 1;
                }, 3000);
                break;
        }
    }

    getEventSpeedMultiplier() {
        return this.trapEffects.eventSpeed;
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    getBounds() {
        const halfSize = this.size / 2;
        return {
            left: this.x - halfSize,
            right: this.x + halfSize,
            top: this.y - halfSize,
            bottom: this.y + halfSize
        };
    }
}
