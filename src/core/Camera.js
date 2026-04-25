import { CONFIG } from '../config/config.js';

export class Camera {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.smoothing = 0.08;
    }

    reset() {
        this.x = CONFIG.MAP_WIDTH / 2 - CONFIG.CANVAS_WIDTH / 2;
        this.y = CONFIG.MAP_HEIGHT / 2 - CONFIG.CANVAS_HEIGHT / 2;
    }

    update(targetX, targetY) {
        const targetX_ = targetX - CONFIG.CANVAS_WIDTH / 2;
        const targetY_ = targetY - CONFIG.CANVAS_HEIGHT / 2;
        
        const clampedTargetX = Math.max(0, Math.min(targetX_, CONFIG.MAP_WIDTH - CONFIG.CANVAS_WIDTH));
        const clampedTargetY = Math.max(0, Math.min(targetY_, CONFIG.MAP_HEIGHT - CONFIG.CANVAS_HEIGHT));
        
        this.x += (clampedTargetX - this.x) * this.smoothing;
        this.y += (clampedTargetY - this.y) * this.smoothing;
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    apply(ctx) {
        ctx.translate(-this.x, -this.y);
    }

    restore(ctx) {
        ctx.translate(this.x, this.y);
    }
}
