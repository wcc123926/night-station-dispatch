import { CONFIG, EVENT_TYPES, SHIFT_CONFIG } from '../config/config.js';
import { Player } from './Player.js';
import { Map } from './Map.js';
import { CollisionSystem } from './CollisionSystem.js';
import { TrapSystem } from './TrapSystem.js';
import { EventSystem } from './EventSystem.js';
import { PowerupSystem } from './PowerUpSystem.js';
import { Camera } from './Camera.js';
import { ParticleSystem } from './ParticleSystem.js';
import { UIManager } from './UIManager.js';

export class Game {
    constructor(shiftId = 'evening') {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvasContainer = document.querySelector('.canvas-container');
        
        this.shiftConfig = SHIFT_CONFIG[shiftId] || SHIFT_CONFIG.evening;
        this.shiftId = shiftId;
        
        this.map = new Map();
        this.trapSystem = new TrapSystem(this.map);
        this.collisionSystem = new CollisionSystem(this.map);
        this.player = new Player();
        this.eventSystem = new EventSystem(this.map, this.trapSystem, this.shiftConfig.config);
        this.powerupSystem = new PowerupSystem(this.map, this.trapSystem, this.shiftConfig.config);
        this.camera = new Camera();
        this.particleSystem = new ParticleSystem();
        this.uiManager = new UIManager();
        
        this.state = {
            isRunning: false,
            isPaused: false,
            score: 0,
            safety: this.shiftConfig.config.INITIAL_SAFETY,
            health: this.shiftConfig.config.INITIAL_HEALTH,
            maxHealth: this.shiftConfig.config.INITIAL_HEALTH,
            timeLeft: this.shiftConfig.config.GAME_DURATION,
            shift: this.shiftConfig,
            events: [],
            eventsHandled: 0,
            eventsTimedOut: 0,
            eventsTimedOutByType: {
                congestion: 0,
                malfunction: 0,
                lostItem: 0,
                trainArrival: 0
            },
            keys: {},
            particles: [],
            notifications: [],
            activeBuffs: []
        };

        this.gameTimer = null;
        this.lastFrameTime = Date.now();
        this.setupEventListeners();
        this.player.onTrapEnter = this.onTrapEnter.bind(this);
        this.powerupSystem.onPickupAdd(this.onPowerupPickup.bind(this));
    }
    
