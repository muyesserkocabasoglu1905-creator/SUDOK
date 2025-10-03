import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'special';
}

const Button: React.FC<ButtonProps> = ({ children, className, variant = 'primary', ...props }) => {
  const baseClasses =
    'relative px-6 py-3 font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-75 transition-all duration-150 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100';

  const variantClasses = {
    primary: 'bg-sky-600 text-white hover:bg-sky-700 focus:ring-sky-400 disabled:bg-sky-600',
    secondary: 'bg-slate-600 text-white hover:bg-slate-700 focus:ring-slate-400 disabled:bg-slate-600',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-400 disabled:bg-green-600',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-400 disabled:bg-red-600',
    special: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-400 disabled:bg-indigo-600',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className || ''}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;