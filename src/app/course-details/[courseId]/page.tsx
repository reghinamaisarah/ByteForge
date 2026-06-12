'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, use } from 'react';
import gsap from 'gsap';
import Navbar from '@/components/navbar/Navbar';
import StatusBadge from '@/components/ui/StatusBadge';
import { SearchParams } from 'next/dist/server/request/search-params';
import { useRouter } from 'next/navigation';

// Custom Alert Modal Component
interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

const AlertModal = ({ isOpen, onClose, title, message, type }: AlertModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (isOpen && modalRef.current) {
      gsap.fromTo(modalRef.current, 
        { opacity: 0, scale: 0.8, y: -50 }, 
        { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'back.out(1.2)' }
      );
    }
  }, [isOpen]);

  const handleClose = () => {
    if (modalRef.current) {
      gsap.to(modalRef.current, {
        opacity: 0,
        scale: 0.8,
        y: -50,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: onClose
      });
    }
  };

  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          iconColor: 'text-green-600',
          buttonColor: 'bg-green-600 hover:bg-green-700',
          icon: '✓'
        };
      case 'error':
        return {
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          iconColor: 'text-red-600',
          buttonColor: 'bg-red-600 hover:bg-red-700',
          icon: '✕'
        };
      case 'warning':
        return {
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          iconColor: 'text-teal-600',
          buttonColor: 'bg-teal-600 hover:bg-teal-700',
          icon: '⚠'
        };
      case 'info':
        return {
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          iconColor: 'text-blue-600',
          buttonColor: 'bg-blue-600 hover:bg-blue-700',
          icon: 'i'
        };
      default:
        return {
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          iconColor: 'text-gray-600',
          buttonColor: 'bg-gray-600 hover:bg-gray-700',
          icon: 'i'
        };
    }
  };

  const typeStyles = getTypeStyles();

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{backdropFilter: 'blur(2px)'}}>
      <div 
        ref={modalRef}
        className="bg-white bg-opacity-100 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full mx-4 border border-white border-opacity-20"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white border-opacity-20">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full ${typeStyles.iconColor} bg-white bg-opacity-80 flex items-center justify-center text-xl font-bold shadow-sm border border-white border-opacity-30`}>
              {typeStyles.icon}
            </div>
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-gray-800 leading-relaxed">{message}</p>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex justify-end">
          <button
            onClick={handleClose}
            className={`px-6 py-2.5 rounded-lg text-white font-semibold transition-all transform hover:scale-105 active:scale-95 shadow-lg ${typeStyles.buttonColor}`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default function CourseDetailsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const courseRef = useRef(null);
  const navRef = useRef(null);
  const router = useRouter();

  const [course, setCourse] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Alert Modal State
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info' as 'success' | 'error' | 'warning' | 'info'
  });

  const showAlert = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    setAlertModal({
      isOpen: true,
      title,
      message,
      type
    });
  };

  const closeAlert = () => {
    setAlertModal(prev => ({ ...prev, isOpen: false }));
  };

  useEffect(() => {
    if (!courseId) return;

    const fetchCourse = async () => {
      try {
        const lastCallStr = localStorage.getItem('lastTimeTrackCall');
        const lastCall = lastCallStr ? new Date(lastCallStr) : null;
        const now = new Date();

        // Kalau belum pernah panggil atau sudah lewat 3 detik
        if (!lastCall || (now.getTime() - lastCall.getTime()) > 3000) {
          const updateDay = await fetch('/api/user/time-track/day', {
            method: 'PUT'
          });
          if (!updateDay.ok) throw new Error('Failed to update day');
          
          localStorage.setItem('lastTimeTrackCall', now.toISOString());
        }

        const res = await fetch(`/api/courses/${courseId}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || 'Failed to fetch course details');

        setCourse(data.data.course);

        // cek apakah sudah enroll
        const enrollRes = await fetch(`/api/user/courses/${courseId}/enroll`);
        const enrollData = await enrollRes.json();
        setIsEnrolled(enrollData.isEnroll);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  useEffect(() => {
    const updateTimeTrackDay = async () => {
      try {
        const lastCallStr = localStorage.getItem('lastTimeTrackCall');
        const lastCall = lastCallStr ? new Date(lastCallStr) : null;
        const now = new Date();

        if (!lastCall || (now.getTime() - lastCall.getTime()) > 3000) {
          const updateDay = await fetch('/api/user/time-track/day', {
            method: 'PUT',
          });

          if (!updateDay.ok) throw new Error('Failed to update day');

          localStorage.setItem('lastTimeTrackCall', now.toISOString());
        } else {
          console.log('Cooldown aktif, skip update time track');
        }
      } catch (err) {
        console.error('Error updating time track day:', err);
      }
    };

    updateTimeTrackDay();
  }, []);

  useEffect(() => {
    gsap.fromTo(courseRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 });
  }, []);

  const handleEnroll = async () => {
    try {
      const res = await fetch(`/api/user/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json();

      if (!res.ok) {
        // Handle different error types
        if (data.message.includes('berlangganan')) {
          showAlert(
            'Subscription Required',
            'User harus berlangganan untuk mendaftar course ini',
            'warning'
          );
        } else {
          showAlert(
            'Enrollment Failed',
            data.message || 'Failed to enroll in this course',
            'error'
          );
        }
        return;
      }

      showAlert(
        'Success!',
        'Berhasil enroll course',
        'success'
      );
      
      // Update enrollment status
      setIsEnrolled(true);
    } catch (err: any) {
      showAlert(
        'Error',
        err.message || 'Something went wrong. Please try again.',
        'error'
      );
    }
  }

  if (loading) return <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
  </div>;
  
  if (error) return <div className="flex items-center justify-center min-h-screen">
    <div className="text-red-600 text-center">
      <h2 className="text-xl font-semibold mb-2">Error</h2>
      <p>{error}</p>
    </div>
  </div>;
  
  if (!course) return <div className="flex items-center justify-center min-h-screen">
    <div className="text-gray-600 text-center">
      <h2 className="text-xl font-semibold mb-2">Course Not Found</h2>
      <p>The requested course could not be found.</p>
    </div>
  </div>;

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <Navbar navRef={navRef} />
      
      {/* Alert Modal */}
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={closeAlert}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
      />
      
      <main className="flex-1 flex flex-col">
        <div className="w-full h-24" />
  
        <div ref={courseRef} className="max-w-full flex-1 flex flex-col">
          {/* Hero Banner */}
          <div className="relative w-full h-72 overflow-hidden">
            <Image
              src={course.banner}
              alt={course.title}
              fill
              objectFit="cover"
              objectPosition="center"
              className="z-0"
            />
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent z-10" />
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center z-20 pb-4">
              <h1 className="text-4xl font-bold text-black drop-shadow-sm">
                {course.title}
              </h1>
            </div>
          </div>

          {/* Status badge */}
          {/* <div className="min-w-[150px] text-center">
            {status && <StatusBadge status={status} />}
          </div> */}
  
          {/* Info Section */}
          <div className="bg-white px-4 py-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row justify-center items-center gap-4">
                <div className="flex flex-col md:flex-row gap-8 text-center">
                  <div>
                    <p className="text-gray-600 mb-1">Language</p>
                    <p className="font-bold text-xl">{course.language}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 mb-1">Duration</p>
                    <p className="font-bold text-xl">
                      {(() => {
                        const totalMinutes = course.duration;
                        if (typeof totalMinutes !== 'number' || totalMinutes < 0) {
                          return 'N/A'; // Or some other placeholder for invalid duration
                        }
                        if (totalMinutes === 0) {
                          return '0m';
                        }
                        const hours = Math.floor(totalMinutes / 60);
                        const minutes = totalMinutes % 60;
                        
                        let displayString = '';
                        if (hours > 0) {
                          displayString += `${hours}h`;
                        }
                        if (minutes > 0) {
                          displayString += `${hours > 0 ? ' ' : ''}${minutes}m`;
                        }
                        return displayString || '0m'; // Fallback if somehow both are zero but totalMinutes wasn't
                      })()}
                    </p>
                  </div>
                  {/* <div>
                    <p className="text-gray-600 mb-1">Lecturer</p>
                    <p className="font-bold text-xl">{course.lecturer}</p>
                  </div> */}
                </div>
                
                <button 
                  onClick={isEnrolled ? () => router.push(`/course-content/topic?id=${courseId}`) : handleEnroll}
                  className="px-6 py-2 rounded-full bg-teal-700 text-white font-semibold hover:bg-teal-800 transition-all cursor-pointer transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  {isEnrolled ? "Start Course" : "Enroll"}
                </button>
              </div>
            </div>
          </div>
  
          {/* Course Description */}
          <div className="px-0 py-6 bg-gradient-to-r from-teal-600 to-teal-800 mt-2 rounded-2xl mb-4 max-w-4xl lg:w-4xl mx-4 lg:mx-auto flex-1">
            <div className="w-full px-6 h-full flex flex-col">
              <h2 className="text-2xl font-bold text-white mb-4">Course Introduction</h2>
              <p className="text-white text-opacity-90 leading-relaxed flex-1 overflow-auto">
                {course.description}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );  
}