    setShift(shiftId) {
        this.shiftConfig = SHIFT_CONFIG[shiftId] || SHIFT_CONFIG.evening;
        this.shiftId = shiftId;
        this.eventSystem.setConfig(this.shiftConfig.config);
        this.powerupSystem.setConfig(this.shiftConfig.config);
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.state.keys[key] = true;
            
            if ((key === 'p' || e.key === 'Escape') && this.state.isRunning) {
                e.preventDefault();
                if (this.state.isPaused) {
                    this.resume();
                } else {
                    this.pause();
                }
                return;
            }
            
            if (this.state.isPaused) {
                return;
            }
            
            if (['q', 'e', 'r', 't'].includes(key) && this.state.isRunning) {
                e.preventDefault();
                this.handleInteraction(key);
            }
        });

        document.addEventListener('keyup', (e) => {
            this.state.keys[e.key.toLowerCase()] = false;
        });

        document.getElementById('startBtn').addEventListener('click', () => this.start());
        document.getElementById('restartBtn').addEventListener('click', () => this.restart());
        document.getElementById('resumeBtn').addEventListener('click', () => this.resume());
        document.getElementById('restartFromPauseBtn').addEventListener('click', () => this.restart());
    }

    start() {
        this.uiManager.showScreen('game');
        
        this.state = {
            isRunning: true,
            isPaused: false,
            score: 0,
            safety: this.shiftConfig.config.INITIAL_SAFETY,
            health: this.shiftConfig.config.INITIAL_HEALTH,
            maxHealth: this.shiftConfig.config.INITIAL_HEALTH,
            timeLeft: this.shiftConfig.config.GAME_DURATION,
            shift: this.shiftConfig,
            events: [],
            eventsHandled: 0,
            eventsTimedOut: 0,
            eventsTimedOutByType: {
                congestion: 0,
                malfunction: 0,
                lostItem: 0,
                trainArrival: 0
            },
            keys: this.state.keys,
            particles: [],
            notifications: [],
            activeBuffs: []
        };

        this.player.reset();
        this.eventSystem.reset();
        this.powerupSystem.reset();
        this.particleSystem.reset();
        this.camera.reset();
        this.lastFrameTime = Date.now();

        this.state.events = this.eventSystem.getEvents();

        this.uiManager.updateHUD(this.state);
        this.gameLoop();

        if (this.gameTimer) {
            clearInterval(this.gameTimer);
        }

        this.gameTimer = setInterval(() => {
            if (this.state.isRunning && !this.state.isPaused) {
                this.state.timeLeft--;
                this.uiManager.updateHUD(this.state);

                if (this.state.timeLeft <= 0) {
                    this.end('time');
                }
            }
        }, 1000);
    }

    restart() {
        this.uiManager.hideScreen('end');
        this.uiManager.hideScreen('pause');
        this.start();
    }

    pause() {
        if (!this.state.isRunning || this.state.isPaused) return;

        this.state.isPaused = true;
        this.uiManager.updatePauseScreen(this.state);
        this.uiManager.showScreen('pause');
    }

    resume() {
        if (!this.state.isPaused) return;

        this.state.isPaused = false;

        const now = Date.now();
        for (const event of this.state.events) {
            event.lastTick = now;
        }
        this.eventSystem.lastEventSpawn = now;

        this.uiManager.hideScreen('pause');
    }

    end(reason) {
        this.state.isRunning = false;
        
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }

        this.state.damageSource = this.player.getPrimaryDamageSource();

        this.uiManager.updateEndScreen(this.state, reason);
        this.uiManager.showScreen('end');
    }

    gameLoop() {
        if (!this.state.isRunning) return;

        if (!this.state.isPaused) {
            this.update();
        }
        this.render();

        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        const now = Date.now();
        const deltaTime = now - this.lastFrameTime;
        this.lastFrameTime = now;

        this.player.update(
            this.state.keys, 
            this.collisionSystem, 
            this.trapSystem,
            this.state,
            deltaTime
        );
        
        this.state.health = this.player.health;
        this.state.activeBuffs = this.player.getActiveBuffs();

        if (this.player.health <= 0) {
            this.end('health');
            return;
        }

        this.camera.update(this.player.x, this.player.y);
        this.eventSystem.spawnEvents();
        this.powerupSystem.spawnPowerups();
        this.state.events = this.eventSystem.getEvents();
        
        this.updateEvents(now);
        this.particleSystem.update();
        this.trapSystem.update();
        this.checkInteraction();
        this.checkPowerupPickup();
        
        this.uiManager.updateHUD(this.state);
    }

    checkPowerupPickup() {
        const powerup = this.powerupSystem.checkPickup(this.player.x, this.player.y);
        if (powerup) {
            this.particleSystem.createParticles(
                powerup.x, 
                powerup.y, 
                powerup.config.color
            );
        }
    }

    onPowerupPickup(powerup) {
        this.player.applyBuff(powerup.config.effect, powerup.config);
        
        let message = powerup.config.description;
        if (powerup.config.effect === 'heal') {
            message = `生命值 +${powerup.config.value}`;
        }
        
        this.uiManager.showNotification(
            'success',
            `获得道具: ${powerup.config.name}`,
            message,
            this.canvasContainer
        );
        this.uiManager.screenFlash('success');
    }

    updateEvents(now) {
        const eventSpeedMultiplier = this.player.getEventSpeedMultiplier();
        const timeoutMultiplier = this.shiftConfig.config.TIMEOUT_SAFETY_MULTIPLIER || 1;
        
        this.state.events = this.state.events.filter(event => {
            const delta = (now - event.lastTick) / 1000;
            event.timeLeft -= delta * eventSpeedMultiplier;
            event.lastTick = now;

            if (event.timeLeft <= 0) {
                const baseSafetyPenalty = event.config.safetyDeduct;
                const safetyPenalty = Math.round(baseSafetyPenalty * timeoutMultiplier);
                this.state.safety = Math.max(0, this.state.safety - safetyPenalty);
                this.state.eventsTimedOut++;
                
                if (this.state.eventsTimedOutByType[event.type] !== undefined) {
                    this.state.eventsTimedOutByType[event.type]++;
                }
                
                const healthPenalty = Math.ceil(safetyPenalty / 2);
                this.player.takeDamage(healthPenalty, 'eventTimeout');
                
                const multiplierHint = timeoutMultiplier !== 1 ? ` (x${timeoutMultiplier})` : '';
                this.uiManager.showNotification(
                    'danger',
                    `事件超时: ${event.config.name}${multiplierHint}`,
                    `安全值 -${safetyPenalty}%, 生命值 -${healthPenalty}`,
                    this.canvasContainer
                );
                this.uiManager.screenFlash('danger');
                
                this.state.safety = Math.max(0, this.state.safety);
                
                return false;
            }
            
            return true;
        });
        
        this.uiManager.updateEventsList(this.state.events);
    }

    checkInteraction() {
        const nearEvent = this.eventSystem.getNearestEvent(
            this.player.x, 
            this.player.y
        );
        
        this.uiManager.showInteractionHint(nearEvent);
    }

    handleInteraction(pressedKey) {
        for (let i = this.state.events.length - 1; i >= 0; i--) {
            const event = this.state.events[i];
            const dist = Math.sqrt(
                Math.pow(this.player.x - event.x, 2) + 
                Math.pow(this.player.y - event.y, 2)
            );
            
            if (dist <= CONFIG.INTERACTION_DISTANCE) {
                if (event.config.key === pressedKey) {
                    this.state.events.splice(i, 1);
                    this.eventSystem.removeEvent(event.id);
                    this.state.score += event.config.points;
                    this.state.eventsHandled++;
                    
                    this.particleSystem.createParticles(
                        event.x, 
                        event.y, 
                        event.config.color
                    );
                    
                    this.uiManager.showNotification(
                        'success',
                        `事件处理成功: ${event.config.name}`,
                        `+${event.config.points} 分`,
                        this.canvasContainer
                    );
                    this.uiManager.screenFlash('success');
                    
                    this.uiManager.updateHUD(this.state);
                    this.uiManager.updateEventsList(this.state.events);
                } else {
                    this.uiManager.showWrongKeyFeedback(
                        event.config.keyDisplay, 
                        this.canvasContainer
                    );
                }
                return;
            }
        }
    }

    onTrapEnter(trap) {
        this.uiManager.showNotification(
            'warning',
            trap.config.hint,
            trap.config.name,
            this.canvasContainer
        );
    }

    render() {
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.fillStyle = '#0f1419';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.save();
        this.camera.apply(this.ctx);

        this.renderGrid();
        this.map.render(this.ctx);
        this.trapSystem.render(this.ctx);
        this.eventSystem.render(this.ctx);
        this.powerupSystem.render(this.ctx);
        this.renderPlayer();
        this.particleSystem.render(this.ctx);

        this.ctx.restore();
    }

    renderGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x < CONFIG.MAP_WIDTH; x += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, CONFIG.MAP_HEIGHT);
            this.ctx.stroke();
        }
        for (let y = 0; y < CONFIG.MAP_HEIGHT; y += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(CONFIG.MAP_WIDTH, y);
            this.ctx.stroke();
        }
    }

    renderPlayer() {
        const player = this.player;
        
        this.ctx.save();
        
        if (player.activeBuffs.shield) {
            const shieldGlow = this.ctx.createRadialGradient(
                player.x, player.y, 0,
                player.x, player.y, 45
            );
            shieldGlow.addColorStop(0, 'rgba(245, 158, 11, 0.3)');
            shieldGlow.addColorStop(0.7, 'rgba(245, 158, 11, 0.1)');
            shieldGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
            this.ctx.fillStyle = shieldGlow;
            this.ctx.beginPath();
            this.ctx.arc(player.x, player.y, 45, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([6, 4]);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        if (player.activeBuffs.speedBoost) {
            const speedGlow = this.ctx.createRadialGradient(
                player.x, player.y, 0,
                player.x, player.y, 55
            );
            speedGlow.addColorStop(0, 'rgba(96, 165, 250, 0.3)');
            speedGlow.addColorStop(0.7, 'rgba(96, 165, 250, 0.1)');
            speedGlow.addColorStop(1, 'rgba(96, 165, 250, 0)');
            this.ctx.fillStyle = speedGlow;
            this.ctx.beginPath();
            this.ctx.arc(player.x, player.y, 55, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        const playerGlow = this.ctx.createRadialGradient(
            player.x, player.y, 0,
            player.x, player.y, 50
        );
        playerGlow.addColorStop(0, 'rgba(96, 165, 250, 0.4)');
        playerGlow.addColorStop(0.5, 'rgba(96, 165, 250, 0.15)');
        playerGlow.addColorStop(1, 'rgba(96, 165, 250, 0)');
        this.ctx.fillStyle = playerGlow;
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, 50, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#60a5fa';
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, player.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#3b82f6';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(player.x - 5, player.y - 3, 4, 0, Math.PI * 2);
        this.ctx.arc(player.x + 5, player.y - 3, 4, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#1e293b';
        this.ctx.beginPath();
        this.ctx.arc(player.x - 5, player.y - 3, 2, 0, Math.PI * 2);
        this.ctx.arc(player.x + 5, player.y - 3, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.renderHealthBar(player);
        
        this.ctx.restore();
    }

    renderHealthBar(player) {
        const healthPercent = player.health / player.maxHealth;
        const barWidth = 40;
        const barHeight = 6;
        const x = player.x - barWidth / 2;
        const y = player.y - player.size / 2 - 15;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.fillRoundedRect(x - 2, y - 2, barWidth + 4, barHeight + 4, 3);
        
        let healthColor = '#10b981';
        if (healthPercent <= 0.3) {
            healthColor = '#ef4444';
        } else if (healthPercent <= 0.5) {
            healthColor = '#f59e0b';
        }
        
        this.ctx.fillStyle = healthColor;
        this.fillRoundedRect(x, y, barWidth * healthPercent, barHeight, 2);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.lineWidth = 1;
        this.strokeRoundedRect(x, y, barWidth, barHeight, 2);
    }

    fillRoundedRect(x, y, width, height, radius) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
    }

    strokeRoundedRect(x, y, width, height, radius) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.stroke();
    }
}
