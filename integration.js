let game;
let gameBoardElement;
let mineCountElement;
let timerElement;
let difficultySelect;
let messageArea;

function init() {
  game = new Game();
  gameBoardElement = document.getElementById('game-board');
  mineCountElement = document.getElementById('mine-count');
  timerElement = document.getElementById('timer');
  difficultySelect = document.getElementById('difficulty');
  messageArea = document.getElementById('message-area');
  
  document.getElementById('restart-btn').addEventListener('click', () => {
    restartCurrentGame();
  });
  
  difficultySelect.addEventListener('change', (e) => {
    startNewGame(e.target.value);
  });
  
  startNewGame('beginner');
}

function startNewGame(difficulty) {
  game.restartGame(difficulty);
  renderBoard();
  updateStats();
}

function restartCurrentGame() {
  const difficulty = difficultySelect.value;
  startNewGame(difficulty);
}

function renderBoard() {
  const gameState = game.getGameState();
  gameBoardElement.innerHTML = '';
  
  const board = document.createElement('div');
  board.className = 'board';
  board.style.gridTemplateColumns = `repeat(${game.cols}, 25px)`;
  board.style.gridTemplateRows = `repeat(${game.rows}, 25px)`;
  
  for (let y = 0; y < game.rows; y++) {
    for (let x = 0; x < game.cols; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.x = x;
      cell.dataset.y = y;
      
      if (gameState.board[y][x].isRevealed) {
        cell.classList.add('revealed');
        if (gameState.board[y][x].isMine) {
          cell.classList.add('mine');
          cell.textContent = '💣';
        } else if (gameState.board[y][x].neighborMines > 0) {
          cell.textContent = gameState.board[y][x].neighborMines;
          cell.classList.add(`number-${gameState.board[y][x].neighborMines}`);
        }
      } else if (gameState.board[y][x].isFlagged) {
        cell.classList.add('flagged');
        cell.textContent = '🚩';
      }
      
      cell.addEventListener('click', () => handleCellClick(x, y));
      cell.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        handleRightClick(x, y);
      });
      
      board.appendChild(cell);
    }
  }
  
  gameBoardElement.appendChild(board);
}

function handleCellClick(x, y) {
  if (game.gameOver) return;
  
  game.revealCell(x, y);
  renderBoard();
  updateStats();
  
  if (game.checkLoss()) {
    showMessage('Game Over! Better luck next time.', 'game-over');
  } else if (game.checkWin()) {
    showMessage('Congratulations! You won!', 'game-won');
  }
}

function handleRightClick(x, y) {
  if (game.gameOver) return;
  
  game.flagCell(x, y);
  renderBoard();
  updateStats();
}

function updateStats() {
  const gameState = game.getGameState();
  mineCountElement.textContent = gameState.minesLeft.toString().padStart(3, '0');
  timerElement.textContent = gameState.timer.toString().padStart(3, '0');
  
  const restartBtn = document.getElementById('restart-btn');
  if (game.gameWon) {
    restartBtn.innerHTML = '<span class="icon">😎</span>';
  } else if (game.gameOver) {
    restartBtn.innerHTML = '<span class="icon">😵</span>';
  } else {
    restartBtn.innerHTML = '<span class="icon">😊</span>';
  }
}

function showMessage(message, className) {
  messageArea.textContent = message;
  messageArea.className = `message-area ${className}`;
}

document.addEventListener('DOMContentLoaded', init);
