'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { saveScore, getMyHighScore } from '@/lib/api/games';
import { toast } from 'sonner';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

const W = 400;
const H = 500;
const ROAD_W = 220;
const LANE_W = ROAD_W / 3;
const ROAD_X = (W - ROAD_W) / 2;
const CAR_W = 40;
const CAR_H = 70;
const PLAYER_Y = H - CAR_H - 20;

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  lane: number;
}

const OBS_COLORS = ['#ef4444', '#3b82f6', '#8b5cf6', '#f97316', '#06b6d4'];

export function DrivingGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const gameRunning = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());

  const playerX = useRef(W / 2 - CAR_W / 2);
  const obstacles = useRef<Obstacle[]>([]);
  const scoreRef = useRef(0);
  const speedRef = useRef(3);
  const frameRef = useRef(0);
  const roadOffset = useRef(0);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    getMyHighScore('driving').then(setHighScore);
  }, []);

  const drawCar = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, color: string, isPlayer: boolean) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, CAR_W, CAR_H, 8);
    ctx.fill();

    ctx.fillStyle = isPlayer ? '#93c5fd' : '#fca5a5';
    ctx.fillRect(x + 5, y + (isPlayer ? CAR_H - 25 : 10), 13, 12);
    ctx.fillRect(x + CAR_W - 18, y + (isPlayer ? CAR_H - 25 : 10), 13, 12);

    if (isPlayer) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + 3, y + CAR_H - 12, 8, 8);
      ctx.fillRect(x + CAR_W - 11, y + CAR_H - 12, 8, 8);
    }

    ctx.fillStyle = '#111';
    ctx.fillRect(x - 4, y + 8, 6, 14);
    ctx.fillRect(x + CAR_W - 2, y + 8, 6, 14);
    ctx.fillRect(x - 4, y + CAR_H - 22, 6, 14);
    ctx.fillRect(x + CAR_W - 2, y + CAR_H - 22, 6, 14);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#1a2740';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, ROAD_X, H);
    ctx.fillRect(ROAD_X + ROAD_W, 0, ROAD_X, H);

    ctx.fillStyle = '#374151';
    ctx.fillRect(ROAD_X, 0, ROAD_W, H);

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.setLineDash([30, 20]);
    ctx.lineDashOffset = -roadOffset.current;
    for (let i = 1; i < 3; i++) {
      const lx = ROAD_X + i * LANE_W;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, H);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.strokeRect(ROAD_X, 0, ROAD_W, H);

    obstacles.current.forEach((obs) => {
      drawCar(ctx, obs.x, obs.y, obs.color, false);
    });

    drawCar(ctx, playerX.current, PLAYER_Y, '#22c55e', true);

    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(10, 10, 130, 40);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`Score: ${Math.floor(scoreRef.current)}`, 20, 34);

    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(W - 140, 10, 130, 40);
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`Best: ${highScore}`, W - 130, 34);
  }, [drawCar, highScore]);

  const checkCollision = useCallback(() => {
    const px = playerX.current;
    const py = PLAYER_Y;
    return obstacles.current.some(
      (obs) =>
        px < obs.x + obs.w - 4 &&
        px + CAR_W - 4 > obs.x &&
        py < obs.y + obs.h - 4 &&
        py + CAR_H - 4 > obs.y
    );
  }, []);

  const endGame = useCallback(async () => {
    gameRunning.current = false;
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setGameOver(true);
    const finalScore = Math.floor(scoreRef.current);
    if (finalScore > 0) {
      try {
        await saveScore('driving', finalScore);
        if (finalScore > highScore) {
          setHighScore(finalScore);
          toast.success(`New high score: ${finalScore}!`);
        }
      } catch { /* ignore */ }
    }
  }, [highScore]);

  const gameLoopRef = useRef<() => void>(() => {});

  const gameLoop = useCallback(() => {
    if (!gameRunning.current) return;
    frameRef.current++;
    scoreRef.current += 0.1;
    speedRef.current = 3 + Math.floor(scoreRef.current / 100) * 0.5;
    roadOffset.current = (roadOffset.current + speedRef.current) % 50;

    if (keysRef.current.has('ArrowLeft') || keysRef.current.has('a')) {
      playerX.current = Math.max(ROAD_X + 2, playerX.current - 4);
    }
    if (keysRef.current.has('ArrowRight') || keysRef.current.has('d')) {
      playerX.current = Math.min(ROAD_X + ROAD_W - CAR_W - 2, playerX.current + 4);
    }

    obstacles.current = obstacles.current
      .map((obs) => ({ ...obs, y: obs.y + speedRef.current }))
      .filter((obs) => obs.y < H + CAR_H);

    if (frameRef.current % Math.max(30, 80 - Math.floor(scoreRef.current / 50) * 5) === 0) {
      const lane = Math.floor(Math.random() * 3);
      obstacles.current.push({
        x: ROAD_X + lane * LANE_W + (LANE_W - CAR_W) / 2,
        y: -CAR_H,
        w: CAR_W,
        h: CAR_H,
        color: OBS_COLORS[Math.floor(Math.random() * OBS_COLORS.length)],
        lane,
      });
    }

    if (checkCollision()) {
      endGame();
      return;
    }

    setScore(Math.floor(scoreRef.current));
    draw();
    animRef.current = requestAnimationFrame(() => gameLoopRef.current());
  }, [draw, checkCollision, endGame]);

  useEffect(() => {
    gameLoopRef.current = gameLoop;
  }, [gameLoop]);

  const startGame = useCallback(() => {
    playerX.current = W / 2 - CAR_W / 2;
    obstacles.current = [];
    scoreRef.current = 0;
    speedRef.current = 3;
    frameRef.current = 0;
    roadOffset.current = 0;
    gameRunning.current = true;
    setScore(0); setGameOver(false); setStarted(true);
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [draw]);

  const handleTouchLeft = (pressed: boolean) => {
    if (pressed) keysRef.current.add('ArrowLeft'); else keysRef.current.delete('ArrowLeft');
  };
  const handleTouchRight = (pressed: boolean) => {
    if (pressed) keysRef.current.add('ArrowRight'); else keysRef.current.delete('ArrowRight');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="rounded-xl border border-white/10 shadow-2xl"
        />
        {(!started || gameOver) && (
          <div className="absolute inset-0 rounded-xl bg-black/80 flex flex-col items-center justify-center gap-4">
            {gameOver ? (
              <>
                <p className="text-4xl font-bold text-white">Game Over!</p>
                <p className="text-yellow-400 text-xl font-semibold">Score: {score}</p>
                {score >= highScore && score > 0 && (
                  <p className="text-green-400 text-sm flex items-center gap-1"><Trophy className="w-4 h-4" /> New High Score!</p>
                )}
              </>
            ) : (
              <>
                <div className="text-5xl mb-2">🚗</div>
                <p className="text-2xl font-bold text-white">Road Runner</p>
                <p className="text-gray-400 text-sm">Dodge the traffic!</p>
              </>
            )}
            <Button
              onClick={startGame}
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold px-8 mt-2"
            >
              <Play className="w-4 h-4 mr-2" /> {gameOver ? 'Play Again' : 'Start Driving'}
            </Button>
          </div>
        )}

        <div className="flex gap-2 mt-3 lg:hidden">
          <button
            className="flex-1 h-16 bg-white/10 border border-white/20 rounded-xl text-white text-2xl font-bold active:bg-white/20"
            onTouchStart={() => handleTouchLeft(true)}
            onTouchEnd={() => handleTouchLeft(false)}
            onMouseDown={() => handleTouchLeft(true)}
            onMouseUp={() => handleTouchLeft(false)}
          >
            ◀
          </button>
          <button
            className="flex-1 h-16 bg-white/10 border border-white/20 rounded-xl text-white text-2xl font-bold active:bg-white/20"
            onTouchStart={() => handleTouchRight(true)}
            onTouchEnd={() => handleTouchRight(false)}
            onMouseDown={() => handleTouchRight(true)}
            onMouseUp={() => handleTouchRight(false)}
          >
            ▶
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full lg:w-48">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
          {[
            { label: 'Score', value: score, color: 'text-yellow-400' },
            { label: 'Best', value: highScore, color: 'text-orange-400' },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
              <p className={`text-2xl font-bold font-mono ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        <Button
          onClick={startGame}
          variant="outline"
          className="w-full border-white/20 text-gray-300"
        >
          <RotateCcw className="w-4 h-4 mr-2" /> Restart
        </Button>

        <div className="bg-white/3 border border-white/8 rounded-xl p-3 text-xs text-gray-500 space-y-1">
          <p className="text-gray-400 font-medium mb-1">Controls</p>
          <p>← → Arrow keys</p>
          <p>A D keys</p>
          <p className="text-gray-600">Tap buttons on mobile</p>
        </div>
      </div>
    </div>
  );
}
