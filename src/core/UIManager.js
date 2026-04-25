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
            healthDisplay: document.getElementById('healthDisplay'),
            healthBar: document.getElementById('healthBar'),
            healthBarFill: document.getElementById('healthBarFill'),
            timeDisplay: document.getElementById('timeDisplay'),
            eventsDisplay: document.getElementById('eventsDisplay'),
            shiftDisplay: document.getElementById('shiftDisplay'),
            buffsContainer: document.getElementById('buffsContainer'),
            eventsList: document.getElementById('eventsList'),
            interactionHint: document.getElementById('interactionHint'),
            hintKeyText: document.getElementById('hintKeyText'),
            hintEventName: document.getElementById('hintEventName'),
            endReason: document.getElementById('endReason'),
            endShiftDisplay: document.getElementById('endShiftDisplay'),
            endDamageSource: document.getElementById('endDamageSource'),
            timeoutDetails: document.getElementById('timeoutDetails'),
            timeoutList: document.getElementById('timeoutList'),
            finalGrade: document.getElementById('finalGrade'),
            gradeMessage: document.getElementById('gradeMessage'),
            finalScore: document.getElementById('finalScore'),
            eventsHandled: document.getElementById('eventsHandled'),
            eventsTimedOut: document.getElementById('eventsTimedOut'),
            finalSafety: document.getElementById('finalSafety'),
            finalHealth: document.getElementById('finalHealth'),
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
        this.updateHealthDisplay(gameState.health, gameState.maxHealth);
        this.elements.timeDisplay.textContent = this.formatTime(gameState.timeLeft);
        this.elements.eventsDisplay.textContent = gameState.events.length;
        
        if (gameState.shift && this.elements.shiftDisplay) {
            this.elements.shiftDisplay.textContent = gameState.shift.name;
            this.elements.shiftDisplay.className = 'value shift-value';
            this.elements.shiftDisplay.classList.add(gameState.shift.id);
        }
        
        if (gameState.activeBuffs) {
            this.updateBuffsDisplay(gameState.activeBuffs);
        }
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

    updateHealthDisplay(health, maxHealth) {
        if (this.elements.healthDisplay) {
            this.elements.healthDisplay.textContent = `${Math.floor(health)}/${maxHealth}`;
        }
        
        if (this.elements.healthBarFill) {
            const percent = health / maxHealth;
            this.elements.healthBarFill.style.width = `${percent * 100}%`;
            
            this.elements.healthBarFill.classList.remove('warning', 'danger');
            if (percent <= 0.3) {
                this.elements.healthBarFill.classList.add('danger');
            } else if (percent <= 0.5) {
                this.elements.healthBarFill.classList.add('warning');
            }
        }
    }

    updateBuffsDisplay(buffs) {
        if (!this.elements.buffsContainer) return;
        
        const buffElements = buffs.map(buff => {
            const remainingSeconds = Math.ceil(buff.remainingTime / 1000);
            let bgColor = '';
            let textColor = '';
            
            switch (buff.type) {
                case 'speedBoost':
                    bgColor = 'rgba(96, 165, 250, 0.3)';
                    textColor = '#60a5fa';
                    break;
                case 'shield':
                    bgColor = 'rgba(245, 158, 11, 0.3)';
                    textColor = '#f59e0b';
                    break;
                default:
                    bgColor = 'rgba(255, 255, 255, 0.2)';
                    textColor = '#fff';
            }
            
            return `
                <div class="buff-item" style="background: ${bgColor}; border-color: ${textColor};">
                    <span class="buff-icon">${buff.config.icon}</span>
                    <span class="buff-name">${buff.config.name}</span>
                    <span class="buff-time" style="color: ${textColor};">${remainingSeconds}秒</span>
                </div>
            `;
        }).join('');
        
        this.elements.buffsContainer.innerHTML = buffElements;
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
            safety: '安全值归零',
            health: '生命值耗尽'
        };
        
        this.elements.endReason.textContent = endReasons[reason] || '游戏结束';
        this.elements.finalScore.textContent = gameState.score;
        this.elements.eventsHandled.textContent = gameState.eventsHandled;
        this.elements.eventsTimedOut.textContent = gameState.eventsTimedOut;
        this.elements.finalSafety.textContent = `${Math.floor(gameState.safety)}%`;
        
        if (this.elements.finalHealth) {
            this.elements.finalHealth.textContent = `${Math.floor(gameState.health || 0)}/${gameState.maxHealth || 100}`;
        }
        
        if (gameState.shift && this.elements.endShiftDisplay) {
            this.elements.endShiftDisplay.textContent = gameState.shift.displayName;
            this.elements.endShiftDisplay.className = '';
            this.elements.endShiftDisplay.classList.add(gameState.shift.id);
        }
        
        if (this.elements.endDamageSource) {
            if (reason === 'health' && gameState.damageSource) {
                const damageSourceText = this.getDamageSourceText(gameState.damageSource);
                this.elements.endDamageSource.innerHTML = `<span>主要掉血来源：</span><strong>${damageSourceText}</strong> (${gameState.damageSource.amount}点伤害)`;
                this.elements.endDamageSource.classList.remove('hidden');
            } else {
                this.elements.endDamageSource.classList.add('hidden');
            }
        }
        
        this.updateTimeoutDetails(gameState);

        let grade = 'F';
        if (gameState.score >= 200) grade = 'A';
        else if (gameState.score >= 150) grade = 'B';
        else if (gameState.score >= 100) grade = 'C';
        else if (gameState.score >= 50) grade = 'D';

        this.elements.finalGrade.textContent = grade;
        this.elements.finalGrade.className = `grade ${grade}`;
        
        if (gameState.shift && gameState.shift.gradeMessages && this.elements.gradeMessage) {
            const gradeMessage = gameState.shift.gradeMessages[grade] || gameState.shift.gradeMessages.F;
            this.elements.gradeMessage.textContent = gradeMessage;
        }
    }

    updateTimeoutDetails(gameState) {
        if (!this.elements.timeoutDetails || !this.elements.timeoutList) return;
        
        const timedOutByType = gameState.eventsTimedOutByType;
        if (!timedOutByType || gameState.eventsTimedOut === 0) {
            this.elements.timeoutDetails.classList.add('hidden');
            return;
        }
        
        const eventTypeInfo = {
            congestion: { name: '乘客拥堵', color: '#f59e0b', icon: '👥' },
            malfunction: { name: '设备故障', color: '#ef4444', icon: '⚠️' },
            lostItem: { name: '遗失物品', color: '#10b981', icon: '📦' },
            trainArrival: { name: '列车到站', color: '#60a5fa', icon: '🚄' }
        };
        
        let maxTimeoutCount = 0;
        let mainTimeoutType = null;
        
        const timeoutItems = [];
        
        for (const [type, count] of Object.entries(timedOutByType)) {
            if (count > 0) {
                const info = eventTypeInfo[type] || { name: type, color: '#666', icon: '❓' };
                const deductPerEvent = EVENT_TYPES[type]?.safetyDeduct || 0;
                const totalDeduct = count * deductPerEvent;
                
                timeoutItems.push({
                    type: type,
                    count: count,
                    totalDeduct: totalDeduct,
                    ...info
                });
                
                if (count > maxTimeoutCount) {
                    maxTimeoutCount = count;
                    mainTimeoutType = type;
                }
            }
        }
        
        timeoutItems.sort((a, b) => b.count - a.count);
        
        if (timeoutItems.length === 0) {
            this.elements.timeoutDetails.classList.add('hidden');
            return;
        }
        
        let html = '';
        
        if (gameState.safety <= 10 && mainTimeoutType) {
            const mainInfo = eventTypeInfo[mainTimeoutType];
            html += `
                <div class="timeout-summary" style="background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px; padding: 8px 12px; margin-bottom: 10px;">
                    <span style="color: var(--text-secondary);">主要安全值损失来源：</span>
                    <strong style="color: ${mainInfo.color};">${mainInfo.icon} ${mainInfo.name}</strong>
                    <span style="color: var(--text-secondary);">(${maxTimeoutCount}次)</span>
                </div>
            `;
        }
        
        html += '<div class="timeout-items">';
        
        for (const item of timeoutItems) {
            const isHighlighted = item.type === mainTimeoutType && gameState.safety <= 10;
            html += `
                <div class="timeout-item ${isHighlighted ? 'highlighted' : ''}" style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 6px 10px;
                    background: ${isHighlighted ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 0, 0, 0.2)'};
                    border-radius: 6px;
                    margin-bottom: 4px;
                    ${isHighlighted ? 'border: 1px solid rgba(239, 68, 68, 0.3);' : ''}
                ">
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <span style="font-size: 16px;">${item.icon}</span>
                        <span style="color: var(--text-primary); font-size: 12px;">${item.name}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="color: var(--text-secondary); font-size: 11px;">
                            安全值 -${item.totalDeduct}%
                        </span>
                        <span style="color: ${item.color}; font-size: 12px; font-weight: 600;">
                            ${item.count}次
                        </span>
                    </div>
                </div>
            `;
        }
        
        html += '</div>';
        
        this.elements.timeoutList.innerHTML = html;
        this.elements.timeoutDetails.classList.remove('hidden');
    }

    getDamageSourceText(damageSource) {
        const sourceMap = {
            maintenance: '维修区域停留',
            obstacle: '连续硬顶障碍',
            eventTimeout: '事件超时',
            unknown: '未知来源'
        };
        return sourceMap[damageSource.source] || '未知来源';
    }
}
