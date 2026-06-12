'use client';

import { useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import Navbar from '@/components/navbar/Navbar';

export default function SubscriptionPage() {
  const pageRef = useRef(null);
  const navRef = useRef(null);
  const router = useRouter();
  const handleSubscribe = (price: number, quantity: number) => {
    const payload = { price, quantity };

    // encode payload ke string JSON, lalu encodeURIComponent supaya aman di URL
    const encoded = encodeURIComponent(JSON.stringify(payload));

    router.push(`/payment/details?data=${encoded}`);
  };

  useEffect(() => {
    gsap.fromTo(pageRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 });
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Navbar navRef={navRef} />
      <div className="w-full h-24" />

      <div ref={pageRef} className="max-w-full mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Subscription</h1>
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 max-w-6xl mx-auto">
          {/* Plan 1 */}
          <div className="border rounded-lg shadow-sm p-6 bg-white flex flex-col">
            <h2 className="text-2xl font-bold mb-6 text-center">1 Month / 30 Days</h2>
            <div className="flex items-center mb-6 justify-center">
              <p className="font-medium text-gray-700 mr-2">Price</p>
              <p className="font-bold text-xl">: Rp 60.000,00</p>
            </div>
            <div className="mt-auto flex justify-center">
              <button 
              onClick={() => handleSubscribe(60000, 1)}
              className="px-8 py-3 bg-teal-700 text-white rounded-md hover:bg-teal-800 transition-colors">
                Subscribe
              </button>
            </div>
          </div>

          {/* Plan 2 */}
          <div className="border rounded-lg shadow-sm p-6 bg-white flex flex-col relative">
            {/* Popular badge */}
            <div className="absolute -top-4 -right-4 bg-yellow-300 text-black font-bold py-2 px-4 rounded-full transform rotate-12">
              Popular
            </div>
            <h2 className="text-2xl font-bold mb-6 text-center">3 Months / 90 Days</h2>
            <div className="flex items-center mb-2 justify-center">
              <p className="font-medium text-gray-700 mr-2">Price</p>
              <p className="font-bold text-xl">: Rp 180.000,00</p>
            </div>
            {/* <p className="text-sm text-gray-800 mb-6 text-center">45 % Cheaper per month than 1 month</p> */}
            <div className="mt-auto flex justify-center">
              <button 
              onClick={() => handleSubscribe(60000, 3)}
              className="px-8 py-3 bg-teal-700 text-white rounded-md hover:bg-teal-800 transition-colors">
                Subscribe
              </button>
            </div>
          </div>

          {/* Plan 3 */}
          <div className="border rounded-lg shadow-sm p-6 bg-white flex flex-col">
            <h2 className="text-2xl font-bold mb-6 text-center">6 Months / 180 Days</h2>
            <div className="flex items-center mb-2 justify-center">
              <p className="font-medium text-gray-700 mr-2">Price</p>
              <p className="font-bold text-xl">: Rp 360.000,00</p>
            </div>
            {/* <p className="text-sm text-gray-800 mb-6 text-center">15 % Cheaper per month than 1 month</p> */}
            <div className="mt-auto flex justify-center">
              <button 
              onClick={() => handleSubscribe(60000, 6)}
              className="px-8 py-3 bg-teal-700 text-white rounded-md hover:bg-teal-800 transition-colors">
                Subscribe
              </button>
            </div>
          </div>

          {/* Plan 4 */}
          <div className="border rounded-lg shadow-sm p-6 bg-white flex flex-col">
            <h2 className="text-2xl font-bold mb-6 text-center">12 Months / 360 Days</h2>
            <div className="flex items-center mb-2 justify-center">
              <p className="font-medium text-gray-700 mr-2">Price</p>
              <p className="font-bold text-xl">: Rp 720.000,00</p>
            </div>
            {/* <p className="text-sm text-gray-800 mb-6 text-center">15 % Cheaper per month than 1 month</p> */}
            <div className="mt-auto flex justify-center">
              <button 
              onClick={() => handleSubscribe(60000, 12)}
              className="px-8 py-3 bg-teal-700 text-white rounded-md hover:bg-teal-800 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Features & Benefits */}
        <div className="max-w-3xl mx-auto border rounded-lg shadow-sm p-8 mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Features & Benefits</h2>
          
          <div className="space-y-8">
            {/* Feature 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-2 text-green-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Unlimited Access</h3>
              <p className="text-gray-700">Get full unlimited access to all ByteForge courses.</p>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-2 text-gray-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Personalized Certificate</h3>
              <p className="text-gray-700">Get a personalized certificate for every completed course.</p>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-2 text-amber-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">Test your Knowledge</h3>
              <p className="text-gray-700">Evaluate Your Understanding of each module and get your very own certificate.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}