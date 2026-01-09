document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const restartBtn = document.getElementById('restart-btn');
    const victoryMessage = document.getElementById('victory-message');

    const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let lockBoard = false;

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function createBoard() {
        const cardEmojis = [...emojis, ...emojis];
        shuffle(cardEmojis);
        gameBoard.innerHTML = '';
        victoryMessage.classList.add('hidden');
        matchedPairs = 0;

        cardEmojis.forEach(emoji => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.emoji = emoji;

            const cardFaceFront = document.createElement('div');
            cardFaceFront.classList.add('card-face', 'card-front');
            const emojiSpan = document.createElement('span');
            emojiSpan.classList.add('card-front-emoji');
            emojiSpan.textContent = emoji;
            cardFaceFront.appendChild(emojiSpan);

            const cardFaceBack = document.createElement('div');
            cardFaceBack.classList.add('card-face', 'card-back');
            cardFaceBack.textContent = '❓';
            
            card.appendChild(cardFaceFront);
            card.appendChild(cardFaceBack);
            
            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
            cards.push(card);
        });
    }

    function flipCard() {
        if (lockBoard) return;
        if (this === flippedCards[0]) return;

        this.classList.add('flip');

        if (flippedCards.length === 0) {
            flippedCards.push(this);
            return;
        }

        flippedCards.push(this);
        checkForMatch();
    }

    function checkForMatch() {
        lockBoard = true;
        const [card1, card2] = flippedCards;

        if (card1.dataset.emoji === card2.dataset.emoji) {
            disableCards();
        } else {
            unflipCards();
        }
    }

    function disableCards() {
        flippedCards[0].removeEventListener('click', flipCard);
        flippedCards[1].removeEventListener('click', flipCard);
        matchedPairs++;
        resetBoard();

        if (matchedPairs === emojis.length) {
            setTimeout(() => {
                victoryMessage.classList.remove('hidden');
                if(typeof confetti === 'function') {
                    confetti({
                        particleCount: 150,
                        spread: 180
                    });
                }
            }, 500);
        }
    }

    function unflipCards() {
        setTimeout(() => {
            flippedCards[0].classList.remove('flip');
            flippedCards[1].classList.remove('flip');
            resetBoard();
        }, 1000);
    }

    function resetBoard() {
        [flippedCards, lockBoard] = [[], false];
    }

    function restartGame() {
        cards = [];
        flippedCards = [];
        lockBoard = false;
        matchedPairs = 0;
        createBoard();
    }

    restartBtn.addEventListener('click', restartGame);

    createBoard();
});
