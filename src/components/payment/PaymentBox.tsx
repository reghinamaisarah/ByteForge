import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface PaymentBoxProps {
  title: ReactNode;
  icon?: LucideIcon;
  children: React.ReactNode;
  gradient?: boolean;
  className?: string;
}

const PaymentBox: React.FC<PaymentBoxProps> = ({
  title,
  icon: Icon,
  children,
  gradient = false,
  className = ''
}) => {
  return (
    <section
      className={`rounded-2xl border border-teal-800 ${
        gradient ? 'bg-gradient-to-r from-white via-gray-100 to-gray-300' : 'bg-white'
      } p-5 shadow-md ${className}`}
    >
      <h2 className="text-2xl font-semibold text-center text-gray-700 mb-6 flex items-center gap-2 justify-center">
        {Icon && <Icon className="w-6 h-6" />}
        {title}
      </h2>
      {children}
    </section>
  );
};

export default PaymentBox;
