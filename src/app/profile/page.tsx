'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Navbar from '@/components/navbar/Navbar';
import CourseCard from '@/components/course/CourseCard';
import { Avatar, AvatarImage, AvatarFallback } from "@radix-ui/react-avatar";

interface UserProfile {
  nickname: string;
  emailVerified: Date;
  aboutMe: string;
  gender: string;
  waNumber: string;
  linkedin: string;
  githubProfile: string;
  instagram: string;
  otherPortfolios: string;
  subscription: string;
}

export default function ProfilePage() {
  const profileRef = useRef(null);
  const navRef = useRef(null);
  const [courses, setCourses] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await fetch('/api/user/photo');
        const data = await response.json();
        if (!response.ok){setImageUrl("/memoji-avatar.png");throw new Error(data.error || 'Failed to fetch image');} 
        
        setImageUrl(data.photo);  // ambil URL foto dari API
      } catch (error: any) {
        setError(error.message);
      } 
    };
  
    fetchImage();
  }, []);

  useEffect(() => {
    const fetchUserAndCourses = async () => {
      try {
        const courseRes = await fetch('/api/user/courses');
        if (!courseRes.ok) throw new Error('Failed to fetch courses');
        const courseList = await courseRes.json();
        
        const courseWithProgress = await Promise.all(
          courseList.data.courses.map(async (course) => {
            try {
              const progressRes = await fetch(`/api/user/courses/${course.id}/progress`);
              if (!progressRes.ok) throw new Error('Failed to fetch progress');
              const progressData = await progressRes.json();

              const progress = progressData.data.progress; // angka (0-100)
              const status = progress === 100 ? 'completed' : 'in-progress';

              return {
                id: course.id,
                title: course.title,
                progress,
                status,
                thumbnail: course.thumbnail, // pastikan field ini tersedia di API
              };
            } catch (err) {
              console.error(`Failed to fetch progress for course ${course.id}`, err);
              return {
                id: course.id,
                title: course.title,
                progress: 0,
                status: 'in-progress',
                thumbnail: course.thumbnail,
              };
            }
          })
        );

        setCourses(courseWithProgress);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUserAndCourses();
  }, []);
  
  // State untuk menyimpan data profile dari API
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const filteredCourses = activeFilter === 'all' 
    ? courses 
    : activeFilter === 'in-progress' 
      ? courses.filter(course => course.status === 'in-progress')
      : courses.filter(course => course.status === 'completed');

  // Animate munculnya profile
  useEffect(() => {
    gsap.fromTo(profileRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 });
  }, []);
  
  // Fetch user profile dari API
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const res = await fetch('/api/auth/profile');
        const data = await res.json();

        if (res.ok) {
          setUserProfile(data);
        } else {
          console.error('Failed to fetch user profile:', data.error);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchUserProfile();
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Navbar navRef={navRef} />
      <div className="w-full h-24" />

      <div ref={profileRef} className="max-w-full mx-auto">
        {/* Profile Banner */}
        <div className="relative w-full px-4 py-6 mb-6">
          <div className="max-w-6xl mx-auto">
            <div className="bg-gradient-to-r from-white/70 to-teal-100/50 backdrop-blur-lg p-8 rounded-2xl shadow-lg border border-white/50 overflow-hidden relative">
              <div className="absolute -top-28 -right-50 w-96 h-96 bg-teal-800 rounded-full blur-4xl opacity-20"></div>
              <div className="absolute -bottom-36 -left-36 w-96 h-96 bg-emerald-900 rounded-full blur-3xl opacity-30"></div>

              <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                <div className="relative">
                  <Avatar className="inline-block w-40 h-40 rounded-xl border-4 border-white/70 shadow-lg ring-2 ring-teal-400 overflow-hidden bg-gradient-to-br from-blue-50 to-teal-50">
                    <AvatarImage
                      src= {imageUrl || undefined}
                      alt={userProfile?.nickname ?? "User Avatar"}
                      className="object-cover w-full h-full"
                    />
                    <AvatarFallback className="flex items-center justify-center w-full h-full bg-sky-900 text-white text-4xl font-semibold">
                      {userProfile?.nickname?.charAt(0).toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>

                <div className="flex-1">
                  <p className="text-gray-700 text-xl mb-1">Hello,</p>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-800 to-emerald-200 bg-clip-text text-transparent mb-4">
                    👋 I&apos;m {userProfile?.nickname ?? "Guest"}
                  </h1>

                  <div className="flex items-center gap-2 mb-4">
                    <span className="flex items-center gap-1 text-gray-700 bg-white/50 px-3 py-1 rounded-full">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      Joined {userProfile?.emailVerified ? new Date(userProfile.emailVerified).getFullYear() : 'Unknown'}
                    </span>

                    <span className="flex items-center gap-1 text-gray-700 bg-white/50 px-3 py-1 rounded-full">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      {userProfile?.subscription === "PREMIUM" ? "Premium Member" : "Free Member"}
                    </span>
                  </div>

                  <p className="text-gray-600 bg-white/30 p-3 rounded-lg backdrop-blur-sm">
                    {userProfile?.aboutMe ?? "This user has not added an about me section yet."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* My Courses Section */}
        <div className="px-4 py-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center mb-8">
              <div className="h-1 bg-gradient-to-r from-transparent to-teal-800 flex-grow"></div>
              <h2 className="text-2xl font-bold px-4 text-gray-800">My Courses</h2>
              <div className="h-1 bg-gradient-to-l from-transparent to-teal-800 flex-grow"></div>
            </div>

            <div className="mb-8 flex gap-4">
              <button className={`px-6 py-2 rounded-md transition-all ${activeFilter === 'all' ? 'bg-teal-900 text-white shadow-md' : 'bg-white/70 text-gray-700 border border-gray-200'}`} onClick={() => setActiveFilter('all')}>
                All
              </button>
              <button className={`px-6 py-2 rounded-md transition-all ${activeFilter === 'in-progress' ? 'bg-teal-900 text-white shadow-md' : 'bg-white/70 text-gray-700 border border-gray-200'}`} onClick={() => setActiveFilter('in-progress')}>
                In Progress
              </button>
              <button className={`px-6 py-2 rounded-md transition-all ${activeFilter === 'completed' ? 'bg-teal-900 text-white shadow-md' : 'bg-white/70 text-gray-700 border border-gray-200'}`} onClick={() => setActiveFilter('completed')}>
                Finished
              </button>
            </div>

            <div className="flex flex-wrap gap-6 justify-center md:justify-start">
              {filteredCourses.map((course) => (
                <div key={course.id} className="transform scale-90 origin-top-left">
                  <CourseCard
                    id={course.id}
                    title={course.title}
                    progress={course.status === 'completed' ? 100 : course.status === 'in-progress' ? course.progress : 0}
                    link={`/course/${course.id}`}
                    variant="my-course"
                    status={course.status}
                    thumbnail='https://c4.wallpaperflare.com/wallpaper/54/325/66/work-in-progress-wallpaper-preview.jpg'
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
