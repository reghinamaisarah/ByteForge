'use client'
import CourseCard from '@/components/course/CourseCard';
import Navbar from '@/components/navbar/Navbar';
import { useRouter } from 'next/navigation'; // Add this at the top
import { useRef, useState, useEffect } from 'react';

export default function CoursesPage() {
  const navRef = useRef(null);
  const router = useRouter(); // 👈 Hook to navigate programmatically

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
    <div className="bg-gradient-to-bl from-gray-100 to-green-100 min-h-screen text-black relative">
      <Navbar navRef={navRef} />

      {/* Add Course Button */}
      <button
        onClick={() => router.push('/course-management/add')}
        className="fixed aspect-square w-16 bottom-8 right-8 z-50 bg-emerald-500 hover:bg-emerald-600 text-white p-4 rounded-full shadow-lg text-2xl transition-all"
        title="Add new course"
      >
        +
      </button>

      {/* Main content */}
      <div className="px-6 py-28 mt-0">
        <div className="flex flex-wrap gap-8 justify-center">
          {courses.map((course) => (
            <CourseCard key={course.id} id={course.id} thumbnail={course.thumbnail} title={course.title} variant="management" />
          ))}
        </div>
      </div>
    </div>
  );
}
