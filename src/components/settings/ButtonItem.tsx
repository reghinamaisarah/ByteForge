'use client';

import React from 'react';

interface ButtonItemProps {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  color?: 'default' | 'danger' | 'success';
  active?: boolean;
  type?: 'button' | 'submit' | 'reset'; // ✅ ditambahkan
}

export const ButtonItem = ({
  label,
  icon,
  onClick,
  color = 'default',
  active = false,
  type = 'button', // ✅ default type
}: ButtonItemProps) => {
  const baseClass =
    'flex items-center gap-3 px-5 py-3 rounded-lg cursor-pointer select-none transition-all duration-200 font-medium transform';

  let colorClass = '';
  if (color === 'default') {
    colorClass = active
      ? 'bg-emerald-500 text-white shadow-md'
      : 'bg-emerald-800 text-white hover:bg-emerald-700 hover:shadow-md hover:scale-[1.02]';
  } else if (color === 'danger') {
    colorClass = 'bg-red-500 text-white hover:bg-red-800 hover:shadow-md hover:scale-[1.02]';
  } else if (color === 'success') {
    colorClass = 'bg-emerald-500 text-white hover:bg-emerald-800 hover:shadow-md hover:scale-[1.02]';
  }

  return (
    <button
      onClick={onClick}
      type={type} // ✅ ini penting agar bisa "submit"
      className={`${baseClass} ${colorClass}`}
    >
      {icon && <div className="flex-shrink-0">{icon}</div>}
      <span className="truncate text-[15px]">{label}</span>
    </button>
  );
};
