import React from 'react';
import { PuzzleIcon } from './icons/PuzzleIcon';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-700/50 bg-slate-900/70 backdrop-blur-sm sticky top-0 z-10 w-full max-w-3xl mx-auto rounded-lg">
      <div className="container mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-center space-x-4">
          <PuzzleIcon className="h-9 w-9 text-sky-400" />
          <h1 className="text-4xl font-bold tracking-tight text-slate-100">
            Sudoku
          </h1>
        </div>
      </div>
    </header>
  );
};