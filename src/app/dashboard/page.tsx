'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/navbar/Navbar';
import {
  User,
  Award,
  CheckCircle2,
  FlameKindling,
  BookCheck,
  Clock,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";

export default function DashboardPage() {
  const navRef = useRef(null);
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [onGoingCount, setOnGoingCount] = useState(0);
  const [finishedCount, setFinishedCount] = useState(0);
  const avatarFallbackText = user?.name?.charAt(0).toUpperCase();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const lastCallStr = localStorage.getItem('lastTimeTrackCall');
        const lastCall = lastCallStr ? new Date(lastCallStr) : null;
        const now = new Date();

        if (!lastCall || (now - lastCall) > 3000) {
          const updateDay = await fetch('/api/user/time-track/day', {
            method: 'PUT'
          });
          if (!updateDay.ok) throw new Error('Failed to update day');
          
          localStorage.setItem('lastTimeTrackCall', now.toISOString());
        }

        const res = await fetch('/api/user');
        if (!res.ok) throw new Error('Failed to fetch user data');
        const data = await res.json();
        setUser(data.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const fetchUserAndCourses = async () => {
      try {
        const courseRes = await fetch('/api/user/courses');
        if (!courseRes.ok) throw new Error('Failed to fetch courses');
        const courseList = await courseRes.json();
        
        // Fetch progress for each course
        const courseWithProgress = await Promise.all(
          courseList.data.courses.map(async (course) => {
            try {
              const progressRes = await fetch(`/api/user/courses/${course.id}/progress`);
              if (!progressRes.ok) throw new Error('Failed to fetch progress');
              const progressData = await progressRes.json();

              const progress = progressData.data.progress; // Assume 0-100

              const lastAccessedRes = await fetch(`/api/user/courses/${course.id}/track`);
              if (!lastAccessedRes.ok) throw new Error('Failed to fetch last accessed');
              const lastAccessedData = await lastAccessedRes.json();
              let lastAccessed = lastAccessedData.data.lastAccessed;
              let lastAccessedString = `${lastAccessed} minutes`

              if(lastAccessed > 60) {
                lastAccessed = Math.floor(lastAccessed/60);
                lastAccessedString = `${lastAccessed} hours`
              }
              console.log(lastAccessedString);

              return {
                title: course.title,
                progress: `${progress}%`,
                width: `${progress}%`,
                lastAccessed: lastAccessedString
              };
            } catch (err) {
              console.error(`Failed to fetch progress for course ${course.id}`, err);
              return {
                title: course.title,
                progress: '0%',
                width: '0%',
              };
            }
          })
        );
        setCourses(courseWithProgress);

        const finished = courseWithProgress.filter(course => parseInt(course.progress) === 100).length;
        const ongoing = courseWithProgress.filter(course => parseInt(course.progress) < 100).length;

        setFinishedCount(finished);
        setOnGoingCount(ongoing);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUserAndCourses();
  }, []);

  // useEffect(() => {
  //   if (courses) {
  //     console.log('courses is set:', courses);
  //   }
  // }, [courses]);

  const profileFields = [
    user?.image,
    user?.name,
    user?.nickname,
    user?.email,
    user?.aboutMe,
    user?.waNumber,
    user?.domicile,
    user?.dateOfBirth,
    user?.gender,
    user?.currentJob,
    user?.currentCompany,
    user?.linkedin,
    user?.githubProfile,
    user?.instagram,
  ];

  const filledFields = profileFields.filter(
    (field) => field !== null && field !== undefined && field !== ''
  );

  const totalMinutes = user ? user.totalMinutes : 0;
  const totalHours = user ? Math.floor(user.totalMinutes / 60) : 0;
  const totalDays = user ? user.totalDays: 0;
  const avgMinutes = Math.floor(totalMinutes/totalDays);
  const profileCompletion = Math.round((filledFields.length / profileFields.length) * 100);

  return (
    <div className="min-h-screen bg-[#f4f4f4] font-sans">
      <Navbar navRef={navRef} />

      <div className="pt-24 px-6 pb-10">
        {/* Hero Banner */}
        <div className="bg-[#3e7162] text-white rounded-2xl p-6 mb-8 relative overflow-hidden shadow-md">
          <div className="absolute right-4 top-4 opacity-20">
            <div className="w-48 h-48 rounded-full bg-white/10 blur-3xl"></div>
          </div>
          <h1 className="text-3xl font-bold mb-1">
            Welcome, <span className="text-[#b8f2e6]">{user ? user.name: '...'}</span>
          </h1>
          <p className="text-sm">Hope your learning journey opens new doors to endless possibilities.</p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Profile Card */}
          <div className="bg-[#2f6154] text-white rounded-2xl p-6 flex flex-col items-center space-y-4 shadow-lg">
                  <Avatar className="relative inline-block h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full overflow-hidden ring-2 ring-emerald-500 shadow-md transition-transform hover:scale-105">
                    <AvatarImage
                      className="object-cover w-full h-full"
                      src={user?.image || undefined}
                      alt="User Avatar"
                    />
                    <AvatarFallback className="flex items-center justify-center h-full w-full bg-sky-900 text-white text-xs sm:text-sm md:text-base font-medium">
                      {avatarFallbackText}
                    </AvatarFallback>
                  </Avatar>
            <div className="text-center">
              <p className="font-bold text-xl flex items-center justify-center gap-2">
                <User size={20} />
                {user ? user.name: '...'}
              </p>
              <p className="text-sm text-gray-200 flex items-center justify-center gap-1 mt-1">📍 {user ? user.domicile: '...'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center w-full mt-4">
              {[
                { icon: <BookCheck size={20} />, value: onGoingCount, label: "On Going Course" },
                { icon: <Award size={20} />, value: finishedCount, label: "Certifications" },
                { icon: <BookCheck size={20} />, value: finishedCount, label: "Finished Course" },
                { icon: <Clock size={20} />, value: user?.dayStreak ?? 0, label: "Days Streak" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white text-[#2f6154] rounded-xl py-2 flex flex-col items-center transition-transform hover:scale-105"
                >
                  {item.icon}
                  <p className="text-lg font-bold">{item.value}</p>
                  <p className="text-xs">{item.label}</p>
                </div>
              ))}
              <div className="col-span-2 bg-white text-[#2f6154] rounded-xl py-2 flex flex-col items-center transition-transform hover:scale-105">
                <Clock size={20} />
                <p className="text-lg font-bold">{totalHours} H</p>
                <p className="text-xs">Learning Hours</p>
              </div>
            </div>
          </div>

          {/* Subscription Card */}
          <div className="bg-gradient-to-br from-[#3e7162] to-[#5fb49c] text-white rounded-2xl p-5 shadow-lg flex flex-col gap-4 max-h-[320px]">
            <h2 className="text-center text-2xl font-bold">Subscription Status</h2>

          <div className="flex items-center justify-center gap-2">
            <CheckCircle2
              size={20}
              className={`animate-pulse ${
                user?.subscriptionStatus === 1 ? 'text-yellow-300' : 'text-gray-400'
              }`}
            />
            <span
              className={`text-base px-3 py-1 rounded-full font-semibold shadow ${
                user?.subscriptionStatus === 1
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {user?.subscriptionStatus === 1 ? 'Premium Member' : 'Free Member'}
            </span>
          </div>

            <div className="text-[17px] px-3 space-y-2 leading-snug">
              <p><span className="font-semibold text-white">Name :</span> <span className="text-white/90">{user ? user.name: '...'}</span></p>
              {/* <p><span className="font-semibold text-white">Plan:</span> <span className="text-white/90">Lifetime Access</span></p> */}
              {/* <p><span className="font-semibold text-white">Payment:</span> <span className="text-white/90">Credit Card</span></p> */}
            <p>
              <span className="font-semibold text-white">Valid Thru :</span>{' '}
              <span className="text-white/90">
                {user
                  ? user.subscriptionStatus === 1
                    ? new Date(user.expiredSubscription).toLocaleDateString('id-ID')
                    : '-'
                  : '...'}
              </span>
            </p>
            </div>

            <button 
            onClick={() => router.push('/subscription-list')}
            className="mt-auto bg-white text-[#3e7162] text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#c5e2da] transition-all duration-300 w-full shadow-sm">
              View Subscription Details
            </button>
          </div>

          {/* Overview Card */}
          <div className="bg-[#2f6154] text-white rounded-2xl p-6 shadow-lg flex flex-col justify-between">
            <div className="flex flex-col flex-1 text-center">
              <p className="text-2xl font-semibold mb-4">Overview</p>
              <div className="flex flex-col items-center mb-6">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-inner text-[#2f6154]">
                  <p className="text-2xl font-bold">{profileCompletion}%</p>
                </div>
                <p className="mt-2 text-base font-semibold text-[#2f6154] bg-[#ffffff] px-3 py-1 rounded-full shadow-md">
                  Profile Completion
                </p>
              </div>
              <div className=" w-full h-full gap-4 text-sm">
                {/* <div className="bg-white text-[#2f6154] p-3 rounded-xl text-center shadow transition-transform hover:scale-105">
                  <p className="text-xs text-gray-500">Weekly Progress</p>
                  <p className="font-bold text-xl">40%</p>
                </div> */}
                <div className="flex flex-col items-center justify-center bg-white flex-grow w-full h-full text-[#2f6154] p-3 rounded-xl text-center shadow transition-transform hover:scale-105">
                  <Clock size={20} className='mb-2'/>
                  <p className="text-xs text-gray-500">Avg. Daily Learning</p>
                  <p className="font-bold text-xl">{avgMinutes} m</p>
                </div>
                {/* <div className="col-span-2 bg-white text-[#2f6154] p-3 rounded-xl text-center shadow mt-2 transition-transform hover:scale-105">
                  <p className="text-sm text-orange-500 flex items-center justify-center gap-1">
                    <FlameKindling size={16} />
                    Most Learned Skill
                  </p>
                  <p className="font-bold text-xl">UI/UX Design</p>
                </div> */}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Courses */}
        <div className="bg-gradient-to-br from-[#3e7162] to-[#5fb49c] text-white rounded-2xl p-6 shadow-lg">
          <p className="font-semibold text-lg mb-6">My Recent Courses</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course, idx) => (
              <div key={idx} className="bg-white text-[#2f6154] p-4 rounded-xl shadow-sm transition-transform hover:scale-105">
                <p className="text-md font-semibold mb-2">{course.title}</p>
                <div className="w-full bg-gray-200 h-2 rounded-full">
                  <div className="bg-[#3e7162] h-2 rounded-full" style={{ width: course.width }}></div>
                </div>
                <p className="text-xs text-gray-600 mt-1">{course.progress} complete · Last accessed: {course.lastAccessed} ago</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
