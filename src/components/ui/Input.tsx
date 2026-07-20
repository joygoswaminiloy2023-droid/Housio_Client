/* =========================================
   LUXE AI REAL ESTATE - INPUT COMPONENT
   Polished to match the modernized properties
   page: refined focus states, label responds to
   focus, consistent Inter typography, smoother
   error/helper transitions.
   ========================================= */

import React, { useId, useState } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, icon, id, onFocus, onBlur, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [isFocused, setIsFocused] = useState(false);

    return (
      <div className="space-y-1.5 w-full" style={{ fontFamily: "'Inter', sans-serif" }}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'block text-xs font-semibold uppercase tracking-wider transition-colors duration-200',
              error
                ? 'text-red-500'
                : isFocused
                  ? 'text-[#FF5E14]'
                  : 'text-[#1A1A1A]'
            )}
          >
            {label}
            {props.required && <span className="text-[#FF5E14] ml-0.5">*</span>}
          </label>
        )}

        <div className="relative group w-full">
          {icon && (
            <div
              className={cn(
                'absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none transition-colors duration-200',
                error ? 'text-red-400' : isFocused ? 'text-[#FF5E14]' : 'text-[#B8A9A3]'
              )}
            >
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            className={cn(
              'w-full bg-[#F8F6F5] border border-transparent rounded-2xl px-4 py-3.5',
              'text-[#1A1A1A] font-medium text-[15px] leading-none',
              'placeholder:text-[#B8A9A3] placeholder:font-normal',
              'outline-none transition-all duration-200 ease-out',
              'hover:bg-white hover:shadow-[0_1px_2px_rgba(26,26,26,0.04)]',
              'focus:bg-white focus:border-[#FF5E14]/40 focus:shadow-[0_0_0_4px_rgba(255,94,20,0.1)]',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#F8F6F5] disabled:hover:shadow-none',
              error &&
              'border-red-300 bg-white focus:border-red-400 focus:shadow-[0_0_0_4px_rgba(248,113,113,0.12)]',
              icon && 'pl-10',
              error && 'pr-10',
              className
            )}
            {...props}
          />

          {error && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3.5">
              <svg className="w-[18px] h-[18px] text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}
        </div>

        {error && (
          <p className="text-xs text-red-500 font-medium flex items-center gap-1 animate-in fade-in slide-in-from-top-1 duration-150">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-xs text-[#B8A9A3] font-normal">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;