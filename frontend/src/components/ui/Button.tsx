import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  fullWidth?: boolean;
}

export function Button({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}: ButtonProps) {
  const baseStyle = "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2";
  const widthStyle = fullWidth ? "w-full" : "";
  
  const variants = {
    primary: "bg-[#0066FF] hover:bg-[#0052cc] text-white shadow-lg shadow-blue-500/30",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-800",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30",
    outline: "border-2 border-gray-200 hover:border-gray-300 text-gray-700 bg-transparent"
  };

  return (
    <button 
      className={`${baseStyle} ${widthStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
