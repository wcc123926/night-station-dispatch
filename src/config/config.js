export const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    MAP_WIDTH: 1200,
    MAP_HEIGHT: 900,
    PLAYER_SIZE: 30,
    PLAYER_SPEED: 4,
    TILE_SIZE: 40,
    GAME_DURATION: 300,
    INITIAL_SAFETY: 100,
    EVENT_SPAWN_INTERVAL: 4000,
    MAX_EVENTS: 6,
    INTERACTION_DISTANCE: 70,
};

export const EVENT_TYPES = {
    congestion: {
        name: '乘客拥堵',
        icon: '👥',
        color: '#f59e0b',
        duration: 10,
        points: 10,
        safetyDeduct: 15,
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
        safetyDeduct: 20,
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
        safetyDeduct: 10,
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
        safetyDeduct: 25,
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
