'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/navbar/Navbar';
import clsx from 'clsx';
import { Trash } from 'lucide-react';

export default function EditCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    language: '',
    tier: '',
    lecturer: '',
  });
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [isDraggingBanner, setIsDraggingBanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const router = useRouter();
  const navRef = useRef(null);
  const { courseId } = use(params);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        const { data } = await res.json();
        console.log(data)

        const course = data.course;
        setForm({
          title: course.title || '',
          description: course.description || '',
          language: course.language || '',
          tier: String(course.tier || ''),
          lecturer: course.lecturer || '',
        });
        setThumbnailPreview(course.thumbnail || null);
        setBannerPreview(course.banner || null);
      } catch (err) {
        setError('Failed to fetch course data.');
      }
    };

    if (courseId) fetchCourse();
  }, [courseId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (setter: any, previewSetter: any) => (file: File | null) => {
    if (!file) return;
    setter(file);
    previewSetter(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent, setter: any, previewSetter: any, dragSetter: any) => {
    e.preventDefault();
    dragSetter(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileChange(setter, previewSetter)(file);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>, setter: any, previewSetter: any) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileChange(setter, previewSetter)(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('language', form.language);
      formData.append('tier', form.tier);
      formData.append('lecturer', form.lecturer);
      if (thumbnail) formData.append('thumbnail_img', thumbnail);
      if (banner) formData.append('banner_img', banner);

      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Failed to update course');

      setSuccess('Course updated successfully!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-bl from-gray-100 to-green-100">
      <Navbar navRef={navRef} />
      <div className="min-h-svh py-32 flex items-center justify-center">
        <div className="bg-gradient-to-br from-gray-100/50 to-emerald-100/25 backdrop-blur-3xl p-8 rounded-3xl w-full max-w-md mx-4 shadow-xl">
          <h1 className="text-2xl font-bold mb-4">Edit Course</h1>
          {error && <p className="text-red-500 mb-4">{error}</p>}
          {success && <p className="text-green-600 mb-4">{success}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Thumbnail Upload */}
            <div
              onDrop={e => handleDrop(e, setThumbnail, setThumbnailPreview, setIsDraggingThumb)}
              onDragOver={e => {
                e.preventDefault();
                setIsDraggingThumb(true);
              }}
              onDragLeave={() => setIsDraggingThumb(false)}
              className={clsx(
                "relative w-full h-40 flex items-center justify-center border-2 border-dashed rounded-xl cursor-pointer text-center text-gray-600 transition-all duration-300",
                isDraggingThumb ? "border-emerald-600 bg-emerald-50/50" : "border-emerald-400"
              )}
            >
              <input
                type="file"
                accept="image/*"
                onChange={e => handleInput(e, setThumbnail, setThumbnailPreview)}
                className="absolute w-full h-full opacity-0 cursor-pointer"
              />
              {thumbnailPreview && (
                <button
                  type="button"
                  onClick={() => {
                    setThumbnail(null);
                    setThumbnailPreview(null);
                  }}
                  className="absolute top-2 right-2 bg-white border border-gray-300 hover:bg-red-50 text-red-500 text-xs font-semibold p-1 rounded shadow-sm transition-all cursor-pointer"
                >
                  <Trash size={20} />
                </button>
              )}
              {thumbnailPreview ? (
                <img src={thumbnailPreview} alt="Thumbnail preview" className="h-full object-contain rounded-xl" />
              ) : (
                <span className="text-sm font-medium">
                  {isDraggingThumb ? '✨ Drop Thumbnail ✨' : '📁 Drag or Click to upload Thumbnail'}
                </span>
              )}
            </div>

            {/* Banner Upload */}
            <div
              onDrop={e => handleDrop(e, setBanner, setBannerPreview, setIsDraggingBanner)}
              onDragOver={e => {
                e.preventDefault();
                setIsDraggingBanner(true);
              }}
              onDragLeave={() => setIsDraggingBanner(false)}
              className={clsx(
                "relative w-full h-40 flex items-center justify-center border-2 border-dashed rounded-xl cursor-pointer text-center text-gray-600 transition-all duration-300",
                isDraggingBanner ? "border-emerald-600 bg-emerald-50/50" : "border-emerald-400"
              )}
            >
              <input
                type="file"
                accept="image/*"
                onChange={e => handleInput(e, setBanner, setBannerPreview)}
                className="absolute w-full h-full opacity-0 cursor-pointer"
              />
              {bannerPreview && (
                <button
                  type="button"
                  onClick={() => {
                    setBanner(null);
                    setBannerPreview(null);
                  }}
                  className="absolute top-2 right-2 bg-white border border-gray-300 hover:bg-red-50 text-red-500 text-xs font-semibold p-1 rounded shadow-sm transition-all cursor-pointer"
                >
                  <Trash size={20} />
                </button>
              )}
              {bannerPreview ? (
                <img src={bannerPreview} alt="Banner preview" className="h-full object-contain rounded-xl" />
              ) : (
                <span className="text-sm font-medium">
                  {isDraggingBanner ? '✨ Drop Banner ✨' : '📁 Drag or Click to upload Banner'}
                </span>
              )}
            </div>

            {/* Text Fields */}
            <input name="title" placeholder="Title" value={form.title} onChange={handleChange} className="w-full p-2 border rounded" required />
            <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className="w-full p-2 border rounded" rows={4} required />
            <input name="language" placeholder="Language" value={form.language} onChange={handleChange} className="w-full p-2 border rounded" required />
            <select name="tier" value={form.tier} onChange={handleChange} className="w-full p-2 border rounded" required>
              <option value="">Select Tier</option>
              <option value="0">Free</option>
              <option value="1">Premium</option>
            </select>
            <input name="lecturer" placeholder="Lecturer" value={form.lecturer} onChange={handleChange} className="w-full p-2 border rounded" required />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-emerald-400 hover:bg-emerald-500 transition text-white rounded-xl font-medium mb-6 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span>
                  Updating...
                </div>
              ) : (
                'Update Course'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
