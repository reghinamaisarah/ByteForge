'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/navbar/Navbar';
import clsx from 'clsx';
import { Trash } from 'lucide-react';

export default function AddCoursePage() {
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
  const navRef = useRef(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    // Handle <select> elements specifically
    if (type === 'select-one') {
      const selectElement = e.target as HTMLSelectElement; // Cast the event target to HTMLSelectElement
      setForm({ ...form, [name]: selectElement.value });
    } else {
      // For other types of inputs, just update the form state
      setForm({ ...form, [name]: value });
    }
  };

  const handleThumbnailChange = (file: File | null) => {
    if (!file) return;
    setThumbnail(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleBannerChange = (file: File | null) => {
    if (!file) return;
    setBanner(file);
    setBannerPreview(URL.createObjectURL(file));
  };

  // Thumbnail Handlers
  const handleThumbnailDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingThumb(true);
  };
  
  const handleThumbnailDragLeave = () => {
    setIsDraggingThumb(false);
  };
  
  const handleThumbnailDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingThumb(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleThumbnailChange(file);
    }
  };

  const handleThumbnailInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleThumbnailChange(file);
    }
  };
  
  // Banner Handlers
  const handleBannerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingBanner(true);
  };
  
  const handleBannerDragLeave = () => {
    setIsDraggingBanner(false);
  };
  
  const handleBannerDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingBanner(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleBannerChange(file);
    }
  };

  const handleBannerInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleBannerChange(file);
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
      if (thumbnail) {
        formData.append('thumbnail_img', thumbnail);
      }
      if (banner) {
        formData.append('banner_img', banner);
      }

      const res = await fetch('/api/courses', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to add course');
      
      setSuccess('Course added successfully!');
      setForm({ title: '', description: '', tier: '', language: '', lecturer: '' });
      setThumbnail(null);
      setThumbnailPreview(null);
      setBanner(null);
      setBannerPreview(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='bg-gradient-to-bl from-gray-100 to-green-100'>
      <Navbar navRef={navRef} />
        <div className='min-h-svh py-32 flex items-center justify-center'>
            <div className="bg-gradient-to-br from-gray-100/50 to-emerald-100/25 backdrop-blur-3xl p-8 rounded-3xl w-full max-w-md mx-4 shadow-xl">
            <h1 className="text-2xl font-bold mb-4">Add New Course</h1>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            {success && <p className="text-green-600 mb-4">{success}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div
                onDrop={handleThumbnailDrop}
                onDragOver={handleThumbnailDragOver}
                onDragLeave={handleThumbnailDragLeave}
                className={clsx(
                    "relative w-full h-40 flex items-center justify-center border-2 border-dashed rounded-xl cursor-pointer text-center text-gray-600 transition-all duration-300",
                    isDraggingThumb ? "border-emerald-600 bg-emerald-50/50" : "border-emerald-400"
                )}
                >
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailInput}
                    className="absolute w-full h-full opacity-0 cursor-pointer"
                />

                {thumbnail && (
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
                    {isDraggingThumb ? '✨ Drop to upload Thumbnail ✨' : '📁 Drag & Drop or Click to upload Thumbnail'}
                    </span>
                )}
                </div>

                <div
                onDrop={handleBannerDrop}
                onDragOver={handleBannerDragOver}
                onDragLeave={handleBannerDragLeave}
                className={clsx(
                    "relative w-full h-40 flex items-center justify-center border-2 border-dashed rounded-xl cursor-pointer text-center text-gray-600 transition-all duration-300",
                    isDraggingBanner ? "border-emerald-600 bg-emerald-50/50" : "border-emerald-400"
                )}
                >
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerInput}
                    className="absolute w-full h-full opacity-0 cursor-pointer"
                />

                {banner && (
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
                    {isDraggingBanner ? '✨ Drop to upload Banner ✨' : '📁 Drag & Drop or Click to upload Banner'}
                    </span>
                )}
                </div>

            <input
              name="title"
              placeholder="Title"
              value={form.title}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
            <textarea
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              rows={4}
              required
            />
            <input
              name="language"
              placeholder="Language (e.g., English)"
              value={form.language}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
            <select
              name="tier"
              value={form.tier}
              onChange={handleChange}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-400"
              required
            >
              <option value="">Select Tier</option>
              <option value="0">Free</option>
              <option value="1">Premium</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-emerald-400 hover:bg-emerald-500 transition text-white rounded-xl font-medium mb-6 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span>
                  Adding Course...
                </div>
              ) : (
                'Add Course'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
