import React from 'react';
import { motion } from 'motion/react';
import { Check, ChevronRight } from 'lucide-react';

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export function OptionCard({ selected, onClick, title, description, icon }: OptionCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        cursor-pointer rounded-xl border-2 p-6 transition-all duration-200
        ${selected 
          ? 'border-indigo-600 bg-indigo-50/50 shadow-md' 
          : 'border-gray-200 bg-white hover:border-indigo-200 hover:bg-gray-50'
        }
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {icon && <div className="text-indigo-600">{icon}</div>}
          <div>
            <h3 className={`font-semibold ${selected ? 'text-indigo-900' : 'text-gray-900'}`}>
              {title}
            </h3>
            {description && (
              <p className={`mt-1 text-sm ${selected ? 'text-indigo-700' : 'text-gray-500'}`}>
                {description}
              </p>
            )}
          </div>
        </div>
        <div className={`
          flex h-6 w-6 items-center justify-center rounded-full border
          ${selected ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 bg-transparent'}
        `}>
          {selected && <Check className="h-4 w-4 text-white" />}
        </div>
      </div>
    </motion.div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm',
    outline: 'border-2 border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
  };

  return (
    <button 
      className={`
        inline-flex items-center justify-center rounded-xl px-6 py-3 font-medium transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
