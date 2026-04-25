import './styles/main.css';
import { Game } from './core/Game.js';

let game;

function init() {
    game = new Game();
}

document.addEventListener('DOMContentLoaded', init);

export { game };
