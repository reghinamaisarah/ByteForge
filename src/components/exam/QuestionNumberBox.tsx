import React from 'react';

interface QuestionNumberBoxProps {
  number: number;
  isActive: boolean;
  isAnswered: boolean;
  isMarked: boolean;
  onClick: () => void;
}

const QuestionNumberBox: React.FC<QuestionNumberBoxProps> = ({
  number,
  isActive,
  isAnswered,
  isMarked,
  onClick
}) => {
  // Calculate the appropriate styling based on the question state
  let bgColor = 'bg-gray-300';
  let textColor = 'text-gray-900';
  let borderStyle = '';
  
  if (isActive) {
    bgColor = 'bg-gray-600';
    textColor = 'text-white';
    borderStyle = 'ring-2 ring-white';
  } else if (isMarked && isAnswered) {
    bgColor = 'bg-yellow-500';
    textColor = 'text-white';
  } else if (isMarked) {
    bgColor = 'bg-yellow-500';
    textColor = 'text-white';
  } else if (isAnswered) {
    bgColor = 'bg-teal-800';
    textColor = 'text-white';
    borderStyle = '';
  }
  
  return (
    <button
      onClick={onClick}
      className={`${bgColor} ${textColor} ${borderStyle} w-12 h-12 rounded-lg flex items-center justify-center font-medium text-lg shadow-sm hover:shadow-md transition-all`}
    >
      {number}
    </button>
  );
};

export default QuestionNumberBox;