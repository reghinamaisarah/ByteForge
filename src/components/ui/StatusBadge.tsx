'use client';

interface StatusBadgeProps {
    status?: 'in-progress' | 'completed'; // undefined = not enrolled
  }
  
  const statusMap = {
    'in-progress': {
      label: 'In Progress',
      style: 'text-yellow-800 bg-yellow-100 border-yellow-300',
    },
    completed: {
      label: 'Completed',
      style: 'text-green-800 bg-green-100 border-green-300',
    },
  };
  
  export default function StatusBadge({ status }: StatusBadgeProps) {
    if (!status) return null; // not enrolled → don't show anything
  
    const { label, style } = statusMap[status];
  
    return (
      <span
        className={`inline-block px-6 py-2 text-base rounded-full font-semibold border shadow-sm ${style}`}
      >
        ● {label}
      </span>
    );
  }
  