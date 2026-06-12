import React from 'react';

interface AnswerOptionProps {
  label: string;
  content: string;
  isSelected: boolean;
  onSelect: () => void;
}

const AnswerOption: React.FC<AnswerOptionProps> = ({
  label,
  content,
  isSelected,
  onSelect
}) => {
  return (
    <div 
      className={`p-5 border rounded-xl cursor-pointer transition-all ${
        isSelected 
          ? 'border-white bg-teal-50 shadow-md' 
          : 'border-gray-200 hover:bg-gray-50 hover:border-teal-700'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center">
        <div className={`h-8 w-8 rounded-lg mr-4 flex items-center justify-center transition-colors ${
          isSelected 
            ? 'bg-gradient-to-r from-teal-700 to-teal-900 text-white shadow-sm' 
            : 'border-2 border-gray-300'
        }`}>
          {isSelected ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          ) : (
            <span className="text-gray-800 font-medium">{label}</span>
          )}
        </div>
        <div className="font-medium text-gray-800">{content}</div>
      </div>
    </div>
  );
};

export default AnswerOption;