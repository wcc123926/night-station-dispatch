import './styles/main.css';
import { Game } from './core/Game.js';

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
            });
            
            card.classList.add('selected');
            const shiftId = card.dataset.shift;
            selectedShift = shiftId;
            
            if (game) {
                game.setShift(shiftId);
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', init);

export { game };
