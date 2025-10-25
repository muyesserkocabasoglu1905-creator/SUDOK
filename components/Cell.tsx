import React from 'react';

interface CellProps {
  value: number | null;
  isFixed: boolean;
  isSelected: boolean;
  isIncorrect: boolean;
  onClick: () => void;
  className?: string;
}

const Cell: React.FC<CellProps> = ({ value, isFixed, isSelected, isIncorrect, onClick, className }) => {
  const cellClasses = [
    'flex items-center justify-center text-3xl sm:text-5xl font-bold aspect-square w-full h-full cursor-pointer transition-colors duration-150',
    'bg-slate-800',
    isFixed ? 'text-slate-300 cursor-default' : 'text-sky-400',
    isSelected ? 'bg-slate-700' : 'hover:bg-slate-700/50',
    isIncorrect ? 'text-red-500' : '',
    className || ''
  ].join(' ');

  return (
    <div className={cellClasses} onClick={onClick}>
      {value || ''}
    </div>
  );
};

export default Cell;