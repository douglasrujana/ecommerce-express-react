import React from 'react';

interface FormFieldProps {
  children: React.ReactNode;
  className?: string;
  error?: string;
}

export const FormField: React.FC<FormFieldProps> = ({ 
  children, 
  className = '',
  error 
}) => {
  return (
    <div className={`space-y-1 ${className}`}>
      {children}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};