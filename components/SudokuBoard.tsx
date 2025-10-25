import React from 'react';
import Cell from './Cell';

type Grid = (number | null)[][];
type SelectedCell = { row: number; col: number } | null;

interface SudokuBoardProps {
  grid: Grid;
  initialGrid: Grid | null;
  onCellClick: (row: number, col: number) => void;
  selectedCell: SelectedCell;
  incorrectCells: boolean[][];
}

const SudokuBoard: React.FC<SudokuBoardProps> = ({ grid, initialGrid, onCellClick, selectedCell, incorrectCells }) => {
  return (
    <div className="bg-slate-800 p-2 sm:p-4 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md">
      <div className="grid grid-cols-9 grid-rows-9 gap-px bg-slate-600 w-full aspect-square">
        {grid.map((row, rowIndex) =>
          row.map((value, colIndex) => {
            const isFixed = initialGrid?.[rowIndex]?.[colIndex] !== null;
            const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            const isIncorrect = incorrectCells[rowIndex][colIndex];
            
            // Add thicker borders for 3x3 subgrids
            const borderClasses = [];
            if ((rowIndex + 1) % 3 === 0 && rowIndex !== 8) borderClasses.push('border-b-2 border-b-sky-400');
            if (rowIndex % 3 === 0 && rowIndex !== 0) borderClasses.push('border-t-2 border-t-sky-400');
            if ((colIndex + 1) % 3 === 0 && colIndex !== 8) borderClasses.push('border-r-2 border-r-sky-400');
            if (colIndex % 3 === 0 && colIndex !== 0) borderClasses.push('border-l-2 border-l-sky-400');

            return (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                value={value}
                isFixed={isFixed}
                isSelected={isSelected}
                isIncorrect={isIncorrect}
                onClick={() => onCellClick(rowIndex, colIndex)}
                className={borderClasses.join(' ')}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default SudokuBoard;