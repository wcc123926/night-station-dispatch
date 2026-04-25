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
        this.trapEffects = {
            speed: 1,
            safety: 0,
            eventSpeed: 1
        };
        this.trapCooldowns = {};
        this.onTrapEnter = null;
    }

    reset() {
        this.x = CONFIG.MAP_WIDTH / 2;
        this.y = CONFIG.MAP_HEIGHT / 2;
        this.direction = 'down';
        this.isMoving = false;
        this.frame = 0;
        this.speed = this.baseSpeed;
        this.trapEffects = {
            speed: 1,
            safety: 0,
            eventSpeed: 1
        };
        this.trapCooldowns = {};
    }

    update(keys, collisionSystem, trapSystem, gameState) {
        let dx = 0;
        let dy = 0;

        const currentSpeed = this.speed * this.trapEffects.speed;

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

        if (this.isMoving) {
            let newX = this.x + dx;
            let newY = this.y + dy;

            if (collisionSystem) {
                const collision = collisionSystem.checkCollision(
                    newX, newY, this.size
                );

                if (collision) {
                    if (collision.blockedX) {
                        dx = 0;
                    }
                    if (collision.blockedY) {
                        dy = 0;
                    }
                }

                if (dx !== 0) {
                    const xCollision = collisionSystem.checkCollision(
                        this.x + dx, this.y, this.size
                    );
                    if (!xCollision || !xCollision.blockedX) {
                        this.x = this.x + dx;
                    }
                }
                if (dy !== 0) {
                    const yCollision = collisionSystem.checkCollision(
                        this.x, this.y + dy, this.size
                    );
                    if (!yCollision || !yCollision.blockedY) {
                        this.y = this.y + dy;
                    }
                }
            } else {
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
    }

    checkTraps(trapSystem, gameState) {
        const traps = trapSystem.getTrapsAt(this.x, this.y);
        
        for (const trap of traps) {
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
