'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface CourseCardProps {
  id: string;
  title: string;
  thumbnail: string;
  description?: string;
  lecturer?: string;
  tier?: string;
  progress?: number;
  link?: string;
  variant?: 'library' | 'my-course' | 'management';
  status?: string;
}

export default function CourseCard({
  id,
  title,
  progress = 0,
  thumbnail,
  description,
  lecturer,
  tier,
  variant = 'library',
  status,
}: CourseCardProps) {
  const router = useRouter();
  const link = `/course-details/${id}`;
  const editLink = `/course-management/edit/${id}`;

  const editCourse = () => {
    router.push(editLink);
  };

  const deleteCourse = async () => {
    const confirmDelete = confirm(`Apakah kamu yakin ingin menghapus course "${title}"?`);
    if (!confirmDelete) return;
  
    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
      });
  
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Gagal menghapus course');
      }
  
      alert('Course berhasil dihapus');
      router.push('/course-management');
    } catch (error: any) {
      alert(`Terjadi kesalahan: ${error.message}`);
    }
  };
  

  switch (variant) {
    case 'my-course':
      return (
        <div className="w-[360px] h-[400px] rounded-[8px] overflow-hidden border border-black shadow-md flex flex-col bg-[#406A61]">
          <div className="w-full aspect-video bg-white relative">
            <Image src={thumbnail} alt={title} fill />
          </div>
          <div className="flex flex-col justify-between h-full p-4 text-white">
            <div>
              <h3 className="text-xl font-bold mb-4">{title}</h3>
              <p className="text-base mb-2">{progress} % complete</p>
              <div className="w-full h-3 bg-[#e3f2f5] rounded-full mb-6">
                <div
                  className="h-3 bg-[#77b09e] rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className="text-right text-sm">
              Go to{' '}
              <Link href={link} className="font-bold hover:text-[#98ffe2] transition">
                course &gt;&gt;
              </Link>
            </div>
          </div>
        </div>
      );

    case 'management':
      return (
        <div className="w-[360px] rounded-[8px] overflow-hidden border border-black shadow-sm bg-white">
          <div className="w-full aspect-video bg-white relative">
            <Image src={thumbnail} alt={title} fill />
          </div>
          <div className="p-3 border-t border-black-300">
            <p className="text-base font-medium mb-2">{title}</p>
            {/* Add Content Button */}
            <button
              onClick={() => router.push(`/course-management/${id}/contents`)}
              className="mt-2 w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-4 rounded-xl transition cursor-pointer"
            >
              Add Content
            </button>

            <button
              onClick={editCourse}
              className="mt-2 w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-4 rounded-xl transition cursor-pointer"
            >
              Edit Course
            </button>
            <button
              onClick={deleteCourse}
              className="mt-2 w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-xl transition cursor-pointer"
            >
              Delete Course
            </button>
          </div>
        </div>
      );

    case 'library':
    default:
      return (
        <Link href={link}>
          <div className="w-[360px] rounded-[8px] overflow-hidden border border-black shadow-sm bg-white">
            <div className="w-full aspect-video bg-white relative">
              <Image src={thumbnail} alt={title} fill />
            </div>
            <div className="p-3 border-t border-black-300">
              <p className="text-base font-medium mb-2">{title}</p>
            </div>
          </div>
        </Link>
      );
  }
}
