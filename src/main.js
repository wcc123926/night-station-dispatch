import './styles/main.css';
import { Game } from './core/Game.js';
import { SHIFT_CONFIG } from './config/config.js';

let game;
let selectedShift = 'evening';

function init() {
    setupShiftSelection();
    game = new Game(selectedShift);
}

function setupShiftSelection() {
    const shiftCards = document.querySelectorAll('.shift-card');
    
    shiftCards.forEach(card => {
        card.addEventListener('click', () => {
            shiftCards.forEach(c => {
                c.classList.remove('selected');
                c.classList.remove('morning', 'evening', 'night');
            });
            
            card.classList.add('selected');
            const shiftId = card.dataset.shift;
            card.classList.add(shiftId);
            selectedShift = shiftId;
            
            if (game) {
                game.setShift(shiftId);
            }
        });
    });
    
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
        startBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (game) {
                game.setShift(selectedShift);
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', init);

export { game };
