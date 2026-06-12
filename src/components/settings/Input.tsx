'use client';

import React, { useState } from 'react';
import 'react-phone-number-input/style.css';

interface InputProps {
  id: string;
  label: string;
  value: string;
  type?: string;
  multiline?: boolean;
  placeholder?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  error?: string;
  readOnly?: boolean;
}

export const Input: React.FC<InputProps> = ({
  id,
  label,
  value,
  type = 'text',
  multiline = false,
  placeholder,
  onChange = () => {},
  disabled = false,
  error,
  readOnly,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const isActive = isFocused || value.length > 0;

  return (
    <div className="mb-6">
      <div className={`relative border rounded-lg overflow-hidden ${
        error ? 'border-red-500' : 'border-gray-300'
      }`}>
        {multiline ? (
          <textarea
            id={id}
            value={value}
            onFocus={handleFocus}
            onBlur={handleBlur}
            rows={4}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder={placeholder}
            readOnly={readOnly}
            className="w-full pt-8 pb-2 px-4 resize-y bg-transparent focus:outline-none focus:ring-2 focus:ring-emerald-800"
          />
        ) : (
          <input
            id={id}
            type={type}
            value={value}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            readOnly={readOnly}
            className="w-full pt-8 pb-2 px-4 bg-transparent focus:outline-none focus:ring-2 focus:ring-emerald-800"
          />
        )}

        <label
          htmlFor={id}
          className={`absolute left-4 transition-all duration-200 pointer-events-none ${
            isActive
              ? 'text-sm top-1.5 text-emerald-700'
              : 'text-base top-4 text-gray-400'
          }`}
        >
          {label}
        </label>
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-600 text-xs mt-1 ml-1">
          {error}
        </p>
      )}
    </div>
  );
};
