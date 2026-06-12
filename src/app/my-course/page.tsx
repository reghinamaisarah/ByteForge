'use client';

import React, { useEffect, useRef, useState } from 'react';
import Navbar from '@/components/navbar/Navbar';
import CourseCard from '@/components/course/CourseCard';

interface Course {
  id: string;
  title: string;
  thumbnail: string;
  progress: number;
  status: 'completed' | 'in-progress';
}

export default function MyCoursePage() {
  const navRef = useRef(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserAndCourses = async () => {
      setLoading(true);
      setError(null);
      try {
        const courseRes = await fetch('/api/user/courses');
        if (!courseRes.ok) throw new Error('Failed to fetch courses');
        const courseList = await courseRes.json();

        const courseWithProgress = await Promise.all(
          courseList.data.courses.map(async (course: any) => {
            try {
              const progressRes = await fetch(`/api/user/courses/${course.id}/progress`);
              if (!progressRes.ok) throw new Error('Failed to fetch progress');
              const progressData = await progressRes.json();

              const progress = progressData.data.progress as number; // 0 - 100
              const status = progress === 100 ? 'completed' : 'in-progress';

              return {
                id: course.id,
                title: course.title,
                progress,
                status,
                thumbnail: course.thumbnail,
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
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndCourses();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="bg-white min-h-screen text-black">
      <Navbar navRef={navRef} />

      <main className="pt-28 px-4 sm:px-6 lg:px-16">
        <div className="flex flex-wrap gap-8 justify-center">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              title={course.title}
              thumbnail={course.thumbnail}
              variant="my-course"
              progress={course.progress}
            />
          ))}
        </div>
      </main>
    </div>
  );
}