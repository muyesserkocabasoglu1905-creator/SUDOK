import React from 'react';
import Button from './Button';
import { BackspaceIcon } from './icons/BackspaceIcon';

interface NumberPadProps {
  onNumberClick: (num: number | null) => void;
}

const NumberPad: React.FC<NumberPadProps> = ({ onNumberClick }) => {
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <div className="grid grid-cols-5 gap-2 mt-6 w-full max-w-sm sm:max-w-md">
      {numbers.map(num => (
        <Button
          key={num}
          onClick={() => onNumberClick(num)}
          variant="secondary"
          className="text-2xl aspect-square !p-0"
        >
          {num}
        </Button>
      ))}
      <Button
        onClick={() => onNumberClick(null)}
        variant="danger"
        className="text-2xl aspect-square !p-0 flex items-center justify-center"
        aria-label="Erase number"
      >
        <BackspaceIcon className="h-7 w-7 sm:h-8 sm:w-8" />
      </Button>
    </div>
  );
};

export default NumberPad;
