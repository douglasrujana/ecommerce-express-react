import React from 'react';

interface DividerProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

export const Divider: React.FC<DividerProps> = ({ 
  className = '', 
  orientation = 'horizontal' 
}) => {
  const orientationClasses = {
    horizontal: 'w-full h-px',
    vertical: 'h-full w-px'
  };

  return (
    <div 
      className={`bg-gray-200 ${orientationClasses[orientation]} ${className}`}
    />
  );
};