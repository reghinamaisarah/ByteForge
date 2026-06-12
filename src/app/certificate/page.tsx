'use client';

import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import Navbar from '@/components/navbar/Navbar';
import Link from 'next/link';
import { Download, Calendar, CheckCircle, Eye } from 'lucide-react';
import Image from 'next/image';

interface Certificate {
  id: string;
  title: string;
  thumbnail: string;
  certifiedDate: string;
  validUntil: string;
  // skills: string[];
  status?: string;
}

export default function CertificatePage() {
  const navRef = useRef(null);
  const certificatesRef = useRef(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Animasi saat komponen muncul
    gsap.fromTo(certificatesRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 });

    // Ambil data dari API
    const fetchCertificates = async () => {
      try {
        const response = await fetch('/api/certificate');
        const data = await response.json();
        setCertificates(data);
      } catch (error) {
        console.error('Failed to fetch certificates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Navbar navRef={navRef} />
      <div className="w-full h-24" />

      <div ref={certificatesRef} className="max-w-full mx-auto">
        <div className="px-10 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center mb-7">
              <div className="h-1 bg-gradient-to-r from-transparent to-teal-800 flex-grow"></div>
              <h2 className="text-3xl font-extrabold px-4 bg-teal-800 bg-clip-text text-transparent flex items-center gap-3">
                My Certificates
              </h2>
              <div className="h-1 bg-gradient-to-l from-transparent to-teal-800 flex-grow"></div>
            </div>
          </div>
        </div>

        <div className="px-4 py-2">
          <div className="max-w-6xl mx-auto">
            {loading ? (
              <p className="text-center text-gray-500">Loading certificates...</p>
            ) : certificates.length === 0 ? (
              <p className="text-center text-gray-500">No certificates available.</p>
            ) : (
              certificates.map((cert) => (
                <div key={cert.id} className="mb-12 bg-gradient-to-r from-white/70 to-teal-100/50 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/50 overflow-hidden relative">
                  <div className="absolute -top-28 -right-50 w-72 h-72 bg-teal-800 rounded-full blur-4xl opacity-10"></div>
                  <div className="absolute -bottom-36 -left-36 w-72 h-72 bg-emerald-900 rounded-full blur-3xl opacity-20"></div>
                  
                  <div className="flex flex-col md:flex-row items-start gap-6 relative z-10">
                    <div className="w-full md:w-1/3 lg:w-1/4">
                      <div className="border-2 border-white/70 rounded-md overflow-hidden shadow-md">
                        <Image  
                          src={cert.thumbnail} 
                          alt={`${cert.title} Certificate`}
                          width={320}  
                          height={180}  
                          className="w-full h-auto" 
                        />
                      </div>
                    </div>

                    <div className="w-full md:w-2/3 lg:w-3/4">
                      <div className="flex justify-between items-start mb-4">
                        <h2 className="text-2xl font-bold bg-teal-800 bg-clip-text text-transparent">{cert.title}</h2>
                        {cert.status && (
                          <span className="px-3 py-1 bg-teal-900 text-white rounded-full text-sm font-light">
                            {cert.status}
                          </span>
                        )}
                      </div>

                      <div className="mb-6">
                        <p className="text-gray-700 flex items-center gap-2 mb-2">
                          <Calendar className="text-teal-700" size={18} />
                          Certified on : <span className="font-medium text-gray-800">{cert.certifiedDate}</span>
                        </p>
                        <p className="text-gray-700 flex items-center gap-2">
                          <CheckCircle className="text-teal-700" size={18} />
                          Valid until : <span className="font-medium text-gray-800">{cert.validUntil}</span>
                        </p>
                      </div>

                      {/* <div className="mb-6">
                        <h3 className="text-base font-semibold text-gray-700 mb-2">Verified Skills</h3>
                        <div className="flex flex-wrap gap-2">
                          {cert.skills.map((skill) => (
                            <span 
                              key={skill} 
                              className="px-3 py-1 bg-gray-200 text-teal-900 rounded-full text-sm font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div> */}

                      <div className="flex flex-col sm:flex-row gap-4">
                        <Link href={`/certificate/${cert.id}`} className="flex items-center justify-center gap-2 px-4 py-3 bg-teal-800 text-white rounded-md hover:bg-teal-700 transition-colors shadow-md">
                          <Eye size={18} />
                          View Certificate
                        </Link>
                        {/* <button className="flex items-center justify-center gap-2 px-4 py-3 bg-teal-800 text-white rounded-md hover:bg-teal-700 transition-colors shadow-md">
                          <Download size={18} />
                          Download Certificate
                        </button> */}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
