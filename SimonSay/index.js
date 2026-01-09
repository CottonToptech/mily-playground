// script.js - Simón Dice
// Vanilla ES6+, no external assets. Sounds via Web Audio API.

const COLORS = ['green','red','yellow','blue'];
const freqMap = {
  green: 261.63, // C4
  red:   329.63, // E4
  yellow:392.00, // G4
  blue:  523.25  // C5
};

let secuenciaJuego = [];
let secuenciaUsuario = [];
let nivel = 0;
let juegoIniciado = false;
let inputBloqueado = false;

const levelIndicator = document.getElementById('level-indicator');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('start-btn');
const pads = document.querySelectorAll('.pad');
const body = document.body;

// WebAudio setup
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioCtx();

// Ensure audio is allowed by resuming context on user gesture
function ensureAudioContext() {
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(()=>{ /* ignore */ });
  }
}

// Play tone for a given color for duration ms
function playSound(color, duration = 450) {
  ensureAudioContext();
  return new Promise(resolve => {
    const freq = freqMap[color];
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = freq;
    o.type = 'sine';
    g.gain.setValueAtTime(0, audioCtx.currentTime);
    g.gain.linearRampToValueAtTime(0.14, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration/1000);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + duration/1000 + 0.02);
    o.onended = () => { resolve(); };
  });
}

// Game over tone (low buzzer)
function playGameOverSound(duration = 600) {
  ensureAudioContext();
  return new Promise(resolve => {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 120;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.28, audioCtx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration/1000);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + duration/1000 + 0.02);
    o.onended = () => resolve();
  });
}

// Visual + audio highlight for a pad; returns Promise that resolves after its duration
function illuminate(color, toneDuration=430) {
  return new Promise(async (resolve) => {
    const pad = document.getElementById(color);
    if (!pad) return resolve();
    pad.classList.add('active');
    try {
      await playSound(color, toneDuration);
    } catch(e) { /* ignore audio issues */ }
    setTimeout(() => {
      pad.classList.remove('active');
      setTimeout(resolve, 70);
    }, 0);
  });
}

// Next round - add a color and play full sequence
async function nextRound() {
  inputBloqueado = true;
  secuenciaUsuario = [];
  nivel += 1;
  levelIndicator.textContent = `Nivel: ${nivel}`;

  // add random color
  const nextColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  secuenciaJuego.push(nextColor);

  statusEl.textContent = '¡Mira!';
  // play sequence with gap between items
  const gap = 800; // ms between starts - kid-friendly pace
  for (let i = 0; i < secuenciaJuego.length; i++) {
    const color = secuenciaJuego[i];
    await illuminate(color, 460);
    await new Promise(r => setTimeout(r, gap - 460)); // ensure ~gap ms per item
  }

  // enable user
  statusEl.textContent = '¡Tu turno!';
  inputBloqueado = false;
}

// Handle user click input
async function handleUserInput(color) {
  if (inputBloqueado) return;
  // Add to user's sequence and validate
  secuenciaUsuario.push(color);

  // immediate feedback
  await illuminate(color, 320);

  const idx = secuenciaUsuario.length - 1;
  if (secuenciaUsuario[idx] !== secuenciaJuego[idx]) {
    // incorrect
    await gameOver();
    return;
  }

  // If user completed the sequence
  if (secuenciaUsuario.length === secuenciaJuego.length) {
    // short delay, then next round
    inputBloqueado = true;
    statusEl.textContent = '¡Bien! Preparando siguiente ronda...';
    await new Promise(r => setTimeout(r, 950));
    nextRound();
  } else {
    // still in user's turn; update status quietly
    statusEl.textContent = `¡Tu turno! (${secuenciaUsuario.length}/${secuenciaJuego.length})`;
  }
}

// Game over: feedback, sound, reset
async function gameOver() {
  inputBloqueado = true;
  juegoIniciado = false;
  statusEl.textContent = '¡Perdiste! Toca "Comenzar Juego" para intentar otra vez.';
  // screen flash
  body.classList.add('error');
  await playGameOverSound(600);
  setTimeout(() => body.classList.remove('error'), 350);
  // reset variables
  secuenciaJuego = [];
  secuenciaUsuario = [];
  nivel = 0;
  levelIndicator.textContent = `Nivel: ${nivel}`;
}

// Start game
function startGame() {
  ensureAudioContext();
  if (juegoIniciado) return;
  juegoIniciado = true;
  secuenciaJuego = [];
  secuenciaUsuario = [];
  nivel = 0;
  levelIndicator.textContent = `Nivel: ${nivel}`;
  statusEl.textContent = '¡Listo! Observa la secuencia.';
  // give a tiny delay so players are ready
  setTimeout(() => nextRound(), 600);
}

// Setup event listeners
function setup() {
  // pad listeners (pointerdown for best touch + mouse support)
  pads.forEach(pad => {
    const color = pad.dataset.color;
    pad.addEventListener('pointerdown', (e) => {
      // prevent text selection & multiple events
      e.preventDefault();
      handleUserInput(color);
    });

    // keyboard accessibility
    pad.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleUserInput(pad.dataset.color);
      }
    });
  });

  startBtn.addEventListener('click', () => {
    ensureAudioContext();
    startGame();
  });

  // resume AudioContext on first gesture (some browsers)
  window.addEventListener('pointerdown', ensureAudioContext, { once:true });
}

// Initialize
setup();