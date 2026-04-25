import { CONFIG, EVENT_TYPES } from '../config/config.js';

export class UIManager {
    constructor() {
        this.elements = {
            startScreen: document.getElementById('startScreen'),
            gameScreen: document.getElementById('gameScreen'),
            endScreen: document.getElementById('endScreen'),
            pauseScreen: document.getElementById('pauseScreen'),
            screenFlash: document.getElementById('screenFlash'),
            scoreDisplay: document.getElementById('scoreDisplay'),
            safetyDisplay: document.getElementById('safetyDisplay'),
            timeDisplay: document.getElementById('timeDisplay'),
            eventsDisplay: document.getElementById('eventsDisplay'),
            eventsList: document.getElementById('eventsList'),
            interactionHint: document.getElementById('interactionHint'),
            hintKeyText: document.getElementById('hintKeyText'),
            hintEventName: document.getElementById('hintEventName'),
            endReason: document.getElementById('endReason'),
            finalGrade: document.getElementById('finalGrade'),
            finalScore: document.getElementById('finalScore'),
            eventsHandled: document.getElementById('eventsHandled'),
            eventsTimedOut: document.getElementById('eventsTimedOut'),
            finalSafety: document.getElementById('finalSafety'),
            pauseScore: document.getElementById('pauseScore'),
            pauseTime: document.getElementById('pauseTime'),
            pauseEvents: document.getElementById('pauseEvents')
        };
    }

    showScreen(screenName) {
        this.elements.startScreen.classList.add('hidden');
        this.elements.gameScreen.classList.add('hidden');
        this.elements.endScreen.classList.add('hidden');
        this.elements.pauseScreen.classList.add('hidden');

        switch (screenName) {
            case 'start':
                this.elements.startScreen.classList.remove('hidden');
                break;
            case 'game':
                this.elements.gameScreen.classList.remove('hidden');
                break;
            case 'end':
                this.elements.endScreen.classList.remove('hidden');
                break;
            case 'pause':
                this.elements.pauseScreen.classList.remove('hidden');
                break;
        }
    }

    hideScreen(screenName) {
        switch (screenName) {
            case 'start':
                this.elements.startScreen.classList.add('hidden');
                break;
            case 'game':
                this.elements.gameScreen.classList.add('hidden');
                break;
            case 'end':
                this.elements.endScreen.classList.add('hidden');
                break;
            case 'pause':
                this.elements.pauseScreen.classList.add('hidden');
                break;
        }
    }

    updateHUD(gameState) {
        this.elements.scoreDisplay.textContent = gameState.score;
        this.updateSafetyDisplay(gameState.safety);
        this.elements.timeDisplay.textContent = this.formatTime(gameState.timeLeft);
        this.elements.eventsDisplay.textContent = gameState.events.length;
    }

    updateSafetyDisplay(safety) {
        const display = this.elements.safetyDisplay;
        display.textContent = `${Math.floor(safety)}%`;
        
        display.classList.remove('warning', 'danger');
        if (safety <= 30) {
            display.classList.add('danger');
        } else if (safety <= 50) {
            display.classList.add('warning');
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    updateEventsList(events) {
        const list = this.elements.eventsList;
        
        if (events.length === 0) {
            list.innerHTML = `
                <p style="color: var(--text-secondary); font-size: 13px; text-align: center; padding: 30px;">
                    🎯 暂无待处理事件
                </p>
            `;
            return;
        }

        list.innerHTML = events.map(event => {
            const config = event.config;
            const timeLeft = Math.ceil(event.timeLeft);
            const timePercent = event.timeLeft / config.duration;
            
            let timerClass = '';
            if (timeLeft <= 2) {
                timerClass = 'critical';
            } else if (timeLeft <= 3) {
                timerClass = 'urgent';
            } else if (timeLeft <= 5) {
                timerClass = 'danger';
            } else if (timePercent <= 0.3) {
                timerClass = 'warning';
            }

            return `
                <div class="event-item ${event.type}">
                    <div class="event-header">
                        <div class="event-name">
                            <span>${config.icon}</span>
                            <span>${config.name}</span>
                        </div>
                        <div class="event-timer ${timerClass}">${timeLeft}秒</div>
                    </div>
                    <div class="event-description">${config.description}</div>
                    <div class="event-points">+${config.points} 分 | 按 ${config.keyDisplay}</div>
                </div>
            `;
        }).join('');
    }

    showInteractionHint(event) {
        if (!event) {
            this.elements.interactionHint.classList.add('hidden');
            return;
        }

        this.elements.interactionHint.classList.remove('hidden');
        this.elements.hintKeyText.textContent = `按 ${event.config.keyDisplay} 处理`;
        this.elements.hintEventName.textContent = event.config.name;
    }

    hideInteractionHint() {
        this.elements.interactionHint.classList.add('hidden');
    }

    showNotification(type, title, message, container) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <h4>${title}</h4>
            <p>${message}</p>
        `;

        container.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            notification.style.transition = 'all 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    showWrongKeyFeedback(correctKey, canvasContainer) {
        const existingHint = canvasContainer.querySelector('.wrong-key-hint');
        if (existingHint) {
            existingHint.remove();
        }

        const hint = document.createElement('div');
        hint.className = 'wrong-key-hint';
        hint.textContent = `按错了！应该按 ${correctKey}`;
        
        canvasContainer.appendChild(hint);

        setTimeout(() => {
            hint.remove();
        }, 1000);
    }

    screenFlash(type) {
        this.elements.screenFlash.classList.remove('success', 'danger');
        this.elements.screenFlash.classList.add(type);
        
        setTimeout(() => {
            this.elements.screenFlash.classList.remove(type);
        }, 600);
    }

    updatePauseScreen(gameState) {
        this.elements.pauseScore.textContent = gameState.score;
        
        const minutes = Math.floor(gameState.timeLeft / 60);
        const seconds = gameState.timeLeft % 60;
        this.elements.pauseTime.textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        this.elements.pauseEvents.textContent = gameState.events.length;
    }

    updateEndScreen(gameState, reason) {
        const endReasons = {
            time: '时间耗尽',
            safety: '安全值归零'
        };
        
        this.elements.endReason.textContent = endReasons[reason] || '游戏结束';
        this.elements.finalScore.textContent = gameState.score;
        this.elements.eventsHandled.textContent = gameState.eventsHandled;
        this.elements.eventsTimedOut.textContent = gameState.eventsTimedOut;
        this.elements.finalSafety.textContent = `${Math.floor(gameState.safety)}%`;

        let grade = 'F';
        if (gameState.score >= 200) grade = 'A';
        else if (gameState.score >= 150) grade = 'B';
        else if (gameState.score >= 100) grade = 'C';
        else if (gameState.score >= 50) grade = 'D';

        this.elements.finalGrade.textContent = grade;
        this.elements.finalGrade.className = `grade ${grade}`;
    }
}
