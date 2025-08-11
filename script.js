// script.js

(() => {
  const playAiBtn = document.getElementById('play-ai');
  const playLocalBtn = document.getElementById('play-local');
  const gameEl = document.getElementById('game');
  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const scoreXEl = document.getElementById('scoreX');
  const scoreOEl = document.getElementById('scoreO');

  const winLines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  let board = Array(9).fill(null);
  let current = 'X';
  let gameOver = false;
  let scores = { X: 0, O: 0 };
  let mode = null; // 'ai' or 'local'

  function createBoard() {
    boardEl.innerHTML = '';
    for(let i=0; i<9; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.index = i;
      cell.addEventListener('click', onCellClick);
      boardEl.appendChild(cell);
    }
  }

  function updateUI() {
    for(let i=0; i<9; i++) {
      const cell = boardEl.children[i];
      cell.textContent = board[i] || '';
      cell.classList.remove('x', 'o', 'win', 'disabled');
      if(board[i]) cell.classList.add(board[i].toLowerCase());
      if(gameOver || board[i]) cell.classList.add('disabled');
    }

    if(!gameOver) {
      statusEl.textContent = `Player ${current}'s turn`;
    }

    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
  }

  function checkWinner(b = board) {
    for(const [a,b1,c] of winLines){
      if(b[a] && b[a] === b[b1] && b[a] === b[c]){
        return { winner: b[a], line: [a,b1,c] };
      }
    }
    if(b.every(Boolean)) return { winner: null };
    return null;
  }

  function highlightWin(line) {
    line.forEach(i => boardEl.children[i].classList.add('win'));
  }

  function onCellClick(e) {
    if(gameOver) return;
    if(mode === 'ai' && current === 'O') return; // wait for AI move
    const i = +e.currentTarget.dataset.index;
    if(board[i]) return;

    makeMove(i, current);
  }

  function makeMove(i, player) {
    board[i] = player;
    const result = checkWinner();
    if(result) {
      gameOver = true;
      if(result.winner) {
        scores[result.winner]++;
        highlightWin(result.line);
        statusEl.textContent = `Player ${result.winner} wins!`;
      } else {
        statusEl.textContent = `It's a draw!`;
      }
      updateUI();

      setTimeout(resetBoard, 1500);
      return;
    }

    current = current === 'X' ? 'O' : 'X';
    updateUI();

    if(mode === 'ai' && current === 'O') {
      setTimeout(computerMove, 500);
    }
  }

  // AI with 90% perfect moves, 10% mistakes
  function computerMove() {
    const randomChance = Math.random();
    let bestMove;
    if(randomChance < 0.85) {
      bestMove = minimax(board, 'O').index;
    } else {
      // random move from available
      const available = board.map((v,i) => v ? null : i).filter(v=>v!==null);
      bestMove = available[Math.floor(Math.random()*available.length)];
    }
    makeMove(bestMove, 'O');
  }

  function minimax(newBoard, player) {
    const availSpots = newBoard.map((v,i) => v ? null : i).filter(v=>v!==null);
    const result = checkWinnerStatic(newBoard);
    if(result) {
      if(result.winner === 'X') return { score: -10 };
      else if(result.winner === 'O') return { score: 10 };
      else return { score: 0 };
    }
    const moves = [];
    for(let i=0; i<availSpots.length; i++) {
      const move = {};
      move.index = availSpots[i];
      newBoard[availSpots[i]] = player;
      if(player === 'O') {
        const res = minimax(newBoard, 'X');
        move.score = res.score;
      } else {
        const res = minimax(newBoard, 'O');
        move.score = res.score;
      }
      newBoard[availSpots[i]] = null;
      moves.push(move);
    }
    let bestMove;
    if(player === 'O') {
      let bestScore = -Infinity;
      for(let i=0; i<moves.length; i++) {
        if(moves[i].score > bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    } else {
      let bestScore = Infinity;
      for(let i=0; i<moves.length; i++) {
        if(moves[i].score < bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    }
    return moves[bestMove];
  }

  function checkWinnerStatic(b) {
    for(const [a,b1,c] of winLines){
      if(b[a] && b[a] === b[b1] && b[a] === b[c]){
        return { winner: b[a] };
      }
    }
    if(b.every(Boolean)) return { winner: null };
    return null;
  }

  function resetBoard() {
    board = Array(9).fill(null);
    current = 'X';
    gameOver = false;
    for(let i=0; i<9; i++) {
      boardEl.children[i]?.classList.remove('win');
    }
    updateUI();
  }

  playAiBtn.addEventListener('click', () => {
    mode = 'ai';
    scores = {X:0, O:0};
    resetBoard();
    createBoard();
    gameEl.style.display = 'flex';
    statusEl.textContent = `Player X's turn`;
  });

  playLocalBtn.addEventListener('click', () => {
    mode = 'local';
    scores = {X:0, O:0};
    resetBoard();
    createBoard();
    gameEl.style.display = 'flex';
    statusEl.textContent = `Player X's turn`;
  });

})();
