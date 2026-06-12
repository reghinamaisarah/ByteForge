'use client';

import React, { use, useEffect, useRef, useState } from 'react';
import Navbar from '@/components/navbar/Navbar';
import CourseCard from '@/components/course/CourseCard';


export default function CoursesPage() {
  const navRef = useRef(null);

  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('/api/courses');
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to fetch courses');
        setCourses(data.data.courses);
      } catch (error: any) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="bg-white min-h-screen text-black">
      <Navbar navRef={navRef} />

      {/* Main content */}
      <div className="w-full px-6 py-28 mt-0">
        <div className="flex flex-wrap gap-8 justify-center">
          {courses.map((course) => (
            <CourseCard key={course.id} id={course.id} thumbnail={course.thumbnail} title={course.title} variant="library" />
          ))}
        </div>
      </div>
    </div>
  );
}
