'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react'; // Added useCallback
import Navbar from '@/components/navbar/Navbar';
import Chatbot from '@/components/chatbot/Chatbot';
import { CheckCircle, Circle, BookOpen, Award, ArrowRight, ArrowLeft, Clock } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import TimeTracker from '@/components/TimeTracker';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

const ProgressCircle = ({ value }: { value: number }) => {
  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width="24" height="24" className="rotate-[-90deg]">
      <circle cx="12" cy="12" r={radius} stroke="#e5e7eb" strokeWidth="4" fill="none" />
      <circle
        cx="12"
        cy="12"
        r={radius}
        stroke="#2ca89c"
        strokeWidth="4"
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  );
};

// Helper function to format duration
const formatDisplayDuration = (totalMinutes: number | undefined | null): string => {
  if (typeof totalMinutes !== 'number' || isNaN(totalMinutes) || totalMinutes < 0) {
    return 'N/A'; // Or some other placeholder like 'Invalid duration'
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
  
  return displayString || (hours === 0 && minutes === 0 ? '0m' : `${totalMinutes}m`); // Fallback
};

// Custom markdown components for styling
const MarkdownComponents = {
  h1: ({ children }: any) => (
    <h1 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-[#2ca89c] pb-2">
      {children}
    </h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="text-2xl font-semibold text-gray-800 mb-3 mt-6">
      {children}
    </h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="text-xl font-semibold text-gray-700 mb-2 mt-4">
      {children}
    </h3>
  ),
  h4: ({ children }: any) => (
    <h4 className="text-lg font-medium text-gray-700 mb-2 mt-3">
      {children}
    </h4>
  ),
  p: ({ children }: any) => (
    <p className="text-gray-700 mb-4 leading-relaxed">
      {children}
    </p>
  ),
  ul: ({ children }: any) => (
    <ul className="list-disc list-inside mb-4 space-y-2 text-gray-700 ml-4">
      {children}
    </ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal list-inside mb-4 space-y-2 text-gray-700 ml-4">
      {children}
    </ol>
  ),
  li: ({ children }: any) => (
    <li className="text-gray-700 leading-relaxed">
      {children}
    </li>
  ),
  blockquote: ({ children }: any) => (
    <blockquote className="border-l-4 border-[#2ca89c] pl-4 py-2 my-4 bg-gray-50 rounded-r-lg italic text-gray-600">
      {children}
    </blockquote>
  ),
  code: ({ inline, children }: any) => 
    inline ? (
      <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono text-gray-800">
        {children}
      </code>
    ) : (
      <code className="block bg-gray-900 text-gray-100 p-4 rounded-lg my-4 overflow-x-auto text-sm font-mono">
        {children}
      </code>
    ),
  pre: ({ children }: any) => (
    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg my-4 overflow-x-auto">
      {children}
    </pre>
  ),
  a: ({ href, children }: any) => (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className="text-[#2ca89c] hover:text-[#406A61] underline font-medium"
    >
      {children}
    </a>
  ),
  strong: ({ children }: any) => (
    <strong className="font-bold text-gray-900">
      {children}
    </strong>
  ),
  em: ({ children }: any) => (
    <em className="italic text-gray-700">
      {children}
    </em>
  ),
  table: ({ children }: any) => (
    <div className="overflow-x-auto my-4">
      <table className="min-w-full border border-gray-300 rounded-lg">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }: any) => (
    <thead className="bg-[#2ca89c] text-white">
      {children}
    </thead>
  ),
  tbody: ({ children }: any) => (
    <tbody className="bg-white">
      {children}
    </tbody>
  ),
  tr: ({ children }: any) => (
    <tr className="border-b border-gray-200">
      {children}
    </tr>
  ),
  th: ({ children }: any) => (
    <th className="px-4 py-2 text-left font-semibold">
      {children}
    </th>
  ),
  td: ({ children }: any) => (
    <td className="px-4 py-2 text-gray-700">
      {children}
    </td>
  ),
  hr: () => (
    <hr className="my-6 border-t-2 border-gray-200" />
  ),
};

const TopicPage = () => {
  const navRef = useRef<HTMLDivElement>(null);
  // Ensure activeModule is initialized as a string if titles are strings, or null.
  const [activeModule, setActiveModule] = useState<string | null>(null); 
  const [completedModules, setCompletedModules] = useState<string[]>([]); // Store titles as strings
  const contentRef = useRef<HTMLDivElement>(null);
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]); // Give a more specific type if possible
  const [chatbotMaterial, setChatbotMaterial] = useState<string>('');
  const searchParams = useSearchParams();
  const router = useRouter();

  const courseId = searchParams.get('id');

  useEffect(() => {
    if (!courseId) return;

    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || 'Failed to fetch course details');
        
        // Assuming data.data.course.contents is an object where keys are module titles
        // and values are arrays of items for that module.
        setCourse(data.data.course.contents); 
      } catch (err: any) {
        console.error(err.message);
      }
    };

    fetchCourse();
  }, [courseId]);

  useEffect(() => {
    if (course) {
      // The `course` object is assumed to be like: { "Module Title 1": [item1, item2], "Module Title 2": [...] }
      const transformedModules = Object.entries(course).map(([title, itemsArray]) => {
        // Ensure itemsArray is treated as an array
        const validItemsArray = Array.isArray(itemsArray) ? itemsArray : [];
        
        // Calculate total duration for the module by summing durations of its items
        const totalModuleDuration = validItemsArray.reduce((sum, item) => {
          const itemDuration = Number(item.duration); // Ensure duration is a number
          return sum + (isNaN(itemDuration) ? 0 : itemDuration);
        }, 0);

        return {
          title,
          duration: totalModuleDuration, // Assign calculated total duration to the module
          items: validItemsArray.map(({ id, subtitle, body, videoUrl, duration }) => ({
            id,
            subtitle,
            body,
            videoUrl,
            duration: Number(duration) || 0 // Store item duration as number
          })),
        };
      });

      setModules(transformedModules);

      if (transformedModules.length > 0 && !activeModule) { // Set activeModule only if not already set or to initialize
        setActiveModule(transformedModules[0].title);
      }
    }
  }, [course, activeModule]); // Added activeModule to deps to prevent resetting if it's already set by user


  useEffect(() => {
    if (modules.length > 0 && activeModule) { // Ensure activeModule is not null
      const currentModuleData = modules.find((mod) => mod.title === activeModule);
      if (currentModuleData) {
        let formattedMaterial = `**${currentModuleData.title}**\n\n`;
        
        currentModuleData.items?.forEach((item: any) => {
          formattedMaterial += `***${item.subtitle}***\n`;
          if (item.body) formattedMaterial += `${item.body}\n\n`;
        });
        
        setChatbotMaterial(formattedMaterial.trim());
      }
    }
  }, [activeModule, modules]);
  
  useEffect(() => {
    if (modules) {
      // console.log('modules is set:', modules); // Keep for debugging if needed
    }
  }, [modules]);

  const checkProgress = useCallback(async (contentId: string) => { // Wrapped in useCallback
    if (!courseId) return false;
    try {
      const res = await fetch(`/api/user/courses/${courseId}/progress/check?contentId=${contentId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengecek progress');
      return data.data.progressCheck;
    } catch (error) {
      console.error('Error checkProgress:', error);
      return false; // Return a default value on error
    }
  }, [courseId]);

  useEffect(() => {
    if (modules.length === 0) return;

    const checkAllProgressStatus = async () => {
      const completedAccumulator: string[] = [];
      for (const mod of modules) {
        if (mod.items && mod.items.length > 0) {
          const contentIds = mod.items.map((item: any) => item.id);
          const checkResults = await Promise.all(
            contentIds.map((id: string) => checkProgress(id))
          );
          if (checkResults.every(Boolean)) {
            completedAccumulator.push(mod.title);
          }
        } else if (mod.items && mod.items.length === 0) {
            // If a module has no items, consider it "completed" by default or based on other criteria.
            // For now, let's assume it needs explicit completion or is handled differently.
            // Or, if an empty module means it's instantly complete:
            // completedAccumulator.push(mod.title);
        }
      }
      setCompletedModules(completedAccumulator);
    };

    checkAllProgressStatus();
  }, [modules, checkProgress]);

  const triggerProgress = async (contentIds: string[]) => {
    if (!courseId) return;
    try {
      const res = await fetch(`/api/user/courses/${courseId}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentIds: contentIds }),
      });
      // console.log('contentIds for triggerProgress', contentIds);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menambahkan progress');
      return data;
    } catch (error) {
      console.error('Error triggerProgress:', error);
      throw error;
    }
  };  

  const totalModules = modules.length;
  const completedCount = completedModules.length;
  const progress = totalModules > 0
    ? Math.round((completedCount / totalModules) * 100)
    : 0;

  const currentModule = modules.find((mod) => mod.title === activeModule);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <TimeTracker />
      <Navbar navRef={navRef} />

      <main className="max-w-7xl mx-auto px-4 pt-40 pb-10 flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-1/3 w-full bg-gradient-to-b from-[#a9d6cf] to-[#eaf4f2] border border-gray-300 rounded-2xl shadow-md p-4 self-start lg:sticky lg:top-24">
          <div className="flex items-center gap-2 mb-3 bg-white p-2 rounded-xl shadow-sm">
            <div className="bg-[#2ca89c] rounded-full p-1">
              <ProgressCircle value={progress} />
            </div>
            <h3 className="text-xl font-semibold flex items-center">
              <BookOpen size={20} className="mr-2 text-[#2ca89c]" />
              Learning Modules
            </h3>
          </div>

          <div className="space-y-2">
            {modules.map((mod) => {
              const isActive = activeModule === mod.title;
              const isCompleted = completedModules.includes(mod.title);
              return (
                <div
                  key={mod.title}
                  onClick={() => setActiveModule(mod.title)}
                  className={`rounded-xl p-3 border flex flex-col gap-1 transition cursor-pointer hover:shadow-md ${
                    isActive
                      ? 'border-[#2ca89c] bg-[#e2f4f1] shadow-md'
                      : 'border-gray-200 hover:bg-white'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <h4 className="text-base font-medium text-gray-900 flex items-center">
                      {/* Removed empty span, adjust styling as needed */} {mod.title}
                    </h4>
                    <button
                      onClick={(e) => { e.stopPropagation(); /* Potentially toggle individual module completion here */ }}
                      className={`${isCompleted ? 'text-[#2ca89c]' : 'text-gray-400'} hover:scale-110 transition-transform`}
                    >
                      {isCompleted ? <CheckCircle size={18} /> : <Circle size={18} />}
                    </button>
                  </div>
                  <ul className="list-disc text-sm text-gray-700 ml-4">
                    {mod.items?.map((item: any, idx: number) => (
                      <li key={idx}>{item.subtitle}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              if (completedModules.length === modules.length) {
                setCompletedModules([]);
                // Potentially call an API to reset progress on the backend too
              } else {
                setCompletedModules(modules.map((m) => m.title));
                // Potentially call an API to mark all as complete on backend
                // const allContentIds = modules.flatMap(m => m.items.map(item => item.id));
                // triggerProgress(allContentIds);
              }
            }}
            className={`w-full mt-3 py-2 rounded-full border transition-all text-sm flex justify-between items-center px-4 shadow-sm 
              ${completedModules.length === modules.length ? 
                'bg-[#e2f4f1] border-[#2ca89c] text-[#2ca89c] hover:bg-white' : 
                'bg-[#406A61] border-[#ffffff] text-white hover:bg-[#6f938d]'}`}
          >
            <span className="flex items-center">
              {completedModules.length === modules.length ? 
                <Award size={18} className="mr-2" /> : 
                <Clock size={18} className="mr-2" />}
              {completedModules.length === modules.length ? 'Reset Progress' : 'Mark All as Complete'}
            </span>
            <span>
              {completedModules.length === modules.length ? <CheckCircle size={18} /> : <Circle size={18} />}
            </span>
          </button>
        </aside>

        {/* Main Content */}
        <section
          ref={contentRef}
          className="lg:w-2/3 w-full bg-white rounded-2xl shadow-md overflow-hidden self-start"
        >
          <div className="bg-gradient-to-r from-[#406A61] to-[#2ca89c] text-white p-5 relative">
            <h2 className="text-2xl font-bold mb-2 flex items-center">
              <BookOpen className="mr-2" size={24} />
              {currentModule?.title || "Loading..."}
            </h2>
            <div className="flex items-center text-xs mb-1">
              <Clock size={14} className="mr-1" /> Est. time: {formatDisplayDuration(currentModule?.duration)}
              <span className="mx-2">•</span>
              <BookOpen size={14} className="mr-1" /> {currentModule?.title === 'Final Exam' ? 'Exam' : 'Reading'}
            </div>
          </div>

          <div className="p-5">
            <div className="text-gray-800 leading-relaxed space-y-4">
              {currentModule?.title === 'Final Exam' ? (
                <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-300">
                  <h4 className="font-semibold text-[#ca8a04] mb-2 flex items-center">
                    🎓 Certification Exam
                  </h4>
                  <p>This exam will test your understanding of all previous modules. Make sure you're prepared!</p>
                </div>
              ) : (
                <>
                  {currentModule?.items?.map((item: any, idx: number) => (
                    <div key={idx} className="mb-6">
                      <div className="border-l-4 border-[#2ca89c] pl-4 py-2 mb-4 bg-[#f8fdfc] rounded-r-lg">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {item.subtitle}
                        </h3>
                      </div>
                      <div className="prose prose-lg max-w-none">
                        <ReactMarkdown
                          components={MarkdownComponents}
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeRaw]}
                        >
                          {item.body || ''}
                        </ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => {
                  const currentIndex = modules.findIndex(mod => mod.title === activeModule);
                  if (currentIndex > 0) { // Ensure not to go below index 0
                    const prevModule = modules[currentIndex - 1];
                    setActiveModule(prevModule.title);
                  }
                }}
                className={`bg-gray-100 text-gray-800 px-4 py-2 rounded-full font-medium hover:bg-gray-300 transition flex items-center ${
                  modules.findIndex(mod => mod.title === activeModule) === 0 ? 'invisible' : ''
                }`}
              >
                <ArrowLeft size={18} className="mr-1" /> Previous
              </button>
              {currentModule?.title === 'Final Exam' ? (
                <button
                  onClick={async () => {
                    const currentIndex = modules.findIndex(mod => mod.title === activeModule);
                    const currentModuleData = modules[currentIndex];

                    if (currentModuleData && currentModuleData.items) {
                        const contentIds = currentModuleData.items.map((item:any) => item.id);
                        if (contentIds.length > 0) {
                            console.log(contentIds);
                            await triggerProgress(contentIds); // Ensure progress is triggered
                        }
                    }

                    if (currentModuleData && !completedModules.includes(currentModuleData.title)) {
                      setCompletedModules(prevCompleted => [...prevCompleted, currentModuleData.title]);
                    }
                    
                    if (currentIndex < modules.length - 1) { // Ensure not to go beyond last module
                        const nextModule = modules[currentIndex + 1];
                        setActiveModule(nextModule.title);
                    } else {
                        // Optionally handle case when it's the last module and "Next" is clicked
                        // e.g., navigate to a course completion page or show a message.
                        console.log("End of modules reached.");
                    }
                    router.push(`/course-content/exam?id=${courseId}`);
                  }}
                  className="bg-[#2ca89c] text-white px-4 py-2 rounded-full font-medium hover:bg-[#247d73] transition"
                >
                  Go to Exam <ArrowRight size={18} className="ml-1" />
                </button>
              ) : (
                <button
                  onClick={async () => { // Made async
                    const currentIndex = modules.findIndex(mod => mod.title === activeModule);
                    const currentModuleData = modules[currentIndex];

                    if (currentModuleData && currentModuleData.items) {
                        const contentIds = currentModuleData.items.map((item:any) => item.id);
                        if (contentIds.length > 0) {
                            await triggerProgress(contentIds); // Ensure progress is triggered
                        }
                    }

                    if (currentModuleData && !completedModules.includes(currentModuleData.title)) {
                      setCompletedModules(prevCompleted => [...prevCompleted, currentModuleData.title]);
                    }
                    
                    if (currentIndex < modules.length - 1) { // Ensure not to go beyond last module
                        const nextModule = modules[currentIndex + 1];
                        setActiveModule(nextModule.title);
                    } else {
                        // Optionally handle case when it's the last module and "Next" is clicked
                        // e.g., navigate to a course completion page or show a message.
                        console.log("End of modules reached.");
                    }
                  }}
                  className="bg-[#406A61] text-white px-5 py-2 rounded-full font-medium hover:bg-[#6f938d] transition flex items-center"
                >
                  Next <ArrowRight size={18} className="ml-1" />
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <Chatbot initialMaterial={chatbotMaterial} />
    </div>
  );
};

export default TopicPage;