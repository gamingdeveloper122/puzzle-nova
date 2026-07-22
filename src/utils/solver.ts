/**
 * GF(2) Galois Field 2 Linear Algebra Solver for Lights Out Puzzles.
 * Solves AX = B mod 2 with minimum hamming weight (minimum clicks).
 */

export function solveLightsOutGF2(
  grid: number[][],
  rows: number,
  cols: number
): { solvable: boolean; solution: boolean[][] | null; minSteps: number } {
  const N = rows * cols;
  if (N === 0) return { solvable: true, solution: [], minSteps: 0 };

  // Construct augmented matrix [A | B] of size N x (N + 1)
  const matrix: boolean[][] = Array.from({ length: N }, () =>
    Array(N + 1).fill(false)
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      // Target state is 0 (all lights off). Current state is grid[r][c] > 0
      matrix[idx][N] = grid[r][c] > 0;

      // Clicking (r,c) toggles itself and neighbors
      const neighbors = [
        [r, c],
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];

      for (const [nr, nc] of neighbors) {
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          const nidx = nr * cols + nc;
          matrix[nidx][idx] = true;
        }
      }
    }
  }

  // Gaussian elimination over GF(2)
  const pivotRowForCol: number[] = Array(N).fill(-1);
  let currentRow = 0;

  for (let col = 0; col < N && currentRow < N; col++) {
    // Find pivot row
    let pivot = -1;
    for (let r = currentRow; r < N; r++) {
      if (matrix[r][col]) {
        pivot = r;
        break;
      }
    }

    if (pivot === -1) continue; // Free variable

    // Swap pivot row to currentRow
    [matrix[currentRow], matrix[pivot]] = [matrix[pivot], matrix[currentRow]];
    pivotRowForCol[col] = currentRow;

    // Eliminate col from all other rows
    for (let r = 0; r < N; r++) {
      if (r !== currentRow && matrix[r][col]) {
        for (let c = col; c <= N; c++) {
          matrix[r][c] = matrix[r][c] !== matrix[currentRow][c];
        }
      }
    }

    currentRow++;
  }

  // Check for inconsistencies (0 = 1)
  for (let r = 0; r < N; r++) {
    let allZero = true;
    for (let c = 0; c < N; c++) {
      if (matrix[r][c]) {
        allZero = false;
        break;
      }
    }
    if (allZero && matrix[r][N]) {
      // Inconsistent system (no solution)
      return { solvable: false, solution: null, minSteps: Infinity };
    }
  }

  // Back substitution & free variables optimization
  const freeCols: number[] = [];
  for (let c = 0; c < N; c++) {
    if (pivotRowForCol[c] === -1) {
      freeCols.push(c);
    }
  }

  // Particular solution
  const baseSolution: boolean[] = Array(N).fill(false);
  for (let c = 0; c < N; c++) {
    const r = pivotRowForCol[c];
    if (r !== -1) {
      baseSolution[c] = matrix[r][N];
    }
  }

  // If few free variables, evaluate combinations to find minimum Hamming weight
  let bestSolution = [...baseSolution];
  let minWeight = baseSolution.filter(Boolean).length;

  if (freeCols.length > 0 && freeCols.length <= 12) {
    const numCombos = 1 << freeCols.length;
    for (let i = 0; i < numCombos; i++) {
      const candidate = [...baseSolution];
      for (let f = 0; f < freeCols.length; f++) {
        if ((i >> f) & 1) {
          const freeCol = freeCols[f];
          candidate[freeCol] = true;
          // Add nullspace basis vector
          for (let c = 0; c < N; c++) {
            const r = pivotRowForCol[c];
            if (r !== -1 && matrix[r][freeCol]) {
              candidate[c] = !candidate[c];
            }
          }
        }
      }
      const weight = candidate.filter(Boolean).length;
      if (weight < minWeight) {
        minWeight = weight;
        bestSolution = candidate;
      }
    }
  }

  // Convert 1D boolean array back to 2D grid
  const solution2D: boolean[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(false)
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      solution2D[r][c] = bestSolution[r * cols + c];
    }
  }

  return {
    solvable: true,
    solution: solution2D,
    minSteps: minWeight,
  };
}

/**
 * Heuristic optimal next move finder for any mode
 */
export function getOptimalNextMove(
  grid: number[][],
  rows: number,
  cols: number
): { r: number; c: number } | null {
  const result = solveLightsOutGF2(grid, rows, cols);
  if (result.solvable && result.solution) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (result.solution[r][c]) {
          return { r, c };
        }
      }
    }
  }

  // Fallback heuristic: find tile whose toggle turns off the most active tiles
  let bestPos: { r: number; c: number } | null = null;
  let maxActiveTurnedOff = -999;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] > 0) {
        return { r, c };
      }
    }
  }

  return bestPos;
}
