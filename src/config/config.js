export const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    MAP_WIDTH: 1200,
    MAP_HEIGHT: 900,
    PLAYER_SIZE: 30,
    PLAYER_SPEED: 4,
    TILE_SIZE: 40,
    INTERACTION_DISTANCE: 70,
    MAINTENANCE_DAMAGE_THRESHOLD: 2000,
    MAINTENANCE_DAMAGE_COOLDOWN: 3000,
    MAINTENANCE_DAMAGE_AMOUNT: 5,
    OBSTACLE_PUSH_DAMAGE_THRESHOLD: 1000,
    OBSTACLE_PUSH_DAMAGE_AMOUNT: 1,
    MAX_POWERUPS: 3,
    POWERUP_PICKUP_DISTANCE: 40,
};

export const SHIFT_CONFIG = {
    morning: {
        id: 'morning',
        name: '早班',
        displayName: '🌅 早班',
        description: '适合新手入门，节奏较慢，压力较小',
        color: '#fbbf24',
        accentColor: '#f59e0b',
        config: {
            GAME_DURATION: 180,
            INITIAL_SAFETY: 100,
            INITIAL_HEALTH: 100,
            EVENT_SPAWN_INTERVAL: 6000,
            MAX_EVENTS: 4,
            POWERUP_SPAWN_INTERVAL: 12000,
            TIMEOUT_SAFETY_MULTIPLIER: 0.8,
            TRAP_DENSITY: 1.0,
        },
        features: [
            '值班时长: 3分钟',
            '初始安全值: 100%',
            '初始生命值: 100',
            '事件间隔: 6秒',
            '最多同时事件: 4个',
            '超时惩罚: x0.8',
        ],
        gradeMessages: {
            A: '早班表现出色！你是一位优秀的早班调度员！',
            B: '早班表现不错，继续保持！',
            C: '早班基本完成任务，还需要更多练习。',
            D: '早班勉强完成，需要提升处理事件的速度。',
            F: '早班任务失败，请重新学习操作。',
        }
    },
    evening: {
        id: 'evening',
        name: '晚班',
        displayName: '🌆 晚班',
        description: '中等难度，节奏适中，适合有经验的玩家',
        color: '#60a5fa',
        accentColor: '#3b82f6',
        config: {
            GAME_DURATION: 240,
            INITIAL_SAFETY: 90,
            INITIAL_HEALTH: 100,
            EVENT_SPAWN_INTERVAL: 5000,
            MAX_EVENTS: 5,
            POWERUP_SPAWN_INTERVAL: 15000,
            TIMEOUT_SAFETY_MULTIPLIER: 1.0,
            TRAP_DENSITY: 1.0,
        },
        features: [
            '值班时长: 4分钟',
            '初始安全值: 90%',
            '初始生命值: 100',
            '事件间隔: 5秒',
            '最多同时事件: 5个',
            '超时惩罚: x1.0',
        ],
        gradeMessages: {
            A: '晚班表现卓越！你是一位出色的晚班调度员！',
            B: '晚班表现良好，值得肯定！',
            C: '晚班任务完成，但有提升空间。',
            D: '晚班勉强通关，需要更专注。',
            F: '晚班任务失败，压力下需要更好的应对策略。',
        }
    },
    night: {
        id: 'night',
        name: '夜班',
        displayName: '🌙 夜班',
        description: '高难度挑战，节奏快，压力大，适合高手',
        color: '#c084fc',
        accentColor: '#a855f7',
        config: {
            GAME_DURATION: 300,
            INITIAL_SAFETY: 80,
            INITIAL_HEALTH: 80,
            EVENT_SPAWN_INTERVAL: 4000,
            MAX_EVENTS: 7,
            POWERUP_SPAWN_INTERVAL: 20000,
            TIMEOUT_SAFETY_MULTIPLIER: 1.5,
            TRAP_DENSITY: 1.2,
        },
        features: [
            '值班时长: 5分钟',
            '初始安全值: 80%',
            '初始生命值: 80',
            '事件间隔: 4秒',
            '最多同时事件: 7个',
            '超时惩罚: x1.5',
        ],
        gradeMessages: {
            A: '夜班传奇！你是真正的夜间值班大师！',
            B: '夜班表现优秀！你能胜任夜间工作！',
            C: '夜班任务完成！夜间工作确实不易。',
            D: '夜班勉强坚持下来了，还需要更强的抗压能力。',
            F: '夜班失败，夜间压力确实很大，再试一次吧！',
        }
    }
};

export const EVENT_TYPES = {
    congestion: {
        name: '乘客拥堵',
        icon: '👥',
        color: '#f59e0b',
        duration: 10,
        points: 10,
        safetyDeduct: 5,
        severity: 2,
        description: '乘客在站台上拥挤，需要疏导',
        key: 'q',
        keyDisplay: 'Q'
    },
    malfunction: {
        name: '设备故障',
        icon: '⚠️',
        color: '#ef4444',
        duration: 15,
        points: 20,
        safetyDeduct: 6,
        severity: 3,
        description: '自动售票机或闸机故障',
        key: 'e',
        keyDisplay: 'E'
    },
    lostItem: {
        name: '遗失物品',
        icon: '📦',
        color: '#10b981',
        duration: 12,
        points: 15,
        safetyDeduct: 4,
        severity: 1,
        description: '有乘客遗失了物品',
        key: 'r',
        keyDisplay: 'R'
    },
    trainArrival: {
        name: '列车到站',
        icon: '🚄',
        color: '#60a5fa',
        duration: 8,
        points: 25,
        safetyDeduct: 8,
        severity: 4,
        description: '列车即将到站，需要引导乘客',
        key: 't',
        keyDisplay: 'T'
    }
};

export const TRAP_TYPES = {
    slippery: {
        name: '湿滑地面',
        color: '#38bdf8',
        effect: 'speed',
        value: 0.5,
        cooldown: 3000,
        hint: '地面湿滑，小心行走！',
        icon: '💧'
    },
    maintenance: {
        name: '维修区域',
        color: '#f97316',
        effect: 'safety',
        value: 1,
        cooldown: 5000,
        hint: '维修区域，注意安全！',
        icon: '🔧'
    },
    crowded: {
        name: '拥挤区域',
        color: '#a855f7',
        effect: 'eventSpeed',
        value: 1.5,
        cooldown: 4000,
        hint: '人群拥挤，行动受限！',
        icon: '👥'
    }
};

export const POWERUP_TYPES = {
    medkit: {
        name: '急救包',
        color: '#10b981',
        icon: '🩹',
        effect: 'heal',
        value: 30,
        description: '恢复30点生命值'
    },
    speedBoost: {
        name: '加速鞋',
        color: '#60a5fa',
        icon: '👟',
        effect: 'speedBoost',
        value: 1.5,
        duration: 8000,
        description: '8秒内移动速度提升50%'
    },
    shield: {
        name: '防护帽',
        color: '#f59e0b',
        icon: '⛑️',
        effect: 'shield',
        duration: 10000,
        description: '10秒内免疫维修区伤害'
    }
};
