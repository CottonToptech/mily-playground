// Menu script (keeps minimal behavior; could be extended)
// For now, adds keyboard navigation: arrow keys move between cards and Enter opens
const cards = Array.from(document.querySelectorAll('.game-card'));
let selected = 0;
if (cards.length) {
  cards[selected].classList.add('focused');
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { selected = (selected + 1) % cards.length; updateFocus(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { selected = (selected - 1 + cards.length) % cards.length; updateFocus(); }
    if (e.key === 'Enter') { window.location = cards[selected].href; }
  });
}
function updateFocus(){ cards.forEach((c,i) => c.classList.toggle('focused', i===selected)); }
