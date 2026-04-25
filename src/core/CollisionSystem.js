import { CONFIG } from '../config/config.js';

export class CollisionSystem {
    constructor(map) {
        this.map = map;
    }

    checkCollision(x, y, size) {
        const halfSize = size / 2;
        const playerLeft = x - halfSize;
        const playerRight = x + halfSize;
        const playerTop = y - halfSize;
        const playerBottom = y + halfSize;

        let blockedX = false;
        let blockedY = false;
        let collidedWith = null;

        const obstacles = this.map.getObstacles();

        for (const obstacle of obstacles) {
            const obsLeft = obstacle.x;
            const obsRight = obstacle.x + obstacle.width;
            const obsTop = obstacle.y;
            const obsBottom = obstacle.y + obstacle.height;

            if (this.rectIntersect(
                playerLeft, playerRight, playerTop, playerBottom,
                obsLeft, obsRight, obsTop, obsBottom
            )) {
                const overlapX = Math.min(playerRight - obsLeft, obsRight - playerLeft);
                const overlapY = Math.min(playerBottom - obsTop, obsBottom - playerTop);

                if (overlapX < overlapY) {
                    blockedX = true;
                } else {
                    blockedY = true;
                }

                collidedWith = obstacle;
                break;
            }
        }

        if (x - halfSize <= CONFIG.TILE_SIZE || x + halfSize >= CONFIG.MAP_WIDTH - CONFIG.TILE_SIZE) {
            blockedX = true;
        }
        if (y - halfSize <= CONFIG.TILE_SIZE || y + halfSize >= CONFIG.MAP_HEIGHT - CONFIG.TILE_SIZE) {
            blockedY = true;
        }

        if (blockedX || blockedY) {
            return {
                blockedX,
                blockedY,
                collidedWith
            };
        }

        return null;
    }

    rectIntersect(l1, r1, t1, b1, l2, r2, t2, b2) {
        return !(r1 <= l2 || l1 >= r2 || b1 <= t2 || t1 >= b2);
    }

    canMoveTo(x, y, size) {
        const collision = this.checkCollision(x, y, size);
        return collision === null;
    }

    getValidPosition(x, y, size) {
        const collision = this.checkCollision(x, y, size);
        
        if (!collision) {
            return { x, y };
        }

        const halfSize = size / 2;
        let newX = x;
        let newY = y;

        if (collision.collidedWith) {
            const obs = collision.collidedWith;
            
            if (collision.blockedX) {
                if (x < obs.x + obs.width / 2) {
                    newX = obs.x - halfSize;
                } else {
                    newX = obs.x + obs.width + halfSize;
                }
            }
            
            if (collision.blockedY) {
                if (y < obs.y + obs.height / 2) {
                    newY = obs.y - halfSize;
                } else {
                    newY = obs.y + obs.height + halfSize;
                }
            }
        }

        return {
            x: Math.max(halfSize + CONFIG.TILE_SIZE, Math.min(newX, CONFIG.MAP_WIDTH - halfSize - CONFIG.TILE_SIZE)),
            y: Math.max(halfSize + CONFIG.TILE_SIZE, Math.min(newY, CONFIG.MAP_HEIGHT - halfSize - CONFIG.TILE_SIZE))
        };
    }

    isAreaBlocked(x, y, width, height) {
        const obstacles = this.map.getObstacles();

        for (const obstacle of obstacles) {
            if (this.rectIntersect(
                x, x + width, y, y + height,
                obstacle.x, obstacle.x + obstacle.width,
                obstacle.y, obstacle.y + obstacle.height
            )) {
                return true;
            }
        }

        return false;
    }
}
