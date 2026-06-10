'use client';

import React, { useState, useEffect } from 'react';

type Cell = {
  x: number;
  y: number;
  hit: boolean;
  ship: boolean;
};

type Board = Cell[][];

export default function BattleshipGame() {
  const [playerBoard, setPlayerBoard] = useState<Board>([]);
  const [aiBoard, setAiBoard] = useState<Board>([]);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string>('');
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [message, setMessage] = useState("Your turn! Click on the AI's board.");

  useEffect(() => {
    const createBoard = (): Board => {
      const board: Board = Array.from({ length: 4 }, (_, y) =>
        Array.from({ length: 4 }, (_, x) => ({ x, y, hit: false, ship: false }))
      );

      const isHorizontal = Math.random() > 0.5;
      const startX = Math.floor(Math.random() * (isHorizontal ? 2 : 4));
      const startY = Math.floor(Math.random() * (isHorizontal ? 4 : 2));

      for (let i = 0; i < 3; i++) {
        if (isHorizontal) {
          board[startY][startX + i].ship = true;
        } else {
          board[startY + i][startX].ship = true;
        }
      }
      return board;
    };

    setPlayerBoard(createBoard());
    setAiBoard(createBoard());
  }, []);

  const checkWin = (board: Board): boolean => {
    return board.flat().every(cell => !cell.ship || cell.hit);
  };

  const handlePlayerAttack = (x: number, y: number) => {
    if (!isPlayerTurn || gameOver || aiBoard[y][x].hit) return;

    const newAiBoard = aiBoard.map(row => row.map(cell => ({ ...cell })));
    newAiBoard[y][x].hit = true;
    setAiBoard(newAiBoard);

    setMessage(newAiBoard[y][x].ship ? "🎯 Hit!" : "💦 Miss!");

    if (checkWin(newAiBoard)) {
      setGameOver(true);
      setWinner("Player");
      return;
    }

    setIsPlayerTurn(false);
    setTimeout(aiTurn, 800);
  };

  const aiTurn = () => {
    let x: number, y: number;
    do {
      x = Math.floor(Math.random() * 4);
      y = Math.floor(Math.random() * 4);
    } while (playerBoard[y][x].hit);

    const newPlayerBoard = playerBoard.map(row => row.map(cell => ({ ...cell })));
    newPlayerBoard[y][x].hit = true;
    setPlayerBoard(newPlayerBoard);

    setMessage(newPlayerBoard[y][x].ship ? "🤖 AI Hit your ship!" : "🤖 AI Missed!");

    if (checkWin(newPlayerBoard)) {
      setGameOver(true);
      setWinner("AI");
    } else {
      setIsPlayerTurn(true);
      setMessage("Your turn!");
    }
  };

  const resetGame = () => window.location.reload();

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-10">Mini Battleship</h1>

        <div className="flex flex-col lg:flex-row justify-center gap-12">
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-center text-green-400">Your Board</h2>
            <BoardGrid board={playerBoard} isPlayerBoard={true} onClick={() => {}} />
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4 text-center text-red-400">AI Board</h2>
            <BoardGrid board={aiBoard} isPlayerBoard={false} onClick={handlePlayerAttack} />
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-2xl mb-6">{message}</p>
          {gameOver && <div className="text-4xl font-bold text-yellow-400 mb-6">🎉 {winner} Wins! 🎉</div>}
          <button onClick={resetGame} className="px-10 py-4 bg-blue-600 hover:bg-blue-700 rounded-xl text-xl">
            New Game
          </button>
        </div>
      </div>
    </div>
  );
}

function BoardGrid({ 
  board, 
  isPlayerBoard, 
  onClick 
}: { 
  board: Board; 
  isPlayerBoard: boolean; 
  onClick: (x: number, y: number) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 bg-gray-800 p-4 rounded-2xl">
      {board.flat().map((cell, idx) => {
        const x = idx % 4;
        const y = Math.floor(idx / 4);
        let display = '';

        if (cell.hit) display = cell.ship ? 'X' : 'O';
        else if (isPlayerBoard && cell.ship) display = 'B';

        return (
          <button
            key={idx}
            onClick={() => onClick(x, y)}
            disabled={isPlayerBoard || cell.hit}
            className={`
              w-20 h-20 text-4xl font-bold rounded-xl border-2 border-gray-600
              ${cell.hit 
                ? (cell.ship ? 'bg-red-600' : 'bg-gray-500') 
                : 'bg-gray-700 hover:bg-gray-600'}
              ${isPlayerBoard ? '' : 'cursor-pointer hover:scale-105'}
            `}
          >
            {display}
          </button>
        );
      })}
    </div>
  );
}