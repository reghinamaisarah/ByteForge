import React from 'react';
import AnswerOption from '@/components/exam/AnswerOption';

interface QuestionBoxProps {
  questionNumber: number;
  totalQuestions: number;
  questionText: string;
  options: {
    label: string;
    content: string;
  }[];
  selectedOption: string | null;
  onOptionSelect: (label: string) => void;
  isMarked: boolean;
  onToggleMark: () => void;
  onNavigatePrevious: () => void;
  onNavigateNext: () => void;
}

const QuestionBox: React.FC<QuestionBoxProps> = ({
  questionNumber,
  totalQuestions,
  questionText,
  options,
  selectedOption,
  onOptionSelect,
  isMarked,
  onToggleMark,
  onNavigatePrevious,
  onNavigateNext
}) => {
  const isFirstQuestion = questionNumber === 1;
  const isLastQuestion = questionNumber === totalQuestions;
  
  return (
    <div className="question-box">
      {/* Question header */}
      <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-500">
        <h2 className="text-xl font-semibold text-gray-800">
          {questionNumber}. {questionText}
        </h2>
        <button 
          onClick={onToggleMark}
          className={`ml-4 flex items-center px-3 py-1.5 rounded-lg transition-all ${isMarked 
            ? 'bg-yellow-100 text-yellow-500 border border-yellow-200' 
            : 'bg-gray-300 text-gray-800 border border-gray-500 hover:bg-yellow-50 hover:text-yellow-500 hover:border-yellow-200'}`}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5 mr-1" 
            fill={isMarked ? "currentColor" : "none"} 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" 
            />
          </svg>
          <span className="text-sm font-medium hidden md:inline">
            {isMarked ? 'Marked' : 'Mark this question'}
          </span>
        </button>
      </div>
      
      {/* Question Status */}
      <div className="mb-6">
        <span className={`inline-block px-4 py-1.5 rounded-lg text-sm font-medium ${
          selectedOption ? 'bg-green-100 text-teal-900 border border-white' : 'bg-gray-200 text-gray-900 border border-white'
        }`}>
          {selectedOption ? 'Answered' : 'Not answered yet'}
        </span>
      </div>
      
      {/* Options */}
      <div className="space-y-4 mt-6">
        {options.map((option) => (
          <AnswerOption
            key={option.label}
            label={option.label}
            content={option.content}
            isSelected={selectedOption === option.label}
            onSelect={() => onOptionSelect(option.label)}
          />
        ))}
      </div>
      
      {/* Navigation buttons */}
      <div className="mt-10 flex justify-between">
        {!isFirstQuestion ? (
          <button 
            onClick={onNavigatePrevious}
            className="flex items-center px-6 py-2.5 bg-gray-200 hover:bg-gray-400 text-gray-800 rounded-lg transition-colors shadow-sm font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>
        ) : (
          <div></div> // Empty div to maintain flex spacing when there's no Previous button
        )}
        
        {isLastQuestion ? (
          <button 
            className="flex items-center px-6 py-2.5 bg-teal-700 hover:bg-teal-900 text-white rounded-lg transition-colors shadow-sm font-medium"
          >
            Finish
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </button>
        ) : (
          <button 
            onClick={onNavigateNext}
            className="flex items-center px-6 py-2.5 bg-teal-700 hover:bg-teal-900 text-white rounded-lg transition-colors shadow-sm font-medium"
          >
            Next
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default QuestionBox;