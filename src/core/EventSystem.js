import { CONFIG, EVENT_TYPES } from '../config/config.js';

export class EventSystem {
    constructor(map, trapSystem, gameConfig = {}) {
        this.map = map;
        this.trapSystem = trapSystem;
        this.events = [];
        this.lastEventSpawn = 0;
        this.setConfig(gameConfig);
    }

    setConfig(gameConfig = {}) {
        this.eventSpawnInterval = gameConfig.EVENT_SPAWN_INTERVAL || 5000;
        this.maxEvents = gameConfig.MAX_EVENTS || 5;
    }

    reset() {
        this.events = [];
        this.lastEventSpawn = Date.now();
    }

    spawnEvents() {
        const now = Date.now();
        
        if (now - this.lastEventSpawn >= this.eventSpawnInterval && 
            this.events.length < this.maxEvents) {
            
            this.spawnRandomEvent();
            this.lastEventSpawn = now;
        }
    }

    spawnRandomEvent() {
        const types = Object.keys(EVENT_TYPES);
        const type = types[Math.floor(Math.random() * types.length)];
        const eventConfig = EVENT_TYPES[type];

        const position = this.getValidSpawnPosition();

        const event = {
            id: Date.now() + Math.random(),
            type: type,
            x: position.x,
            y: position.y,
            timeLeft: eventConfig.duration,
            config: eventConfig,
            lastTick: Date.now()
        };

        this.events.push(event);
        return event;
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

    updateEvents(now) {
        this.events = this.events.filter(event => {
            const delta = (now - event.lastTick) / 1000;
            event.timeLeft -= delta;
            event.lastTick = now;
            return event.timeLeft > 0;
        });
    }

    getEventById(id) {
        return this.events.find(e => e.id === id);
    }

    getEvents() {
        return this.events;
    }

    removeEvent(id) {
        this.events = this.events.filter(e => e.id !== id);
    }

    getNearestEvent(playerX, playerY, maxDistance = CONFIG.INTERACTION_DISTANCE) {
        let nearestEvent = null;
        let nearestDist = Infinity;

        for (const event of this.events) {
            const dist = Math.sqrt(
                Math.pow(playerX - event.x, 2) + 
                Math.pow(playerY - event.y, 2)
            );
            
            if (dist <= maxDistance && dist < nearestDist) {
                nearestDist = dist;
                nearestEvent = event;
            }
        }

        return nearestEvent;
    }

    render(ctx) {
        const now = Date.now();
        
        for (const event of this.events) {
            this.renderEvent(ctx, event, now);
        }
    }

    renderEvent(ctx, event, now) {
        const config = event.config;
        const timeLeft = event.timeLeft;
        const timePercent = timeLeft / config.duration;
        
        let blinkIntensity = 1;
        let blinkSpeed = 1;
        
        if (timeLeft <= 5) {
            blinkIntensity = 0.4;
            blinkSpeed = 0.2;
        } else if (timeLeft <= 10) {
            blinkIntensity = 0.6;
            blinkSpeed = 0.4;
        } else if (timeLeft <= config.duration * 0.3) {
            blinkIntensity = 0.75;
            blinkSpeed = 0.7;
        } else if (timeLeft <= config.duration * 0.6) {
            blinkIntensity = 0.88;
            blinkSpeed = 1;
        } else {
            blinkIntensity = 0.95;
            blinkSpeed = 1.5;
        }
        
        const blinkValue = Math.sin(now / (blinkSpeed * 500)) * 0.5 + 0.5;
        const currentOpacity = blinkIntensity + (1 - blinkIntensity) * blinkValue;
        
        ctx.save();
        ctx.globalAlpha = currentOpacity;
        
        let breatheAmplitude = 3;
        let breatheSpeed = 400;
        
        if (timeLeft <= 5) {
            breatheAmplitude = 10;
            breatheSpeed = 200;
        } else if (timeLeft <= 10) {
            breatheAmplitude = 8;
            breatheSpeed = 250;
        } else if (timeLeft <= config.duration * 0.3) {
            breatheAmplitude = 6;
            breatheSpeed = 300;
        } else if (timeLeft <= config.duration * 0.6) {
            breatheAmplitude = 4;
            breatheSpeed = 350;
        }
        
        const breatheOffset = Math.sin(now / breatheSpeed) * breatheAmplitude;
        const baseRadius = 40;
        const radius = baseRadius + breatheOffset;
        
        const outerGlow = ctx.createRadialGradient(
            event.x, event.y, 0,
            event.x, event.y, radius + 40
        );
        outerGlow.addColorStop(0, config.color + '60');
        outerGlow.addColorStop(0.5, config.color + '20');
        outerGlow.addColorStop(1, config.color + '00');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(event.x, event.y, radius + 40, 0, Math.PI * 2);
        ctx.fill();
        
        const innerGlow = ctx.createRadialGradient(
            event.x, event.y, 0,
            event.x, event.y, radius
        );
        innerGlow.addColorStop(0, config.color + 'CC');
        innerGlow.addColorStop(0.7, config.color + '66');
        innerGlow.addColorStop(1, config.color + '33');
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(event.x, event.y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        const timerColor = timeLeft > 5 ? 
                           (timePercent > 0.5 ? '#10b981' : 
                            timePercent > 0.25 ? '#f59e0b' : '#ef4444') : 
                           '#ef4444';
        
        ctx.beginPath();
        ctx.arc(event.x, event.y, radius + 8, -Math.PI/2, -Math.PI/2 + Math.PI * 2 * timePercent);
        ctx.strokeStyle = timerColor;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        
        if (timeLeft <= 5) {
            ctx.shadowColor = timerColor;
            ctx.shadowBlur = 25;
        } else if (timePercent <= 0.25) {
            ctx.shadowColor = timerColor;
            ctx.shadowBlur = 15;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.lineCap = 'butt';
        
        ctx.beginPath();
        ctx.arc(event.x, event.y, 28, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fill();
        
        ctx.font = 'bold 26px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.icon, event.x, event.y);
        
        const timerText = `${Math.ceil(timeLeft)}秒`;
        
        ctx.font = 'bold 14px Microsoft YaHei';
        const textMetrics = ctx.measureText(timerText);
        const textWidth = textMetrics.width + 24;
        const textHeight = 28;
        const textX = event.x - textWidth / 2;
        const textY = event.y + radius + 15;
        
        const textRadius = 8;
        ctx.beginPath();
        ctx.moveTo(textX + textRadius, textY);
        ctx.lineTo(textX + textWidth - textRadius, textY);
        ctx.quadraticCurveTo(textX + textWidth, textY, textX + textWidth, textY + textRadius);
        ctx.lineTo(textX + textWidth, textY + textHeight - textRadius);
        ctx.quadraticCurveTo(textX + textWidth, textY + textHeight, textX + textWidth - textRadius, textY + textHeight);
        ctx.lineTo(textX + textRadius, textY + textHeight);
        ctx.quadraticCurveTo(textX, textY + textHeight, textX, textY + textHeight - textRadius);
        ctx.lineTo(textX, textY + textRadius);
        ctx.quadraticCurveTo(textX, textY, textX + textRadius, textY);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fill();
        
        ctx.strokeStyle = timerColor;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = timerColor;
        ctx.font = 'bold 14px Microsoft YaHei';
        ctx.textAlign = 'center';
        ctx.fillText(timerText, event.x, textY + textHeight / 2 + 1);
        
        ctx.restore();
    }
}
