import React from 'react';

interface StackProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'row' | 'column';
  spacing?: 'sm' | 'md' | 'lg';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
}

export const Stack: React.FC<StackProps> = ({ 
  children, 
  className = '', 
  direction = 'column',
  spacing = 'md',
  align = 'stretch',
  justify = 'start'
}) => {
  const directionClasses = {
    row: 'flex-row',
    column: 'flex-col'
  };

  const spacingClasses = {
    sm: direction === 'row' ? 'gap-2' : 'gap-2',
    md: direction === 'row' ? 'gap-4' : 'gap-4',
    lg: direction === 'row' ? 'gap-6' : 'gap-6'
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch'
  };

  const justifyClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around'
  };

  return (
    <div 
      className={`flex ${directionClasses[direction]} ${spacingClasses[spacing]} ${alignClasses[align]} ${justifyClasses[justify]} ${className}`}
    >
      {children}
    </div>
  );
};