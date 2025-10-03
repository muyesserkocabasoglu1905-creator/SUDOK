
type Grid = (number | null)[][];

const SIZE = 9;
const BOX_SIZE = 3;

// Shuffles an array in place
const shuffle = (array: any[]) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

// Checks if a number can be placed in a given cell
const isSafe = (grid: Grid, row: number, col: number, num: number): boolean => {
  for (let x = 0; x < SIZE; x++) {
    if (grid[row][x] === num || grid[x][col] === num) {
      return false;
    }
  }

  const startRow = row - (row % BOX_SIZE);
  const startCol = col - (col % BOX_SIZE);
  for (let i = 0; i < BOX_SIZE; i++) {
    for (let j = 0; j < BOX_SIZE; j++) {
      if (grid[i + startRow][j + startCol] === num) {
        return false;
      }
    }
  }

  return true;
};

// Fills the grid using a backtracking algorithm
const fillGrid = (grid: Grid): boolean => {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (grid[row][col] === null) {
        const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of numbers) {
          if (isSafe(grid, row, col, num)) {
            grid[row][col] = num;
            if (fillGrid(grid)) {
              return true;
            }
            grid[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
};

// Removes numbers from a full grid to create a puzzle
const pokeHoles = (grid: Grid, holes: number): Grid => {
    const newGrid = grid.map(row => [...row]);
    let removed = 0;
    const cells = shuffle(Array.from({ length: 81 }, (_, i) => ({
        row: Math.floor(i / 9),
        col: i % 9
    })));

    for (const cell of cells) {
        if(removed >= holes) break;
        newGrid[cell.row][cell.col] = null;
        removed++;
    }

    return newGrid;
};

// Solves a Sudoku puzzle
export const solveSudoku = (grid: Grid): Grid | null => {
    const solvedGrid = grid.map(row => [...row]);
    
    const solve = (): boolean => {
        for (let row = 0; row < SIZE; row++) {
            for (let col = 0; col < SIZE; col++) {
                if (solvedGrid[row][col] === null) {
                    for (let num = 1; num <= 9; num++) {
                        if (isSafe(solvedGrid, row, col, num)) {
                            solvedGrid[row][col] = num;
                            if (solve()) {
                                return true;
                            }
                            solvedGrid[row][col] = null;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }
    
    if (solve()) {
        return solvedGrid;
    }
    return null;
};

// Generates a new Sudoku puzzle and its solution
export const generateSudoku = (difficulty: number) => {
  const solution: Grid = Array(SIZE).fill(null).map(() => Array(SIZE).fill(null));
  fillGrid(solution);

  const puzzle = pokeHoles(solution, difficulty);
  
  return { puzzle, solution };
};
