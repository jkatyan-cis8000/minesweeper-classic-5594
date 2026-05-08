const DIFFICULTIES = {
  BEGINNER: { rows: 9, cols: 9, mines: 10 },
  INTERMEDIATE: { rows: 16, cols: 16, mines: 40 },
  EXPERT: { rows: 16, cols: 30, mines: 99 }
};

class Game {
  constructor() {
    this.board = [];
    this.rows = 0;
    this.cols = 0;
    this.totalMines = 0;
    this.minesLeft = 0;
    this.gameOver = false;
    this.gameWon = false;
    this.firstClick = true;
    this.timer = 0;
    this.timerInterval = null;
  }

  restartGame(difficulty) {
    this.stopTimer();
    this.timer = 0;
    this.gameOver = false;
    this.gameWon = false;
    this.firstClick = true;
    
    const config = DIFFICULTIES[difficulty];
    this.rows = config.rows;
    this.cols = config.cols;
    this.totalMines = config.mines;
    this.minesLeft = config.mines;
    
    this.initializeBoard();
  }

  initializeBoard() {
    this.board = [];
    for (let y = 0; y < this.rows; y++) {
      const row = [];
      for (let x = 0; x < this.cols; x++) {
        row.push({
          x,
          y,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0
        });
      }
      this.board.push(row);
    }
  }

  placeMines(safeX, safeY) {
    let minesPlaced = 0;
    while (minesPlaced < this.totalMines) {
      const x = Math.floor(Math.random() * this.cols);
      const y = Math.floor(Math.random() * this.rows);
      
      if (!this.board[y][x].isMine && (x !== safeX || y !== safeY)) {
        this.board[y][x].isMine = true;
        minesPlaced++;
      }
    }
    
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.board[y][x].isMine) {
          this.board[y][x].neighborMines = this.getNeighborCount(x, y);
        }
      }
    }
  }

  getNeighborCount(x, y) {
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows) {
          if (this.board[ny][nx].isMine) {
            count++;
          }
        }
      }
    }
    return count;
  }

  revealCell(x, y) {
    if (this.gameOver || this.board[y][x].isRevealed || this.board[y][x].isFlagged) {
      return;
    }
    
    if (this.firstClick) {
      this.firstClick = false;
      this.placeMines(x, y);
      this.startTimer();
    }
    
    this.board[y][x].isRevealed = true;
    
    if (this.board[y][x].isMine) {
      this.gameOver = true;
      this.revealAllMines();
      return;
    }
    
    if (this.board[y][x].neighborMines === 0) {
      this.floodFill(x, y);
    }
    
    if (this.checkWin()) {
      this.gameWon = true;
      this.gameOver = true;
      this.flagAllMines();
      this.stopTimer();
    }
  }

  flagCell(x, y) {
    if (this.gameOver || this.board[y][x].isRevealed) return;
    
    this.board[y][x].isFlagged = !this.board[y][x].isFlagged;
    this.minesLeft += this.board[y][x].isFlagged ? -1 : 1;
  }

  floodFill(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows) {
          if (!this.board[ny][nx].isRevealed && !this.board[ny][nx].isFlagged) {
            this.board[ny][nx].isRevealed = true;
            if (this.board[ny][nx].neighborMines === 0) {
              this.floodFill(nx, ny);
            }
          }
        }
      }
    }
  }

  checkWin() {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.board[y][x].isMine && !this.board[y][x].isRevealed) {
          return false;
        }
      }
    }
    return true;
  }

  checkLoss() {
    return this.gameOver && !this.gameWon;
  }

  revealAllMines() {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.board[y][x].isMine) {
          this.board[y][x].isRevealed = true;
        }
      }
    }
  }

  flagAllMines() {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.board[y][x].isMine && !this.board[y][x].isFlagged) {
          this.board[y][x].isFlagged = true;
        }
      }
    }
    this.minesLeft = 0;
  }

  getGameState() {
    return {
      board: JSON.parse(JSON.stringify(this.board)),
      minesLeft: this.minesLeft,
      gameOver: this.gameOver,
      gameWon: this.gameWon,
      timer: this.timer
    };
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      this.timer++;
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Game, DIFFICULTIES };
}
