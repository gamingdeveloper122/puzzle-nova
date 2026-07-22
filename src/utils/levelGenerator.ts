import { ModeRules, TileState } from '../types/game';
import { solveLightsOutGF2 } from './solver';

export interface LevelDefinition {
  levelNumber: number;
  rows: number;
  cols: number;
  initialGrid: number[][]; // 0: off, 1: on, 2,3 for colors
  tileStates?: TileState[][];
  parMoves: number;
  timeLimitSeconds?: number;
  moveLimit?: number;
}

// Simple deterministic random number generator seeded by (modeId + levelIndex)
function seededRandom(seed: number) {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateLevel(
  modeId: string,
  levelIndex: number,
  rules: ModeRules
): LevelDefinition {
  const rows = rules.gridSize;
  const cols = rules.gridSize;
  const colorCount = rules.colorCount || 2;

  // Base seed for deterministic reproducibility
  let seed = 0;
  for (let i = 0; i < modeId.length; i++) {
    seed += modeId.charCodeAt(i) * (i + 1);
  }
  seed += levelIndex * 1337;

  // Number of random clicks to scramble
  let scrambleClicks = 2 + Math.floor(levelIndex / 2);
  if (rows >= 6) scrambleClicks += 2;
  if (rows >= 8) scrambleClicks += 4;
  if (rules.isBossRush) scrambleClicks += 6;
  scrambleClicks = Math.min(scrambleClicks, Math.floor(rows * cols * 0.6));

  // Create empty 0 grid
  let grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  // Apply scramble clicks
  for (let click = 0; click < scrambleClicks; click++) {
    const r = Math.floor(seededRandom(seed++) * rows);
    const c = Math.floor(seededRandom(seed++) * cols);

    // Toggle (r,c) and neighbors
    const targets = [
      [r, c],
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];

    if (rules.hasMirror) {
      targets.push([rows - 1 - r, cols - 1 - c]);
    }

    if (rules.isChaos) {
      // Diagonal neighbors in chaos mode
      targets.push([r - 1, c - 1], [r - 1, c + 1], [r + 1, c - 1], [r + 1, c + 1]);
    }

    for (const [tr, tc] of targets) {
      if (tr >= 0 && tr < rows && tc >= 0 && tc < cols) {
        grid[tr][tc] = (grid[tr][tc] + 1) % colorCount;
      }
    }
  }

  // Verify non-zero grid (if all 0, flip center)
  let activeCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] > 0) activeCount++;
    }
  }
  if (activeCount === 0) {
    const centerR = Math.floor(rows / 2);
    const centerC = Math.floor(cols / 2);
    grid[centerR][centerC] = 1;
    if (centerR - 1 >= 0) grid[centerR - 1][centerC] = 1;
    if (centerR + 1 < rows) grid[centerR + 1][centerC] = 1;
  }

  // Calculate true GF(2) min steps if 2 colors and standard rules
  let minSteps = scrambleClicks;
  if (colorCount === 2 && !rules.hasMirror && !rules.isChaos) {
    const solution = solveLightsOutGF2(grid, rows, cols);
    if (solution.solvable) {
      minSteps = solution.minSteps;
    }
  }

  const parMoves = Math.max(1, minSteps);

  // Tile states setup for frozen, bomb, locked
  const tileStates: TileState[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ value: 0 }))
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tileStates[r][c] = {
        value: grid[r][c],
        isFrozen: rules.hasFrozenTiles && (r + c + levelIndex) % 4 === 0,
        frozenTapsLeft: rules.hasFrozenTiles && (r + c + levelIndex) % 4 === 0 ? 2 : 0,
        isBomb: rules.isTimeBomb && r === Math.floor(rows / 2) && c === Math.floor(cols / 2),
        bombTimer: rules.isTimeBomb ? 15 + Math.floor(seededRandom(seed++) * 10) : undefined,
      };
    }
  }

  // Time & move limits
  let timeLimitSeconds = rules.timeLimitSeconds;
  if (rules.isTimeBased && !timeLimitSeconds) {
    timeLimitSeconds = Math.max(15, 60 - levelIndex);
  }

  let moveLimit = rules.moveLimit;
  if (rules.isMoveRestricted && !moveLimit) {
    moveLimit = parMoves + 3;
  }

  return {
    levelNumber: levelIndex + 1,
    rows,
    cols,
    initialGrid: grid,
    tileStates,
    parMoves,
    timeLimitSeconds,
    moveLimit,
  };
}
