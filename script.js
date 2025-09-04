class PositiveWordsGame {
    constructor() {
        this.positiveWords = ['AMOR', 'PACIENTE', 'FELIZ', 'GENIAL', 'BRILLA', 'SUEÑA', 'RIE', 'ACEPTAR'];
        this.motivationalMessages = [
            '¡Increíble! ¡Sigue brillando!',
            '¡Fantástico! ¡Eres imparable!',
            '¡Excelente! ¡Tu energía es contagiosa!',
            '¡Maravilloso! ¡Sigues creciendo!',
            '¡Espectacular! ¡Nada te detiene!',
            '¡Genial! ¡Tu actitud es inspiradora!',
            '¡Perfecto! ¡Eres una estrella!',
            '¡Asombroso! ¡Tu luz interior brilla!'
        ];
        
        this.levelScores = [600, 1200, 2000];

        this.board = [];
        this.selectedCell = null;
        this.score = 0;
        this.level = 1;
        this.isAnimating = false;
        this.comboCount = 0;
        this.boardSize = 6;
        
        // Elementos de la interfaz
        this.gameBoardElement = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.messageElement = document.getElementById('message');
        this.gameContainer = document.getElementById('game-container');
        
        // Botones
        this.newGameButton = document.getElementById('newGame-btn');
        this.hintButton = document.getElementById('hint-btn');

        // Referencias a los elementos de audio
        this.clickSound = document.getElementById('clickSound');
        this.matchSound = document.getElementById('matchSound');
        this.newGameSound = document.getElementById('newGameSound');
        this.bgMusic = document.getElementById('bgMusic');

        this.initEventListeners();
        this.startGame();
    }

    initEventListeners() {
        if (this.newGameButton) {
            this.newGameButton.addEventListener('click', () => this.newGame());
        }
        if (this.hintButton) {
            this.hintButton.addEventListener('click', () => this.showHint());
        }
    }
    
    startGame() {
        this.gameContainer.classList.remove('hidden');
        this.newGame();
    }

    newGame() {
        this.newGameSound.currentTime = 0;
        this.newGameSound.play();
        this.bgMusic.currentTime = 0;
        this.bgMusic.play().catch(e => console.log("No se pudo reproducir la música de fondo:", e));
        
        this.score = 0;
        this.level = 1;
        this.comboCount = 0;
        this.isAnimating = false;
        this.selectedCell = null;
        
        this.initializeBoard();
        this.updateScoreDisplay();
        this.updateMessage('¡Juego nuevo! ¡Crea tu propio camino!');
    }

    initializeBoard() {
        this.gameBoardElement.innerHTML = '';
        this.board = [];
        let attempts = 0;
        do {
            this.generateRandomBoard();
            attempts++;
            if (attempts > 50) { 
                this.ensureMinimumMoves();
                break;
            }
        } while (this.countValidMoves() < 2);

        this.renderBoard();
    }

    generateRandomBoard() {
        for (let row = 0; row < this.boardSize; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.boardSize; col++) {
                let item;
                do {
                    item = this.positiveWords[Math.floor(Math.random() * this.positiveWords.length)];
                } while (this.wouldCreateMatch(row, col, item));
                this.board[row][col] = item;
            }
        }
    }

    renderBoard() {
        this.gameBoardElement.innerHTML = '';
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = `cell ${this.board[row][col]}`;
                cell.textContent = this.board[row][col];
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                this.gameBoardElement.appendChild(cell);
            }
        }
    }

    wouldCreateMatch(row, col, item) {
        if (col >= 2 && this.board[row][col-1] === item && this.board[row][col-2] === item) return true;
        if (row >= 2 && this.board[row-1] && this.board[row-1][col] === item && this.board[row-2] && this.board[row-2][col] === item) return true;
        return false;
    }

    areAdjacent(row1, col1, row2, col2) {
        const rowDiff = Math.abs(row1 - row2);
        const colDiff = Math.abs(col1 - col2);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    handleCellClick(row, col) {
        if (this.isAnimating) return;

        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);

        if (this.selectedCell === null) {
            this.selectedCell = {row, col};
            cell.classList.add('selected');
            this.createClickEffect(cell);
            this.updateMessage('✨ Selecciona otra palabra para crear magia ✨');
            this.clickSound.currentTime = 0;
            this.clickSound.play();
        } else {
            if (this.selectedCell.row === row && this.selectedCell.col === col) {
                cell.classList.remove('selected');
                this.selectedCell = null;
                this.updateMessage('¡Combina 3 o más palabras positivas para inspirarte!');
            } else if (this.areAdjacent(this.selectedCell.row, this.selectedCell.col, row, col)) {
                const prevCell = document.querySelector(`[data-row="${this.selectedCell.row}"][data-col="${this.selectedCell.col}"]`);
                prevCell.classList.remove('selected');

                this.createSwapEffect(prevCell, cell);
                this.swapElements(this.selectedCell.row, this.selectedCell.col, row, col);
                this.selectedCell = null;
            } else {
                document.querySelector('.selected')?.classList.remove('selected');
                this.selectedCell = {row, col};
                cell.classList.add('selected');
                this.createClickEffect(cell);
                this.updateMessage('💫 Selecciona una palabra adyacente 💫');
                this.clickSound.currentTime = 0;
                this.clickSound.play();
            }
        }
    }

    swapElements(row1, col1, row2, col2) {
        const temp = this.board[row1][col1];
        this.board[row1][col1] = this.board[row2][col2];
        this.board[row2][col2] = temp;

        this.updateDisplay();

        const matches = this.findMatches();
        if (matches.length > 0) {
            this.updateScoreDisplay();
            this.processMatches();
        } else {
            setTimeout(() => {
                this.board[row1][col1] = this.board[row2][col2];
                this.board[row2][col2] = temp;
                this.updateDisplay();
                this.updateMessage('🤔 ¡Intenta otra combinación! ¡Tú puedes!');
            }, 300);
        }
    }

    findMatches() {
        const matches = [];

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize - 2; col++) {
                const item = this.board[row][col];
                if (item && item === this.board[row][col+1] && item === this.board[row][col+2]) {
                    matches.push({row, col}, {row, col: col+1}, {row, col: col+2});
                }
            }
        }

        for (let col = 0; col < this.boardSize; col++) {
            for (let row = 0; row < this.boardSize - 2; row++) {
                const item = this.board[row][col];
                if (item && item === this.board[row+1][col] && item === this.board[row+2][col]) {
                    matches.push({row, col}, {row: row+1, col}, {row: row+2, col});
                }
            }
        }

        return Array.from(new Set(matches.map(m => JSON.stringify(m)))).map(s => JSON.parse(s));
    }

    processMatches() {
        this.matchSound.currentTime = 0;
        this.matchSound.play();
        this.isAnimating = true;
        const matches = this.findMatches();

        if (matches.length === 0) {
            this.isAnimating = false;
            this.comboCount = 0;
            this.checkGameEnd();
            return;
        }

        this.comboCount++;

        if (matches.length > 0) {
            const firstMatchedCell = matches[0];
            const matchedWord = this.board[firstMatchedCell.row][firstMatchedCell.col];
            this.createWordSound(matchedWord);
        }

        if (matches.length >= 5) {
            this.gameContainer.classList.add('screen-shake');
            setTimeout(() => this.gameContainer.classList.remove('screen-shake'), 500);
        }

        matches.forEach(match => {
            const cell = document.querySelector(`[data-row="${match.row}"][data-col="${match.col}"]`);
            cell.classList.add('matched');
            this.createParticleExplosion(cell, matches.length >= 4 ? 20 : 10);
            this.createFloatingPoints(cell, matches.length * 10 * this.level);
        });

        const basePoints = matches.length * 10 * this.level;
        const comboBonus = this.comboCount > 1 ? (this.comboCount - 1) * 50 : 0;
        const totalPoints = basePoints + comboBonus;
        this.score += totalPoints;

        const randomMessage = this.motivationalMessages[Math.floor(Math.random() * this.motivationalMessages.length)];
        this.updateMessage(randomMessage);

        if (this.comboCount > 2) {
            this.showComboMessage(`¡COMBO x${this.comboCount}! ¡IMPARABLE!`);
        }

        setTimeout(() => {
            matches.forEach(match => {
                this.board[match.row][match.col] = null;
            });

            this.dropElements();

            setTimeout(() => {
                this.fillEmptySpaces();
                this.updateDisplay();

                setTimeout(() => {
                    this.processMatches();
                }, 400);
            }, 400);
        }, 800);
    }

    dropElements() {
        for (let col = 0; col < this.boardSize; col++) {
            let writePos = this.boardSize - 1;
            for (let row = this.boardSize - 1; row >= 0; row--) {
                if (this.board[row][col] !== null) {
                    if (row !== writePos) {
                        this.board[writePos][col] = this.board[row][col];
                        this.board[row][col] = null;
                    }
                    writePos--;
                }
            }
        }
    }

    fillEmptySpaces() {
        for (let col = 0; col < this.boardSize; col++) {
            for (let row = 0; row < this.boardSize; row++) {
                if (this.board[row][col] === null) {
                    this.board[row][col] = this.positiveWords[Math.floor(Math.random() * this.positiveWords.length)];
                }
            }
        }
    }

    updateDisplay() {
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                if (cell) {
                    cell.textContent = this.board[row][col];
                    cell.className = `cell falling ${this.board[row][col]}`;
                }
            }
        }
    }

    updateScoreDisplay() {
        const previousLevel = this.level;
        
        this.scoreElement.textContent = this.score;

        if (this.level < this.levelScores.length) {
            if (this.score >= this.levelScores[this.level - 1]) {
                this.level++;
                this.levelElement.textContent = this.level;
                if (this.level > previousLevel) {
                    this.updateMessage(`🎉 ¡Nivel ${this.level}! ¡Aumentó la dificultad! 🎉`);
                }
            }
        }
    }

    updateMessage(text) {
        this.messageElement.textContent = text;
    }

    showHint() {
        this.updateMessage('Buscando una pista... 🤔');
        const hint = this.findValidMove();
        if (hint) {
            this.updateMessage('💡 ¡Intenta intercambiar estas dos! 💡');
            const cell1 = document.querySelector(`[data-row="${hint.row1}"][data-col="${hint.col1}"]`);
            const cell2 = document.querySelector(`[data-row="${hint.row2}"][data-col="${hint.col2}"]`);

            cell1.classList.add('glow-pulse');
            cell2.classList.add('glow-pulse');

            setTimeout(() => {
                cell1.classList.remove('glow-pulse');
                cell2.classList.remove('glow-pulse');
            }, 3000);
        } else {
            this.updateMessage('😞 No hay movimientos disponibles. ¡Mezclando el tablero!');
            setTimeout(() => this.newGame(), 2000);
        }
    }

    findValidMove() {
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    if (newRow >= 0 && newRow < this.boardSize && newCol >= 0 && newCol < this.boardSize) {
                        this.swap(row, col, newRow, newCol);
                        if (this.findMatches().length > 0) {
                            this.swap(row, col, newRow, newCol);
                            return {row1: row, col1: col, row2: newRow, col2: newCol};
                        }
                        this.swap(row, col, newRow, newCol);
                    }
                }
            }
        }
        return null;
    }

    swap(row1, col1, row2, col2) {
        const temp = this.board[row1][col1];
        this.board[row1][col1] = this.board[row2][col2];
        this.board[row2][col2] = temp;
    }

    countValidMoves() {
        let count = 0;
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const directions = [[0, 1], [1, 0]];
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    if (newRow < this.boardSize && newCol < this.boardSize) {
                        this.swap(row, col, newRow, newCol);
                        if (this.findMatches().length > 0) {
                            count++;
                        }
                        this.swap(row, col, newRow, newCol);
                    }
                }
            }
        }
        return count;
    }

    ensureMinimumMoves() {
        while (this.countValidMoves() < 2) {
            this.generateRandomBoard();
        }
    }

    checkGameEnd() {
        // La pantalla final ya no se muestra. El juego continúa indefinidamente.
        if (this.findValidMove() === null) {
            this.updateMessage('😞 No hay movimientos disponibles. ¡Mezclando el tablero!');
            setTimeout(() => this.newGame(), 2000);
        }
    }

    createWordSound(word) {
        const audio = new Audio(`${word.toLowerCase()}.wav`);
        audio.play().catch(e => console.log(`No se pudo reproducir el sonido de ${word}:`, e));
    }

    createClickEffect(cell) { 
        const rect = cell.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const wave = document.createElement('div');
        wave.className = 'energy-wave';
        wave.style.left = (centerX - 10) + 'px';
        wave.style.top = (centerY - 10) + 'px';
        document.body.appendChild(wave);
        setTimeout(() => document.body.removeChild(wave), 1000);
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.createStarBurst(centerX, centerY), i * 100);
        }
    }

    createSwapEffect(cell1, cell2) { 
        const trail1 = document.createElement('div');
        trail1.className = 'rainbow-trail';
        cell1.appendChild(trail1);
        const trail2 = document.createElement('div');
        trail2.className = 'rainbow-trail';
        cell2.appendChild(trail2);
        setTimeout(() => {
            if (trail1.parentNode) trail1.parentNode.removeChild(trail1);
            if (trail2.parentNode) trail2.parentNode.removeChild(trail2);
        }, 800);
    }

    createStarBurst(x, y) { 
        const star = document.createElement('div');
        star.className = 'star-burst star-animation';
        star.style.left = x + 'px';
        star.style.top = y + 'px';
        document.body.appendChild(star);
        setTimeout(() => document.body.removeChild(star), 1200);
    }

    createParticleExplosion(cell, count = 15) { 
        const rect = cell.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#ff9800', '#e91e63', '#9c27b0'];
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle particle-explosion';
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            particle.style.left = centerX + 'px';
            particle.style.top = centerY + 'px';
            const angle = (Math.PI * 2 * i) / count;
            const distance = 50 + Math.random() * 100;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;
            particle.style.setProperty('--dx', dx + 'px');
            particle.style.setProperty('--dy', dy + 'px');
            document.body.appendChild(particle);
            setTimeout(() => document.body.removeChild(particle), 1500);
        }
    }

    createFloatingPoints(cell, points) { 
        const rect = cell.getBoundingClientRect();
        const floatingDiv = document.createElement('div');
        floatingDiv.className = 'floating-points';
        floatingDiv.textContent = `+${points}`;
        floatingDiv.style.left = rect.left + rect.width/2 + 'px';
        floatingDiv.style.top = rect.top + rect.height/2 + 'px';
        if (points >= 100) {
            floatingDiv.classList.add('glow-pulse');
            floatingDiv.style.fontSize = '2rem';
        }
        document.body.appendChild(floatingDiv);
        setTimeout(() => document.body.removeChild(floatingDiv), 2000);
    }

    showComboMessage(message) { 
        const comboDiv = document.createElement('div');
        comboDiv.className = 'combo-message';
        comboDiv.textContent = message;
        document.body.appendChild(comboDiv);
        const rect = comboDiv.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        for (let i = 0; i < 15; i++) {
            setTimeout(() => this.createStarBurst(
                centerX + (Math.random() - 0.5) * 200,
                centerY + (Math.random() - 0.5) * 200
            ), i * 50);
        }
        setTimeout(() => document.body.removeChild(comboDiv), 2000);
    }
}

window.onload = () => {
    new PositiveWordsGame();
};