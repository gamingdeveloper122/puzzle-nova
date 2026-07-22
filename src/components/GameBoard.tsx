import React, { useState, useEffect, useRef } from 'react';
import { GameMode, PlayerProfile, TileState } from '../types/game';
import { LevelDefinition, generateLevel } from '../utils/levelGenerator';
import { getOptimalNextMove } from '../utils/solver';
import { soundEngine } from '../utils/soundEngine';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  RotateCcw,
  Lightbulb,
  Pause,
  FastForward,
  Star,
  Timer,
  Shield,
  HelpCircle,
  Zap,
} from 'lucide-react';

interface GameBoardProps {
  mode: GameMode;
  levelIndex: number;
  profile: PlayerProfile;
  onBack: () => void;
  onWinLevel: (stars: number, moves: number, timeSeconds: number) => void;
  onUsePowerup: (type: 'hints' | 'undos' | 'skips') => boolean;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  mode,
  levelIndex,
  profile,
  onBack,
  onWinLevel,
  onUsePowerup,
}) => {
  const [level, setLevel] = useState<LevelDefinition | null>(null);
  const [grid, setGrid] = useState<number[][]>([]);
  const [tileStates, setTileStates] = useState<TileState[][]>([]);
  const [moveCount, setMoveCount] = useState<number>(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [undoStack, setUndoStack] = useState<{ grid: number[][]; tileStates: TileState[][] }[]>([]);
  const [hintPos, setHintPos] = useState<{ r: number; c: number } | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isGameWon, setIsGameWon] = useState<boolean>(false);
  const [isGameLost, setIsGameLost] = useState<boolean>(false);
  const [lossReason, setLossReason] = useState<string>('');
  const [hideTiles, setHideTiles] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // For Dual Grid Mode
  const [grid2, setGrid2] = useState<number[][]>([]);

  // Timer interval
  useEffect(() => {
    const lvl = generateLevel(mode.id, levelIndex, mode.rules);
    setLevel(lvl);
    setGrid(lvl.initialGrid);
    if (lvl.tileStates) setTileStates(lvl.tileStates);
    setMoveCount(0);
    setUndoStack([]);
    setHintPos(null);
    setIsGameWon(false);
    setIsGameLost(false);
    setLossReason('');
    setElapsedSeconds(0);
    setHideTiles(false);

    if (mode.rules.isDualGrid) {
      setGrid2(lvl.initialGrid.map((row) => [...row]));
    }

    if (lvl.timeLimitSeconds) {
      setTimeRemaining(lvl.timeLimitSeconds);
    } else {
      setTimeRemaining(null);
    }

    // Memory / Blindfold auto-hide after 3s
    if (mode.rules.isBlindfold) {
      const timer = setTimeout(() => {
        setHideTiles(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [mode, levelIndex]);

  // Clock tick
  useEffect(() => {
    if (isPaused || isGameWon || isGameLost || !level) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);

      if (timeRemaining !== null) {
        setTimeRemaining((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            setIsGameLost(true);
            setLossReason('Time Expired!');
            soundEngine.playError();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, isGameWon, isGameLost, timeRemaining, level]);

  // Check victory condition
  const checkVictory = (currentGrid: number[][], currentGrid2?: number[][]) => {
    let allOff = true;
    for (let r = 0; r < currentGrid.length; r++) {
      for (let c = 0; c < currentGrid[0].length; c++) {
        if (currentGrid[r][c] !== 0) {
          allOff = false;
          break;
        }
      }
    }

    if (mode.rules.isDualGrid && currentGrid2) {
      for (let r = 0; r < currentGrid2.length; r++) {
        for (let c = 0; c < currentGrid2[0].length; c++) {
          if (currentGrid2[r][c] !== 0) {
            allOff = false;
            break;
          }
        }
      }
    }

    if (allOff) {
      setIsGameWon(true);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      soundEngine.playWinFanfare();

      // Calculate star rating (3 stars for <= par, 2 stars for <= par + 5, 1 star otherwise)
      let stars = 1;
      const par = level?.parMoves || 5;
      if (moveCount + 1 <= par) stars = 3;
      else if (moveCount + 1 <= par + 5) stars = 2;

      onWinLevel(stars, moveCount + 1, elapsedSeconds);
    }
  };

  // Toggle Tile Handler
  const handleTileClick = (r: number, c: number, isGrid2 = false) => {
    if (isPaused || isGameWon || isGameLost || !level) return;

    // Invisible path mode hides after first move
    if (mode.rules.isInvisible && moveCount === 0) {
      setHideTiles(true);
    }

    // Check Frozen Tiles
    const currentStates = tileStates.map((row) => row.map((st) => ({ ...st })));
    const tileState = currentStates[r][c];
    if (tileState?.isFrozen && (tileState.frozenTapsLeft || 0) > 1) {
      tileState.frozenTapsLeft = (tileState.frozenTapsLeft || 2) - 1;
      setTileStates(currentStates);
      soundEngine.playClick();
      return;
    }

    // Save Undo Snapshot
    setUndoStack((prev) => [...prev, { grid: grid.map((row) => [...row]), tileStates: currentStates }]);

    const colorCount = mode.rules.colorCount || 2;
    const newGrid = grid.map((row) => [...row]);
    const targets = [
      [r, c],
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];

    if (mode.rules.hasMirror) {
      targets.push([level.rows - 1 - r, level.cols - 1 - c]);
    }

    if (mode.rules.isChaos) {
      targets.push([r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]);
    }

    for (const [tr, tc] of targets) {
      if (tr >= 0 && tr < level.rows && tc >= 0 && tc < level.cols) {
        newGrid[tr][tc] = (newGrid[tr][tc] + 1) % colorCount;
      }
    }

    // Shift Rows mechanic
    if (mode.rules.hasShiftRows) {
      for (let i = 0; i < level.rows; i++) {
        const last = newGrid[i].pop()!;
        newGrid[i].unshift(last);
      }
    }

    setGrid(newGrid);
    setMoveCount((prev) => prev + 1);
    setHintPos(null);
    soundEngine.playToggle(newGrid[r][c]);

    // Move Limit Check
    if (mode.rules.isMoveRestricted && level.moveLimit) {
      if (moveCount + 1 > level.moveLimit) {
        setIsGameLost(true);
        setLossReason('Move Limit Exceeded!');
        soundEngine.playError();
        return;
      }
    }

    // Check victory
    checkVictory(newGrid);
  };

  // Hint button handler
  const handleUseHint = () => {
    if (!level) return;
    if (profile.hintsRemaining <= 0) {
      if (!onUsePowerup('hints')) return;
    } else {
      onUsePowerup('hints');
    }

    const optimal = getOptimalNextMove(grid, level.rows, level.cols);
    if (optimal) {
      setHintPos(optimal);
      soundEngine.playCoin();
    }
  };

  // Undo button handler
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    if (profile.undosRemaining <= 0) {
      if (!onUsePowerup('undos')) return;
    } else {
      onUsePowerup('undos');
    }

    const last = undoStack[undoStack.length - 1];
    setGrid(last.grid);
    setTileStates(last.tileStates);
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    setMoveCount((prev) => Math.max(0, prev - 1));
    soundEngine.playClick();
  };

  // Track Mouse for Night Mode flashlight
  const handleMouseMove = (e: React.MouseEvent) => {
    if (mode.rules.isNightMode) {
      const rect = e.currentTarget.getBoundingClientRect();
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  };

  if (!level) return null;

  return (
    <div className="relative z-10 flex flex-col justify-between min-h-screen max-w-lg md:max-w-2xl mx-auto px-4 py-3 sm:py-5 text-slate-100">
      {/* GAME HEADER BAR */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit</span>
        </button>

        <div className="text-center">
          <h3 className="text-sm font-black font-['Orbitron',sans-serif] tracking-wider text-cyan-300">
            {mode.title}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase">
            Level {level.levelNumber} &bull; Par: {level.parMoves}
          </p>
        </div>

        <button
          onClick={() => setIsPaused(!isPaused)}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          <Pause className="w-4 h-4" />
        </button>
      </div>

      {/* STATS BAR: Moves + Timer */}
      <div className="flex items-center justify-between px-2 my-2 text-xs font-bold">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/70 border border-slate-800">
          <span className="text-slate-400">Moves:</span>
          <span className="text-white font-black text-sm">{moveCount}</span>
          {level.moveLimit && (
            <span className="text-slate-500">/ {level.moveLimit}</span>
          )}
        </div>

        {timeRemaining !== null && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Timer className="w-4 h-4 animate-pulse" />
            <span className="font-black text-sm">{timeRemaining}s</span>
          </div>
        )}
      </div>

      {/* ACTIVE PUZZLE GRID */}
      <div
        onMouseMove={handleMouseMove}
        className={`relative my-auto flex items-center justify-center p-4 rounded-3xl bg-slate-950/80 border border-slate-800 shadow-2xl overflow-hidden ${
          mode.rules.isRetro ? 'font-mono rounded-none border-4 border-pink-500' : ''
        }`}
      >
        {/* Night mode flashlight overlay */}
        {mode.rules.isNightMode && (
          <div
            className="absolute inset-0 pointer-events-none z-20"
            style={{
              background: `radial-gradient(circle 120px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(11, 6, 24, 0.95) 100%)`,
            }}
          />
        )}

        <div
          className="grid gap-2 sm:gap-3 w-full max-w-sm sm:max-w-md aspect-square"
          style={{
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
          }}
        >
          {grid.map((row, r) =>
            row.map((val, c) => {
              const isHint = hintPos?.r === r && hintPos?.c === c;
              const isTileHidden = hideTiles && val > 0;
              const tileState = tileStates[r]?.[c];

              let bgStyle =
                val === 0
                  ? 'bg-slate-900/90 border-slate-800 shadow-inner'
                  : val === 1
                  ? 'bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600 shadow-[0_0_20px_rgba(34,211,238,0.6)] border-cyan-300'
                  : 'bg-gradient-to-br from-purple-400 via-purple-500 to-indigo-600 shadow-[0_0_20px_rgba(168,85,247,0.6)] border-purple-300';

              if (isTileHidden) {
                bgStyle = 'bg-slate-900/90 border-slate-800';
              }

              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleTileClick(r, c)}
                  className={`relative aspect-square rounded-2xl border-2 flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 ${bgStyle} ${
                    isHint ? 'ring-4 ring-amber-400 animate-bounce' : ''
                  }`}
                >
                  {/* Frozen Ice Overlay */}
                  {tileState?.isFrozen && (
                    <div className="absolute inset-0 bg-cyan-200/30 backdrop-blur-[1px] rounded-2xl border-2 border-cyan-200 flex items-center justify-center">
                      <span className="text-xs font-black text-cyan-100">ICE</span>
                    </div>
                  )}

                  {/* Bomb Timer Overlay */}
                  {tileState?.isBomb && (
                    <div className="absolute top-1 right-1 px-1 py-0.2 rounded bg-red-600 text-[9px] font-black text-white">
                      💣 {tileState.bombTimer}s
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* BOTTOM ACTION POWERUPS BAR */}
      <div className="flex items-center justify-around gap-2 p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md mt-3">
        {/* Hint */}
        <button
          onClick={handleUseHint}
          className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-amber-400 transition-all hover:scale-105 active:scale-95"
        >
          <Lightbulb className="w-5 h-5" />
          <span className="text-[10px] font-bold">Hint ({profile.hintsRemaining})</span>
        </button>

        {/* Undo */}
        <button
          onClick={handleUndo}
          className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-cyan-400 transition-all hover:scale-105 active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-[10px] font-bold">Undo ({profile.undosRemaining})</span>
        </button>

        {/* Restart */}
        <button
          onClick={() => {
            setGrid(level.initialGrid);
            setMoveCount(0);
            setUndoStack([]);
            setHintPos(null);
            setIsGameWon(false);
            setIsGameLost(false);
          }}
          className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-purple-400 transition-all hover:scale-105 active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-[10px] font-bold">Restart</span>
        </button>

        {/* Skip Level */}
        <button
          onClick={() => {
            if (profile.skipsRemaining > 0 || onUsePowerup('skips')) {
              onWinLevel(3, level.parMoves, elapsedSeconds);
            }
          }}
          className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-emerald-400 transition-all hover:scale-105 active:scale-95"
        >
          <FastForward className="w-5 h-5" />
          <span className="text-[10px] font-bold">Skip ({profile.skipsRemaining})</span>
        </button>
      </div>
    </div>
  );
};
