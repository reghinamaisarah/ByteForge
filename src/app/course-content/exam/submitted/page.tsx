'use client';

import React, { useRef, useState, useEffect, Suspense } from 'react';
import Navbar from '@/components/navbar/Navbar';
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';

function ExamResultContent() {
  const navRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [examResult, setExamResult] = useState({
    passed: false,
    score: 0, // Only score will be stored and displayed
    title: "Loading result...",
    courseId: null as string | null,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedResult = sessionStorage.getItem('examResult');
    if (storedResult) {
      try {
        const resultData = JSON.parse(storedResult);
        
        // <<< MODIFICATION START >>>
        // Validate that necessary data exists from sessionStorage
        if (typeof resultData.isPassed === 'boolean' &&
            typeof resultData.score === 'number' && // Check for score
            typeof resultData.examTitle === 'string') { // Check for examTitle
          
          setExamResult({
            passed: resultData.isPassed,
            score: resultData.score, // Use score directly
            title: resultData.examTitle,
            courseId: resultData.courseId || null,
          });
        } else {
          console.warn("Essential data (isPassed, score, examTitle) for exam result is missing or malformed in sessionStorage.");
          setError("Failed to load exam results. Data is incomplete.");
          setExamResult(prev => ({ ...prev, title: "Error loading results" }));
        }
        // <<< MODIFICATION END >>>

      } catch (e) {
        console.error("Failed to parse exam result from sessionStorage:", e);
        setError("Failed to load exam results. Data is corrupted.");
        setExamResult(prev => ({ ...prev, title: "Error loading results" }));
      } finally {
        setIsLoading(false);
      }
    } else {
      console.warn("No exam result found in sessionStorage.");
      setError("No exam results found. Please complete an exam to see your results.");
      setExamResult(prev => ({ ...prev, title: "No results available" }));
      setIsLoading(false); 
    }
  }, []); 

  const handleViewCertificate = () => {
    if (examResult.courseId) {
      console.log('Navigating to certificate page for course ID:', examResult.courseId);
      router.push(`/certificate/${examResult.courseId}`)
    } else {
      console.warn('Cannot navigate to certificate: Course ID is missing.');
      alert('Cannot view certificate: Course ID is missing.');
    }
  };

  const handleBackToCourse = () => {
    if (examResult.courseId) {
      console.log('Navigating back to course ID:', examResult.courseId);
      router.push(`/course-details/${examResult.courseId}`)
    } else {
      console.warn('Cannot navigate back to course: Course ID is missing. Navigating to a general courses page.');
      alert('Placeholder: Would navigate to /my-courses (Course ID missing)');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar navRef={navRef} /> 
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-700"></div>
          <p className="ml-4 text-gray-600 text-xl">{examResult.title}</p>
        </div>
      </div>
    );
  }
  
  if (error) {
     return (
      <div className="min-h-screen flex flex-col">
        <Navbar navRef={navRef} />
        <div className="flex-grow flex flex-col items-center justify-center text-center px-4">
           <XCircle className="w-16 h-16 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Problem Loading Results</h1>
          <p className="text-gray-600 mb-6">{error}</p>
           <button
                onClick={handleBackToCourse}
                className={`
                  px-6 py-3 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700
                  transition-all duration-300 transform hover:scale-105
                `}
              >
                Return to Courses
            </button>
        </div>
      </div>
    );
  }

  // STYLES BELOW ARE IDENTICAL TO YOUR ORIGINAL UPLOAD
  return (
    <div className="min-h-screen bg-gray-50"> 
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10"> 
        <div className="absolute -top-4 -right-4 w-72 h-72 bg-teal-100 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-8 -left-8 w-96 h-96 bg-teal-50 rounded-full opacity-30 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-teal-200 rounded-full opacity-10 blur-2xl"></div>
      </div>

      <Navbar navRef={navRef} />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
        <div className="flex justify-center items-center min-h-[calc(100vh-200px)]"> 
          <div className="w-full max-w-2xl">
            <div className={`
              rounded-3xl p-8 sm:p-10 text-center shadow-2xl backdrop-blur-md border-2 
              transition-all duration-500 ease-in-out transform hover:scale-[1.02]
              ${examResult.passed
                ? 'bg-gradient-to-br from-teal-50/90 via-white to-teal-100/90 border-teal-300 shadow-teal-500/20'
                : 'bg-gradient-to-br from-red-50/90 via-white to-red-100/90 border-red-300 shadow-red-500/20'
              }
            `}>
              <div className="relative mb-6">
                <div className={`
                  inline-flex rounded-full p-5 sm:p-6 transition-all duration-500 ease-in-out relative shadow-xl
                  ${examResult.passed
                    ? 'bg-gradient-to-br from-teal-500 to-teal-700 shadow-teal-400/60'
                    : 'bg-gradient-to-br from-red-500 to-red-700 shadow-red-400/60'
                  }
                `}>
                  {examResult.passed ? (
                    <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  ) : (
                    <XCircle className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  )}
                </div>
              </div>

              <div className={`
                inline-block px-5 py-2 sm:px-6 rounded-full text-xs sm:text-sm font-semibold mb-4 transition-all duration-300 shadow-md
                ${examResult.passed
                  ? 'bg-teal-600 text-white'
                  : 'bg-red-600 text-white'
                }
              `}>
                {examResult.passed ? 'EXAM PASSED! 🎉' : 'EXAM FAILED 😞'}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1 leading-tight">
                Your exam "{examResult.title}"
              </h1>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8">
                submitted successfully!
              </h2>

              {/* <<< MODIFICATION START >>> */}
              <div className="mb-6 sm:mb-8 space-y-3 sm:space-y-4">
                <div className="relative">
                  <div className={`
                    text-5xl sm:text-6xl font-black mb-2 sm:mb-4 transition-all duration-500 flex items-baseline justify-center
                    ${examResult.passed
                      ? 'text-transparent bg-gradient-to-r from-teal-600 to-teal-800 bg-clip-text'
                      : 'text-transparent bg-gradient-to-r from-red-600 to-red-800 bg-clip-text'
                    }
                  `}>
                    <span>{examResult.score}</span>
                    <span className="text-2xl sm:text-3xl ml-1">/100</span>
                  </div>
                </div>
                {/* The paragraph displaying correctAnswers and totalQuestions has been removed */}
              </div>
              {/* <<< MODIFICATION END >>> */}

              <div className={`
                p-5 sm:p-6 rounded-2xl mb-6 sm:mb-8 border-l-4 transition-all duration-300
                ${examResult.passed
                  ? 'bg-teal-50/80 border-teal-500 text-teal-800'
                  : 'bg-red-50/80 border-red-500 text-red-800'
                }
              `}>
                <p className="text-sm sm:text-base leading-relaxed font-medium">
                  {examResult.passed
                    ? `🎊 Congratulations! You've successfully passed the "${examResult.title}" exam! Your certificate is now available. Keep learning and achieving even greater heights!`
                    : `💪 Don't worry, this is just a stepping stone for the "${examResult.title}" exam! Review the course materials, practice more, and come back stronger. You've got this!`
                  }
                </p>
              </div>

              <button
                onClick={examResult.passed ? handleViewCertificate : handleBackToCourse}
                className={`
                  w-full px-6 py-4 sm:px-8 sm:py-5 rounded-2xl font-bold text-base sm:text-lg text-white 
                  transition-all duration-300 transform hover:scale-105 hover:shadow-xl active:scale-95 
                  relative overflow-hidden group
                  ${examResult.passed
                    ? 'bg-gradient-to-r from-teal-500 to-teal-700 hover:from-teal-600 hover:to-teal-800 shadow-lg shadow-teal-400/50'
                    : 'bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 shadow-lg shadow-red-400/50'
                  }
                `}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {examResult.passed ? (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      View Certificate
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-5 h-5" />
                      Back to Course
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExamResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-600"></div>
        <p className="mt-4 text-gray-700 text-xl font-medium">Loading Exam Results...</p>
      </div>
    }>
      <ExamResultContent />
    </Suspense>
  );
}