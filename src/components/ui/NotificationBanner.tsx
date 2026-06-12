'use client';

import { X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface NotificationBannerProps {
  title: string;
  message: string;
  variant?: 'success' | 'error' | 'info' | 'warning';
  autoClose?: boolean;
  duration?: number;
}

const variantStyles = {
  success: {
    bg: 'bg-emerald-100',
    border: 'border-emerald-300',
    text: 'text-emerald-900',
    title: 'text-emerald-800',
    close: 'text-emerald-600 hover:text-emerald-800',
  },
  error: {
    bg: 'bg-red-100',
    border: 'border-red-300',
    text: 'text-red-900',
    title: 'text-red-800',
    close: 'text-red-600 hover:text-red-800',
  },
  info: {
    bg: 'bg-blue-100',
    border: 'border-blue-300',
    text: 'text-blue-900',
    title: 'text-blue-800',
    close: 'text-blue-600 hover:text-blue-800',
  },
  warning: {
    bg: 'bg-yellow-100',
    border: 'border-yellow-300',
    text: 'text-yellow-900',
    title: 'text-yellow-800',
    close: 'text-yellow-600 hover:text-yellow-800',
  },
};

const NotificationBanner = ({
  title,
  message,
  variant = 'success',
  autoClose = true,
  duration = 8000,
}: NotificationBannerProps) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => setVisible(false), duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, duration]);

  if (!visible) return null;

  const style = variantStyles[variant];

  return (
    <div className={`fixed top-6 left-1/2 transform -translate-x-1/2 ${style.bg} ${style.border} ${style.text} px-6 py-4 rounded-xl shadow-lg max-w-sm w-full z-50`}>
      <div className="flex justify-between items-start gap-4">
        <div>
          <h4 className={`font-semibold mb-1 ${style.title}`}>{title}</h4>
          <p className="text-sm">{message}</p>
        </div>
        <button onClick={() => setVisible(false)} className={style.close}>
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default NotificationBanner;
