'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Navbar from '@/components/navbar/Navbar';
import QuestionNumberBox from '@/components/exam/QuestionNumberBox';
import QuestionBox from '@/components/exam/QuestionBox';
import { useRouter, useSearchParams } from 'next/navigation';
import TimeTracker from '@/components/TimeTracker';

const EXAM_DURATION_MINUTES = 20;

const ExamPage = () => {
  const navRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const [quiz, setQuiz] = useState<any[]>([]);
  const router = useRouter();
  const courseId = searchParams.get('id');

  const [answers, setAnswers] = useState<{ [key: string]: string | null }>({});
  const [markedQuestions, setMarkedQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  const [remainingTime, setRemainingTime] = useState(EXAM_DURATION_MINUTES * 60);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [submissionInProgress, setSubmissionInProgress] = useState(false);
  const [timerHasStartedOnce, setTimerHasStartedOnce] = useState(false); // Prevents timer reset on answer selection

  const timerIdRef = useRef<NodeJS.Timeout | null>(null);
  const allQuestions = quiz;

  useEffect(() => {
    if (!courseId) return;
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}/quiz`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to fetch course details');
        const mappedQuiz = data.data.quiz.map((item: any, index: number) => ({
          id: item.id.toString(),
          no: index + 1,
          text: item.question,
          options: item.options.map((opt: string, idx: number) => ({
            label: String.fromCharCode(65 + idx), 
            content: opt,
          })),
        }));
        setQuiz(mappedQuiz);
        if (mappedQuiz.length > 0) {
            setIsQuizActive(true); 
        }
      } catch (err: any) {
        console.error("Failed to fetch quiz:", err.message);
      }
    };
    fetchCourse();
  }, [courseId]);

  const handleSubmit = useCallback(async (isAutoSubmit: boolean = false) => {
    if (!courseId || allQuestions.length === 0 || submissionInProgress) {
      if (submissionInProgress) console.log("Submission already in progress.");
      else console.error("Course ID or questions missing, or submission in progress.");
      return;
    }
    
    setSubmissionInProgress(true);
    setIsQuizActive(false); 

    if (isAutoSubmit && typeof window !== 'undefined') {
        alert("Time is up! Submitting your answers.");
    }

    if (timerIdRef.current) clearInterval(timerIdRef.current);

    try {
      const payload = {
        answers: allQuestions.map((q) => {
          const selectedOptionLabel = answers[q.id] || null;
          let answerContentArray: string[] = [];
          if (selectedOptionLabel) {
            const selectedOption = q.options.find((opt: any) => opt.label === selectedOptionLabel);
            if (selectedOption) {
              answerContentArray = [selectedOption.content];
            }
          }
          // MODIFICATION: Ensure array is not empty for the backend
          if (answerContentArray.length === 0) {
            answerContentArray = ["-"]; // Placeholder for unanswered or invalid answers
          }
          return { quizId: q.id, answer: answerContentArray };
        }),
      };
      
      const res = await fetch(`/api/user/courses/${courseId}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok) {
        // Throw the exact error message from backend if available
        const errorMsg = result.message || 'Failed to submit exam';
        console.error('Error submitting exam (from backend):', errorMsg);
        throw new Error(errorMsg);
      }


      const finalScore = result.data.score; 
      const isPassed = finalScore >= 70; 
      const currentExamTitle = "Final Exam"; 
      const examResultsForStorage = { isPassed, score: finalScore, examTitle: currentExamTitle, courseId };
      if (typeof window !== 'undefined') sessionStorage.setItem('examResult', JSON.stringify(examResultsForStorage));
      
      const scorePayloadForProgress = { quizScore: finalScore };
      await fetch(`/api/user/courses/${courseId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scorePayloadForProgress)
      });
      
      router.push(`/course-content/exam/submitted`);
    } catch (error: any) {
      // The console.error from the user log points here
      console.error('Error submitting exam:', error.message); // This will now show the backend message
      setSubmissionInProgress(false); 
      if (!isAutoSubmit) setIsQuizActive(true); 
    }
  }, [courseId, allQuestions, answers, router, submissionInProgress]);


  // Effect to start and manage the timer interval
  useEffect(() => {
    if (!isQuizActive || submissionInProgress) {
      if (timerIdRef.current) clearInterval(timerIdRef.current);
      return;
    }
    
    // MODIFICATION: Only set full time if timer hasn't started once for this active session
    if (!timerHasStartedOnce) {
      setRemainingTime(EXAM_DURATION_MINUTES * 60);
      setTimerHasStartedOnce(true);
    }

    timerIdRef.current = setInterval(() => {
      setRemainingTime(prevTime => prevTime - 1);
    }, 1000);

    return () => {
      if (timerIdRef.current) clearInterval(timerIdRef.current);
    };
  }, [isQuizActive, submissionInProgress, timerHasStartedOnce]); // Added timerHasStartedOnce dependency


  // Effect to handle auto-submission when remainingTime hits 0
  useEffect(() => {
    if (isQuizActive && remainingTime <= 0 && !submissionInProgress && timerHasStartedOnce) {
      // Ensure timer had actually started and ran down
      handleSubmit(true);
    }
  }, [remainingTime, isQuizActive, submissionInProgress, handleSubmit, timerHasStartedOnce]);


  // Page leave warning
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isQuizActive && !submissionInProgress) {
        event.preventDefault();
        event.returnValue = 'Are you sure you want to leave? Your exam progress will not be saved, and the timer will reset.';
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', handleBeforeUnload);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      }
    };
  }, [isQuizActive, submissionInProgress]);


  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (questionId: string, optionLabel: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionLabel }));
  };

  const handleToggleMark = (questionId: string) => {
    setMarkedQuestions((prev) => 
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleQuestionChange = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) setCurrentQuestionIndex(currentQuestionIndex - 1);
  };

  const handleNext = () => {
    if (allQuestions.length > 0 && currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };
  
  const currentQuestion = allQuestions.length > 0 ? allQuestions[currentQuestionIndex] : null;
  const progressPercentage = allQuestions.length > 0 ? (Object.keys(answers).length / allQuestions.length) * 100 : 0;

  if (quiz.length === 0 && courseId) {
    return <div className="min-h-screen flex items-center justify-center">Loading exam questions...</div>;
  }
  if (!courseId) {
    return <div className="min-h-screen flex items-center justify-center">Invalid exam link or course ID missing.</div>;
  }

  return (
    <div className="min-h-screen">
      <TimeTracker />
      <Navbar navRef={navRef} />
      <main className="max-w-7xl mx-auto px-4 pt-28 pb-16">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-teal-800">{"Final Exam"}</h1>
              <div className="mt-2 text-gray-600">Complete all questions to finish the exam</div>
            </div>
            <div className="mt-4 md:mt-0 px-5 py-3 bg-[#c9e4de] rounded-lg border border-white flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-teal-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-teal-900 font-medium">
                Time Remaining: {formatTime(remainingTime)}
              </span>
            </div>
          </div>
          <div className="mt-6 w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-teal-700 h-2.5 rounded-full" 
              style={{ width: `${progressPercentage || 0}%` }}
            ></div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-2/3">
            <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-r from-blue-100 to-teal-100 p-4 border-b border-white">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-2 rounded-lg mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-900" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-blue-900 font-medium">Read the question carefully and select the best answer</span>
                </div>
              </div>

              <div className="p-6">
                {currentQuestion ? (
                  <QuestionBox
                    questionNumber={currentQuestion.no}
                    totalQuestions={allQuestions.length} 
                    questionText={currentQuestion.text}
                    options={currentQuestion.options}
                    selectedOption={answers[currentQuestion.id] || null}
                    onOptionSelect={(label: string) => handleOptionSelect(currentQuestion.id, label)}
                    isMarked={markedQuestions.includes(currentQuestion.id)}
                    onToggleMark={() => handleToggleMark(currentQuestion.id)}
                    onNavigatePrevious={handlePrevious}
                    onNavigateNext={handleNext}
                  />
                ) : (
                  <div>Loading question...</div>
                )}
              </div>
            </div>
          </div>

          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200 sticky top-8">
              <div className="bg-gradient-to-r from-teal-500 to-teal-700 p-6 border-b">
                <div className="bg-white text-teal-900 py-3 px-4 rounded-lg text-center font-medium shadow-md">
                  Question {currentQuestionIndex + 1} of {allQuestions.length}
                </div>

                <div className="flex justify-between text-white mt-10 px-1 text-sm">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-gray-600 rounded-full mr-2"></div>
                    <span>Current</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-teal-800 rounded-full mr-2"></div>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                    <span>Marked</span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-4 gap-3">
                  {allQuestions.map((q, index) => (
                    <QuestionNumberBox
                      key={q.id}
                      number={q.no}
                      isActive={currentQuestionIndex === index}
                      isAnswered={!!answers[q.id]}
                      isMarked={markedQuestions.includes(q.id)}
                      onClick={() => handleQuestionChange(index)}
                    />
                  ))}
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <button 
                    onClick={() => handleSubmit(false)} 
                    disabled={allQuestions.length === 0 || submissionInProgress} 
                    className="w-full bg-gradient-to-r bg-teal-700 hover:bg-teal-900 text-white font-medium py-3 px-4 rounded-lg shadow-md flex items-center justify-center disabled:opacity-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {submissionInProgress ? "Submitting..." : "Submit Exam"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ExamPage;