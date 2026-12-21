'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { saveScore, getMyHighScore } from '@/lib/api/games';
import { toast } from 'sonner';
import { Play, RotateCcw, Pause, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const TETROMINOES = [
  { shape: [[1,1,1,1]], color: '#06b6d4' },           // I
  { shape: [[1,1],[1,1]], color: '#eab308' },           // O
  { shape: [[0,1,0],[1,1,1]], color: '#a855f7' },       // T
  { shape: [[0,1,1],[1,1,0]], color: '#22c55e' },       // S
  { shape: [[1,1,0],[0,1,1]], color: '#ef4444' },       // Z
  { shape: [[1,0,0],[1,1,1]], color: '#3b82f6' },       // J
  { shape: [[0,0,1],[1,1,1]], color: '#f97316' },       // L
];

type Board = (string | null)[][];
type Piece = { shape: number[][]; color: string; x: number; y: number };

function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function randomPiece(): Piece {
  const t = TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
  return { ...t, x: Math.floor(COLS / 2) - Math.floor(t.shape[0].length / 2), y: 0 };
}

function rotatePiece(shape: number[][]): number[][] {
  return shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
}

function isValid(board: Board, piece: Piece): boolean {
  return piece.shape.every((row, dy) =>
    row.every((cell, dx) => {
      if (!cell) return true;
      const nx = piece.x + dx;
      const ny = piece.y + dy;
      return nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS && !board[ny]?.[nx];
    })
  );
}

function placePiece(board: Board, piece: Piece): Board {
  const newBoard = board.map((row) => [...row]);
  piece.shape.forEach((row, dy) =>
    row.forEach((cell, dx) => {
      if (cell) newBoard[piece.y + dy][piece.x + dx] = piece.color;
    })
  );
  return newBoard;
}

function clearLines(board: Board): { board: Board; lines: number } {
  const remaining = board.filter((row) => row.some((cell) => !cell));
  const lines = ROWS - remaining.length;
  const newBoard = [
    ...Array.from({ length: lines }, () => Array(COLS).fill(null) as (string | null)[]),
    ...remaining,
  ];
  return { board: newBoard, lines };
}

const POINTS = [0, 100, 300, 500, 800];

export function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nextCanvasRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<Board>(createBoard());
  const pieceRef = useRef<Piece>(randomPiece());
  const nextPieceRef = useRef<Piece>(randomPiece());
  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const linesRef = useRef(0);
  const gameRunningRef = useRef(false);
  const pausedRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    getMyHighScore('tetris').then(setHighScore);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.strokeRect(c * BLOCK, r * BLOCK, BLOCK, BLOCK);
      }
    }

    boardRef.current.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell) {
          ctx.fillStyle = cell;
          ctx.fillRect(c * BLOCK + 1, r * BLOCK + 1, BLOCK - 2, BLOCK - 2);
          ctx.fillStyle = 'rgba(255,255,255,0.15)';
          ctx.fillRect(c * BLOCK + 1, r * BLOCK + 1, BLOCK - 2, 6);
        }
      })
    );

    const p = pieceRef.current;
    p.shape.forEach((row, dy) =>
      row.forEach((cell, dx) => {
        if (cell) {
          const x = (p.x + dx) * BLOCK;
          const y = (p.y + dy) * BLOCK;
          ctx.fillStyle = p.color;
          ctx.fillRect(x + 1, y + 1, BLOCK - 2, BLOCK - 2);
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(x + 1, y + 1, BLOCK - 2, 6);
        }
      })
    );

    let ghostY = p.y;
    while (isValid(boardRef.current, { ...p, y: ghostY + 1 })) ghostY++;
    if (ghostY !== p.y) {
      p.shape.forEach((row, dy) =>
        row.forEach((cell, dx) => {
          if (cell) {
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect((p.x + dx) * BLOCK + 1, (ghostY + dy) * BLOCK + 1, BLOCK - 2, BLOCK - 2);
          }
        })
      );
    }

    const next = nextCanvasRef.current;
    if (next) {
      const nCtx = next.getContext('2d');
      if (nCtx) {
        nCtx.fillStyle = '#0f172a';
        nCtx.fillRect(0, 0, next.width, next.height);
        const np = nextPieceRef.current;
        const offsetX = Math.floor((4 - np.shape[0].length) / 2);
        const offsetY = Math.floor((4 - np.shape.length) / 2);
        np.shape.forEach((row, dy) =>
          row.forEach((cell, dx) => {
            if (cell) {
              nCtx.fillStyle = np.color;
              nCtx.fillRect((offsetX + dx) * 24 + 1, (offsetY + dy) * 24 + 1, 22, 22);
              nCtx.fillStyle = 'rgba(255,255,255,0.2)';
              nCtx.fillRect((offsetX + dx) * 24 + 1, (offsetY + dy) * 24 + 1, 22, 5);
            }
          })
        );
      }
    }
  }, []);

  const lockPiece = useCallback(async () => {
    boardRef.current = placePiece(boardRef.current, pieceRef.current);
    const { board, lines: cleared } = clearLines(boardRef.current);
    boardRef.current = board;

    if (cleared > 0) {
      linesRef.current += cleared;
      const pts = POINTS[cleared] * levelRef.current;
      scoreRef.current += pts;
      levelRef.current = Math.floor(linesRef.current / 10) + 1;
      setScore(scoreRef.current);
      setLevel(levelRef.current);
      setLines(linesRef.current);
    }

    pieceRef.current = nextPieceRef.current;
    nextPieceRef.current = randomPiece();

    if (!isValid(boardRef.current, pieceRef.current)) {
      gameRunningRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      setGameOver(true);
      const finalScore = scoreRef.current;
      if (finalScore > 0) {
        try {
          await saveScore('tetris', finalScore);
          if (finalScore > highScore) {
            setHighScore(finalScore);
            toast.success(`New high score: ${finalScore}!`);
          }
        } catch {
          /* ignore */
        }
      }
    }
  }, [highScore]);

  const tick = useCallback(() => {
    if (!gameRunningRef.current || pausedRef.current) return;
    const next = { ...pieceRef.current, y: pieceRef.current.y + 1 };
    if (isValid(boardRef.current, next)) {
      pieceRef.current = next;
    } else {
      lockPiece();
    }
    draw();
  }, [draw, lockPiece]);

  const startGame = useCallback(() => {
    boardRef.current = createBoard();
    pieceRef.current = randomPiece();
    nextPieceRef.current = randomPiece();
    scoreRef.current = 0;
    levelRef.current = 1;
    linesRef.current = 0;
    gameRunningRef.current = true;
    pausedRef.current = false;
    setScore(0); setLevel(1); setLines(0); setGameOver(false); setStarted(true); setPaused(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(tick, Math.max(100, 500 - (levelRef.current - 1) * 40));
    draw();
  }, [tick, draw]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (gameRunningRef.current && !pausedRef.current) {
      intervalRef.current = setInterval(tick, Math.max(100, 500 - (level - 1) * 40));
    }
  }, [level, tick]);

  const togglePause = () => {
    if (!gameRunningRef.current) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    if (!pausedRef.current) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(tick, Math.max(100, 500 - (levelRef.current - 1) * 40));
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!gameRunningRef.current || pausedRef.current) return;
      const p = pieceRef.current;
      if (e.key === 'ArrowLeft') {
        const next = { ...p, x: p.x - 1 };
        if (isValid(boardRef.current, next)) { pieceRef.current = next; draw(); }
      } else if (e.key === 'ArrowRight') {
        const next = { ...p, x: p.x + 1 };
        if (isValid(boardRef.current, next)) { pieceRef.current = next; draw(); }
      } else if (e.key === 'ArrowDown') {
        const next = { ...p, y: p.y + 1 };
        if (isValid(boardRef.current, next)) { pieceRef.current = next; } else { lockPiece(); }
        draw();
      } else if (e.key === 'ArrowUp' || e.key === 'x') {
        const rotated = rotatePiece(p.shape);
        const next = { ...p, shape: rotated };
        if (isValid(boardRef.current, next)) { pieceRef.current = next; draw(); }
      } else if (e.key === ' ') {
        e.preventDefault();
        let ny = p.y;
        while (isValid(boardRef.current, { ...p, y: ny + 1 })) ny++;
        pieceRef.current = { ...p, y: ny };
        lockPiece(); draw();
      } else if (e.key === 'p') {
        togglePause();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [draw, lockPiece]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={COLS * BLOCK}
          height={ROWS * BLOCK}
          className="rounded-xl border border-white/10 shadow-2xl"
        />
        {(!started || gameOver) && (
          <div className="absolute inset-0 rounded-xl bg-black/80 flex flex-col items-center justify-center gap-4">
            {gameOver ? (
              <>
                <p className="text-4xl font-bold text-white">Game Over</p>
                <p className="text-yellow-400 text-xl font-semibold">Score: {score}</p>
                {score >= highScore && score > 0 && (
                  <p className="text-green-400 text-sm flex items-center gap-1"><Trophy className="w-4 h-4" /> New High Score!</p>
                )}
              </>
            ) : (
              <p className="text-2xl font-bold text-white">Block Blaster</p>
            )}
            <Button
              onClick={startGame}
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold px-8"
            >
              <Play className="w-4 h-4 mr-2" /> {gameOver ? 'Play Again' : 'Start Game'}
            </Button>
          </div>
        )}
        {paused && !gameOver && (
          <div className="absolute inset-0 rounded-xl bg-black/70 flex items-center justify-center">
            <p className="text-3xl font-bold text-white">PAUSED</p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 w-full lg:w-48">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
          {[
            { label: 'Score', value: score, color: 'text-yellow-400' },
            { label: 'Level', value: level, color: 'text-green-400' },
            { label: 'Lines', value: lines, color: 'text-blue-400' },
            { label: 'Best', value: highScore, color: 'text-orange-400' },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
              <p className={`text-2xl font-bold font-mono ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Next Piece</p>
          <canvas ref={nextCanvasRef} width={96} height={96} className="rounded" />
        </div>

        <div className="space-y-2">
          {started && !gameOver && (
            <Button
              onClick={togglePause}
              variant="outline"
              className="w-full border-white/20 text-gray-300"
            >
              {paused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
              {paused ? 'Resume' : 'Pause'}
            </Button>
          )}
          <Button
            onClick={startGame}
            variant="outline"
            className="w-full border-white/20 text-gray-300"
          >
            <RotateCcw className="w-4 h-4 mr-2" /> Restart
          </Button>
        </div>

        <div className="bg-white/3 border border-white/8 rounded-xl p-3 text-xs text-gray-500 space-y-1">
          <p className="text-gray-400 font-medium mb-1">Controls</p>
          <p>← → Move</p>
          <p>↑ / X Rotate</p>
          <p>↓ Soft drop</p>
          <p>Space Hard drop</p>
          <p>P Pause</p>
        </div>
      </div>
    </div>
  );
}
