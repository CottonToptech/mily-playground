const gameContainer = document.getElementById('game-container');
const levelDisplay = document.getElementById('level');
const scoreDisplay = document.getElementById('score');
const feedback = document.getElementById('feedback');

const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🐘', '🦏', '🐪', '🦒', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🐐', '🦌', '🐕', '🐩', '🐈', '🐓', '🦃', '🕊️', '🐇', '🐁', '🐀', '🐿️', '🦔'];

let currentLevel = 1;
let currentScore = 0;
let oddOneOutEmoji = '';
let normalEmoji = '';
let inputBlocked = false; // prevent clicks while animating/playing sounds

// Web Audio API for reliable short sounds
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioCtx();
window.addEventListener('pointerdown', () => {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
}, { once: true });

function playTone(freq, duration = 200, type = 'sine') {
    return new Promise(resolve => {
        try {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.type = type;
            o.frequency.value = freq;
            g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration / 1000);
            o.connect(g);
            g.connect(audioCtx.destination);
            o.start();
            o.stop(audioCtx.currentTime + duration / 1000 + 0.02);
            o.onended = () => resolve();
        } catch (e) {
            resolve();
        }
    });
}

function playSuccessSound() { return playTone(880, 160, 'sine'); }
function playErrorSound() { return playTone(120, 400, 'sawtooth'); }

function generateLevel(level) {
    inputBlocked = true;
    gameContainer.innerHTML = '';
    levelDisplay.textContent = level;

    let numItems = Math.min(3 + level - 1, 12);

    // pick two distinct emojis
    const emojiIndexes = new Set();
    while (emojiIndexes.size < 2) {
        emojiIndexes.add(Math.floor(Math.random() * emojis.length));
    }
    const [i1, i2] = Array.from(emojiIndexes);
    normalEmoji = emojis[i1];
    oddOneOutEmoji = emojis[i2];

    const items = [];
    const oddOneOutIndex = Math.floor(Math.random() * numItems);

    for (let i = 0; i < numItems; i++) {
        const item = document.createElement('div');
        item.classList.add('item');
        // accessibility
        item.setAttribute('role', 'button');
        item.tabIndex = 0;
        if (i === oddOneOutIndex) {
            item.textContent = oddOneOutEmoji;
            item.dataset.type = 'odd';
        } else {
            item.textContent = normalEmoji;
            item.dataset.type = 'normal';
        }
        items.push(item);
    }

    // Fisher-Yates shuffle
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }

    items.forEach(item => gameContainer.appendChild(item));

    inputBlocked = false;
}

// Event delegation for performance and to avoid re-adding listeners
gameContainer.addEventListener('click', (e) => {
    if (inputBlocked) return;
    const item = e.target.closest('.item');
    if (!item) return;
    handleItemSelection(item);
});

gameContainer.addEventListener('keydown', (e) => {
    const item = e.target.closest('.item');
    if (!item) return;
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!inputBlocked) handleItemSelection(item);
    }
});

function handleItemSelection(item) {
    if (item.dataset.type === 'odd') {
        correctClick();
    } else {
        incorrectClick(item);
    }
}

async function correctClick() {
    inputBlocked = true;
    // safe confetti call
    if (typeof confetti === 'function') {
        try { confetti(); } catch (e) { /* ignore */ }
    }

    await playSuccessSound();

    currentScore += 10;
    scoreDisplay.textContent = currentScore;
    feedback.classList.remove('hidden');

    setTimeout(() => {
        feedback.classList.add('hidden');
        currentLevel++;
        generateLevel(currentLevel);
    }, 900);
}

async function incorrectClick(item) {
    if (inputBlocked) return;
    inputBlocked = true;
    item.classList.add('shake');
    await playErrorSound();
    setTimeout(() => {
        item.classList.remove('shake');
        inputBlocked = false;
    }, 500);
}


generateLevel(currentLevel);
