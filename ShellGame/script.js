// Shell Game - Vanilla JS (ES6+)
// Animations with CSS transitions and logical tracking of positions

const btnPlay = document.getElementById('btn-play');
const message = document.getElementById('message');
const gameArea = document.getElementById('game-area');
const cups = Array.from(document.querySelectorAll('.cup'));
const ball = document.getElementById('ball');

// positions in pixels relative to center (can be tuned)
const positions = [-130, 0, 130];
let cupState = [0,1,2]; // cupState[cupIndex] = logical position index (0,1,2)
let ballPosition = 1; // logical position index where ball is hidden
let inputBlocked = false;
let shuffleCount = 5; // number of swaps
const animationTime = 650; // ms (matches CSS transition)

// Audio: simple tones using WebAudio
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioCtx();
window.addEventListener('pointerdown', () => { if (audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{}); }, { once:true });

function playTone(freq, duration=180, type='sine'){
  return new Promise(resolve => {
    try{
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration/1000);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + duration/1000 + 0.02);
      o.onended = () => resolve();
    }catch(e){ resolve(); }
  });
}

function playWin(){
  // small arpeggio
  return playTone(800, 120).then(()=> playTone(960,120)).then(()=> playTone(1100,160));
}
function playFail(){ return playTone(160, 400, 'sawtooth'); }

// place cups visually based on cupState
function renderCups(){
  cups.forEach((cup, idx) => {
    const posIdx = cupState[idx];
    cup.style.left = `calc(50% + ${positions[posIdx]}px - 50px)`; // center adjustment
    cup.classList.remove('pos-0','pos-1','pos-2');
    cup.classList.add(`pos-${posIdx}`);
  });
  // place ball under logical ballPosition
  const ballX = positions[ballPosition];
  ball.style.transform = `translateX(${ballX}px)`;
}

// utility sleep
function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

// reset game state
function resetGame(){
  inputBlocked = true;
  // initial order -> left, center, right
  cupState = [0,1,2];
  // choose random position for ball
  ballPosition = Math.floor(Math.random()*3);
  // show ball briefly under chosen cup
  renderCups();
  ball.classList.remove('hidden');
  message.textContent = 'Mira dónde está la bolita...';
  // reveal under cup: find cup index that currently maps to ballPosition
  const cupIndex = cupState.findIndex(p => p === ballPosition);
  // lift that cup
  liftCup(cupIndex);
  setTimeout(async () => {
    dropCup(cupIndex);
    await sleep(900);
    ball.classList.add('hidden');
    message.textContent = '¡Ahora mezclo! Mira con atención.';
    await sleep(600);
    inputBlocked = true;
    await shuffleSequence();
  }, 1000);
}

function liftCup(index){ cups[index].classList.add('lift'); }
function dropCup(index){ cups[index].classList.remove('lift'); }

// swap two cup states (logical), animate positions
async function swapCups(aIdx, bIdx){
  // visual: swap their positions in cupState
  const temp = cupState[aIdx]; cupState[aIdx] = cupState[bIdx]; cupState[bIdx] = temp;
  renderCups();
  // if ball was under one of swapped positions, its logical index doesn't change (ballPosition refers to position index), but ball transforms are handled in renderCups
  await sleep(animationTime + 60);
}

// performs random swaps count times
async function shuffleSequence(){
  inputBlocked = true;
  for (let i=0;i<shuffleCount;i++){
    const a = Math.floor(Math.random()*3);
    let b = Math.floor(Math.random()*3);
    while (b === a) b = Math.floor(Math.random()*3);
    // make the swap visible
    await swapCups(a,b);
    // small pause for visibility
    await sleep(250);
  }
  // after shuffling allow user to pick
  inputBlocked = false;
  message.textContent = '¡Elige un vaso! (toca o presiona Enter)';
}

// user picks a cup
async function handleChoice(cupElement){
  if (inputBlocked) return;
  inputBlocked = true;
  const index = cups.indexOf(cupElement);
  // lift chosen cup
  liftCup(index);
  // find position index of that cup
  const chosenPos = cupState[index];
  if (chosenPos === ballPosition){
    // win
    ball.classList.remove('hidden');
    await playWin();
    message.textContent = '¡Ganaste! ¡Bien hecho!';
    // keep revealed a bit
    await sleep(900);
  } else {
    // fail: show empty chosen cup, then reveal correct one
    await playFail();
    message.textContent = 'Intenta de nuevo';
    await sleep(700);
    // drop chosen, lift correct
    dropCup(index);
    const realCupIndex = cupState.findIndex(p => p === ballPosition);
    liftCup(realCupIndex);
    ball.classList.remove('hidden');
    await sleep(900);
  }
  // cleanup and allow replay
  // drop any lifts
  cups.forEach(c => c.classList.remove('lift'));
  await sleep(280);
  message.textContent = 'Presiona Jugar para otra ronda';
  inputBlocked = false;
}

// attach interactions (click and keyboard)
cups.forEach(cup => {
  cup.addEventListener('click', () => { handleChoice(cup); });
  cup.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleChoice(cup); }
  });
});

btnPlay.addEventListener('click', () => {
  if (inputBlocked) return;
  resetGame();
});

// initial layout
renderCups();
message.textContent = 'Presiona Jugar para comenzar';
