import { CONFIG, EVENT_TYPES } from '../config/config.js';
import { Player } from './Player.js';
import { Map } from './Map.js';
import { CollisionSystem } from './CollisionSystem.js';
import { TrapSystem } from './TrapSystem.js';
import { EventSystem } from './EventSystem.js';
import { Camera } from './Camera.js';
import { ParticleSystem } from './ParticleSystem.js';
import { UIManager } from './UIManager.js';

export class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvasContainer = document.querySelector('.canvas-container');
        
        this.map = new Map();
        this.trapSystem = new TrapSystem(this.map);
        this.collisionSystem = new CollisionSystem(this.map);
        this.player = new Player();
        this.eventSystem = new EventSystem(this.map, this.trapSystem);
        this.camera = new Camera();
        this.particleSystem = new ParticleSystem();
        this.uiManager = new UIManager();
        
        this.state = {
            isRunning: false,
            isPaused: false,
            score: 0,
            safety: CONFIG.INITIAL_SAFETY,
            timeLeft: CONFIG.GAME_DURATION,
            events: [],
            eventsHandled: 0,
            eventsTimedOut: 0,
            keys: {},
            particles: [],
            notifications: []
        };

        this.gameTimer = null;
        this.setupEventListeners();
        this.player.onTrapEnter = this.onTrapEnter.bind(this);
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
            safety: CONFIG.INITIAL_SAFETY,
            timeLeft: CONFIG.GAME_DURATION,
            events: [],
            eventsHandled: 0,
            eventsTimedOut: 0,
            keys: this.state.keys,
            particles: [],
            notifications: []
        };

        this.player.reset();
        this.eventSystem.reset();
        this.particleSystem.reset();
        this.camera.reset();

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
        this.player.update(
            this.state.keys, 
            this.collisionSystem, 
            this.trapSystem,
            this.state
        );
        this.camera.update(this.player.x, this.player.y);
        this.eventSystem.spawnEvents();
        this.state.events = this.eventSystem.getEvents();
        
        const now = Date.now();
        this.updateEvents(now);
        this.particleSystem.update();
        this.trapSystem.update();
        this.checkInteraction();
    }

    updateEvents(now) {
        const eventSpeedMultiplier = this.player.getEventSpeedMultiplier();
        
        this.state.events = this.state.events.filter(event => {
            const delta = (now - event.lastTick) / 1000;
            event.timeLeft -= delta * eventSpeedMultiplier;
            event.lastTick = now;

            if (event.timeLeft <= 0) {
                this.state.safety -= event.config.safetyDeduct;
                this.state.eventsTimedOut++;
                
                this.uiManager.showNotification(
                    'danger',
                    `事件超时: ${event.config.name}`,
                    `安全值 -${event.config.safetyDeduct}%`,
                    this.canvasContainer
                );
                this.uiManager.screenFlash('danger');
                
                this.uiManager.updateHUD(this.state);

                if (this.state.safety <= 0) {
                    this.end('safety');
                }
                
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
        
        this.ctx.restore();
    }
}
