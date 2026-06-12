'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

export default function TimeTracker() {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const secondsRef = useRef(0);
  const lastSentRef = useRef(0); // Untuk cooldown 5 detik
  const searchParams = useSearchParams();

  const courseId = searchParams.get('id')

  if(courseId) {
    const fetchUser = async () => {
      const res = await fetch(`/api/user/courses/${courseId}/track`, {
        method: 'PUT'
      });
      if (!res.ok) throw new Error('Failed to fetch track user course');
    }
    fetchUser();
  }

  const sendTimeToServer = (timeInSeconds: number) => {
    if (timeInSeconds === 0) return;

    const now = Date.now();
    const cooldown = 3 * 1000; // 3 detik

    // Jika belum lewat 5 detik sejak pengiriman terakhir, jangan kirim
    if (now - lastSentRef.current < cooldown) {
      console.log('Cooldown aktif, data tidak dikirim.');
      return;
    }

    lastSentRef.current = now;

    const url = '/api/user/time-track/minutes';
    const data = JSON.stringify({ minutes: Math.floor(timeInSeconds / 60) });
    const blob = new Blob([data], { type: 'application/json' });
    navigator.sendBeacon(url, blob);
    console.log('Data sent:', data);
  };

  const startTimer = () => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      secondsRef.current += 1;
    }, 1000);
  };

  const stopTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    const handleFocus = () => startTimer();
    const handleBlur = () => {
      stopTimer();
      sendTimeToServer(secondsRef.current);
      secondsRef.current = 0;
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    if (document.hasFocus()) startTimer();

    return () => {
      stopTimer();
      sendTimeToServer(secondsRef.current);
    };
  }, []);

  return null;
}
