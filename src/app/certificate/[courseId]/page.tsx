'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, notFound } from 'next/navigation';
import gsap from 'gsap';
import Navbar from '@/components/navbar/Navbar';
import Image from 'next/image';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';

export default function CertificatePage() {
  const { courseId } = useParams();
  const certRef = useRef(null);
  const navRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/certificate/${courseId}`);
        if (!res.ok) {
          console.error("Response not OK:", await res.text());
          return notFound();
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Fetch error:", err);
        return notFound();
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId]);

  useEffect(() => {
    if (certRef.current) {
      gsap.fromTo(
        certRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
      );
    }
  }, [data]);

  // Enhanced styled PDF generation with improved checkmarks
const generateStyledPDF = () => {
  try {
    const pdf = new jsPDF('l', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Set background color
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // Add decorative top border (teal gradient effect)
    pdf.setFillColor(13, 148, 136); // teal-800
    pdf.rect(0, 0, pageWidth, 4, 'F');
    
    // Add header background (light teal/gray)
    pdf.setFillColor(240, 253, 250); // teal-50
    pdf.rect(0, 4, pageWidth, 25, 'F');
    
    // Add ByteForge logo text in header
    pdf.setFontSize(16);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(13, 148, 136); // teal-800
    pdf.text('ByteForge', 15, 20);
    
    // Add "CERTIFICATE" text in header (right side)
    pdf.setFontSize(20);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(13, 148, 136); // teal-800
    pdf.text('CERTIFICATE', pageWidth - 80, 17, { align: 'left' });
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'bold');
    pdf.text('OF COMPLETION', pageWidth - 80, 24, { align: 'left' });
    
    // Main certificate content
    pdf.setTextColor(30, 41, 59); // slate-800
    
    // "This certificate is proudly presented to"
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'normal');
    pdf.text('This certificate is proudly presented to', pageWidth / 2, 45, { align: 'center' });
    
    // Student name
    pdf.setFontSize(28);
    pdf.setFont(undefined, 'bold');
    pdf.text(data.name || 'Student Name', pageWidth / 2, 60, { align: 'center' });
    
    // "For successfully completing"
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'normal');
    pdf.text('For successfully completing the comprehensive', pageWidth / 2, 75, { align: 'center' });
    
    // Course title
    pdf.setFontSize(20);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(13, 148, 136); // teal-800
    pdf.text(data.courseTitle || 'Course Title', pageWidth / 2, 90, { align: 'center' });
    
    // Add description box background (light background)
    pdf.setFillColor(248, 250, 252); // slate-50
    pdf.roundedRect(40, 95, pageWidth - 80, 20, 3, 3, 'F');
    
    // Add description text
    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(71, 85, 105); // slate-600
    const descriptionLines = [
      'This certification recognizes exceptional dedication, skill mastery,',
      'and successful completion of all course requirements. The recipient has',
      `demonstrated proficiency and best practices in ${data.courseTitle || 'this course'}.`
    ];
    
    let yPos = 103;
    descriptionLines.forEach(line => {
      pdf.text(line, pageWidth / 2, yPos, { align: 'center' });
      yPos += 5;
    });
    
    // Add achievement badge (circular design with enhanced checkmark)
    const badgeX = pageWidth / 2;
    const badgeY = 130;
    
    // Outer circle (gold)
    pdf.setFillColor(251, 191, 36); // yellow-400
    pdf.circle(badgeX, badgeY, 12, 'F');
    
    // Inner circle (lighter gold)
    pdf.setFillColor(254, 240, 138); // yellow-200
    pdf.circle(badgeX, badgeY, 8, 'F');
    
    // Draw enhanced checkmark manually (centered in badge)
    pdf.setDrawColor(146, 64, 14); // yellow-800
    pdf.setLineWidth(1.5);
    pdf.setLineCap('round');
    pdf.setLineJoin('round');
    
    // Enhanced checkmark path - properly centered
    const checkSize = 3;
    
    // Center the checkmark in the badge
    // First stroke of checkmark (short diagonal down-right)
    pdf.line(badgeX - checkSize, badgeY - 0.5, badgeX - 0.5, badgeY + checkSize/2);
    // Second stroke of checkmark (longer diagonal up-right)
    pdf.line(badgeX - 0.5, badgeY + checkSize/2, badgeX + checkSize, badgeY - checkSize/2);
    
    // Signature line
    const signatureY = 155;
    pdf.setDrawColor(148, 163, 184); // slate-400
    pdf.setLineWidth(0.5);
    pdf.line(pageWidth / 2 - 30, signatureY, pageWidth / 2 + 30, signatureY);
    
    // Instructor info
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(30, 41, 59); // slate-800
    pdf.text(data.lecturer || 'Course Instructor', pageWidth / 2, signatureY + 8, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(71, 85, 105); // slate-600
    pdf.text('ByteForge Academy', pageWidth / 2, signatureY + 15, { align: 'center' });
    
    // Footer section with border
    const footerY = pageHeight - 35;
    pdf.setDrawColor(226, 232, 240); // slate-200
    pdf.setLineWidth(0.5);
    pdf.line(20, footerY, pageWidth - 20, footerY);
    
    // Footer content
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(30, 41, 59); // slate-800
    
    // Left side - Certified date
    pdf.text('Certified on', 30, footerY + 8);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(13, 148, 136); // teal-800
    pdf.text(data.quizAttemptedAt || 'Date', 30, footerY + 15);
    
    // Center - Enhanced Verified badge
    const centerX = pageWidth / 2;
    const badgeWidth = 50;
    const badgeHeight = 12;
    
    // Background for verified badge
    pdf.setFillColor(240, 253, 250); // teal-50
    pdf.roundedRect(centerX - badgeWidth/2, footerY + 5, badgeWidth, badgeHeight, 2, 2, 'F');
    
    // Draw enhanced checkmark for verified badge (centered)
    pdf.setDrawColor(13, 148, 136); // teal-800
    pdf.setLineWidth(1);
    pdf.setLineCap('round');
    pdf.setLineJoin('round');
    
    const verifiedCheckX = centerX - 15; // Adjusted to center the checkmark
    const verifiedCheckY = footerY + 11;
    const smallCheckSize = 1.5;
    
    // Enhanced small checkmark - properly centered
    // First stroke (short diagonal down-right)
    pdf.line(
      verifiedCheckX - smallCheckSize, 
      verifiedCheckY - 0.5, 
      verifiedCheckX, 
      verifiedCheckY + smallCheckSize/2
    );
    // Second stroke (longer diagonal up-right)  
    pdf.line(
      verifiedCheckX, 
      verifiedCheckY + smallCheckSize/2, 
      verifiedCheckX + smallCheckSize * 1.5, 
      verifiedCheckY - smallCheckSize/2
    );
    
    // Verified text
    pdf.setFontSize(9);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(13, 148, 136); // teal-800
    pdf.text('Verified Certificate', centerX - 8, footerY + 12);
    
    // Right side - Valid until
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(30, 41, 59); // slate-800
    pdf.text('Valid until', pageWidth - 50, footerY + 8);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(13, 148, 136); // teal-800
    pdf.text(data.quizAttemptedAtPlus5Years || 'Date', pageWidth - 50, footerY + 15);
    
    // Add decorative bottom border (yellow gradient effect)
    pdf.setFillColor(217, 119, 6); // yellow-600
    pdf.rect(0, pageHeight - 4, pageWidth, 4, 'F');
    
    const fileName = `${(data.courseTitle || 'Course').replace(/[^a-zA-Z0-9]/g, '_')}_Certificate_${(data.name || 'Student').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    pdf.save(fileName);
    
    return true;
  } catch (error) {
    console.error('Styled PDF generation failed:', error);
    return false;
  }
};

  // Enhanced PDF generation function with better error handling
  const handleDownloadPDF = async () => {
    if (!certRef.current || !data) {
      alert('Certificate not ready. Please wait for the page to fully load.');
      return;
    }
    
    setIsGenerating(true);

    try {
      console.log('Starting PDF generation...');
      const certificateElement = certRef.current;
      
      // Step 1: Check if html2canvas is available
      if (typeof html2canvas === 'undefined') {
        console.error('html2canvas not available, using styled fallback');
        if (generateStyledPDF()) {
          console.log('Styled fallback PDF generated successfully');
          return;
        } else {
          throw new Error('Both html2canvas and fallback PDF generation failed');
        }
      }

      // Step 2: Wait for fonts to load
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
        console.log('Fonts loaded');
      }

      // Step 3: Wait for images with a shorter timeout
      const images = certificateElement.querySelectorAll('img');
      console.log(`Found ${images.length} images`);
      
      const imagePromises = Array.from(images).map((img, index) => {
        return new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            console.log(`Image ${index} already loaded`);
            resolve(true);
          } else {
            console.log(`Waiting for image ${index} to load`);
            const timeout = setTimeout(() => {
              console.log(`Image ${index} load timeout`);
              resolve(false);
            }, 2000);
            
            img.onload = () => {
              clearTimeout(timeout);
              console.log(`Image ${index} loaded successfully`);
              resolve(true);
            };
            img.onerror = () => {
              clearTimeout(timeout);
              console.log(`Image ${index} failed to load`);
              resolve(false);
            };
          }
        });
      });

      await Promise.all(imagePromises);

      // Step 4: Create canvas with minimal options first
      console.log('Creating canvas...');
      let canvas;
      
      try {
        // Try with basic options first
        canvas = await html2canvas(certificateElement, {
          scale: 2, // Increased scale for better quality
          logging: true,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          removeContainer: true,
          imageTimeout: 0,
          foreignObjectRendering: false
        });
        console.log('Canvas created successfully');
      } catch (canvasError) {
        console.error('Canvas creation failed:', canvasError);
        console.log('Trying with fallback settings...');
        
        // Try with even more basic settings
        try {
          canvas = await html2canvas(certificateElement, {
            scale: 1,
            logging: false,
            backgroundColor: '#ffffff',
            useCORS: false,
            allowTaint: true
          });
          console.log('Canvas created with fallback settings');
        } catch (fallbackError) {
          console.error('Fallback canvas creation failed:', fallbackError);
          console.log('Using styled PDF generation...');
          if (generateStyledPDF()) {
            return;
          } else {
            throw new Error('All PDF generation methods failed');
          }
        }
      }
      
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Invalid canvas generated');
      }

      // Step 5: Create PDF
      console.log('Creating PDF...');
      const imgData = canvas.toDataURL('image/png', 0.95);
      
      if (!imgData || imgData === 'data:,') {
        throw new Error('Failed to convert canvas to image');
      }

      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const canvasAspectRatio = canvas.height / canvas.width;
      const pdfAspectRatio = pdfHeight / pdfWidth;
      
      let imgWidth, imgHeight, xOffset, yOffset;
      
      if (canvasAspectRatio > pdfAspectRatio) {
        imgHeight = pdfHeight;
        imgWidth = imgHeight / canvasAspectRatio;
        xOffset = (pdfWidth - imgWidth) / 2;
        yOffset = 0;
      } else {
        imgWidth = pdfWidth;
        imgHeight = imgWidth * canvasAspectRatio;
        xOffset = 0;
        yOffset = (pdfHeight - imgHeight) / 2;
      }
      
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, imgWidth, imgHeight);
      
      const courseName = (data.courseTitle || 'Course').replace(/[^a-zA-Z0-9]/g, '_');
      const userName = (data.name || 'Student').replace(/[^a-zA-Z0-9]/g, '_');
      const fileName = `${courseName}_Certificate_${userName}.pdf`;
      
      pdf.save(fileName);
      console.log('PDF saved successfully');
      
    } catch (error) {
      console.error('PDF Generation Error Details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      // Try the styled fallback one more time
      console.log('Attempting final styled fallback...');
      if (!generateStyledPDF()) {
        let errorMessage = 'Unable to generate PDF. ';
        
        if (error.message.includes('canvas')) {
          errorMessage += 'There was an issue capturing the certificate design. Try refreshing the page.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage += 'Network issue detected. Please check your connection.';
        } else if (error.message.includes('memory') || error.message.includes('quota')) {
          errorMessage += 'Browser memory limit reached. Try closing other tabs.';
        } else {
          errorMessage += `Error: ${error.message}. Please try again or use print to save as PDF.`;
        }
        
        alert(errorMessage);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  if (!data && !loading) return notFound();

  return (
    <div className="min-h-screen">
      <Navbar navRef={navRef} />
      
      <div className="max-w-5xl mx-auto py-30 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold mb-6 text-center text-slate-800">{data.courseTitle} Certificate</h1>
        
        {/* Certificate Card */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-xl border-2 border-gray-200" ref={certRef}>
          {/* Decorative Top Border */}
          <div className="h-4 bg-gradient-to-r from-teal-800 via-teal-500 to-teal-800 relative">
            <div className="absolute inset-0 opacity-30">
              <svg width="100%" height="16" viewBox="0 0 400 16" className="w-full h-full">
                <pattern id="decorative-pattern" x="0" y="0" width="40" height="16" patternUnits="userSpaceOnUse">
                  <path d="M0,8 Q10,0 20,8 T40,8" stroke="rgba(255,255,255,0.5)" strokeWidth="1" fill="none"/>
                </pattern>
                <rect width="100%" height="100%" fill="url(#decorative-pattern)"/>
              </svg>
            </div>
          </div>
          
          {/* Certificate Header */}
          <div className="bg-gradient-to-r from-teal-50 to-slate-100 px-8 py-6 relative">
            {/* Background Decoration */}
            <div className="absolute inset-0 opacity-10">
              <svg width="100%" height="100%" viewBox="0 0 800 120" className="w-full h-full">
                <path d="M0,60 Q200,10 400,60 T800,60" stroke="url(#gradient1)" strokeWidth="2" fill="none"/>
                <path d="M0,30 Q200,80 400,30 T800,30" stroke="url(#gradient2)" strokeWidth="2" fill="none"/>
                <defs>
                  <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0d9488"/>
                    <stop offset="100%" stopColor="#14b8a6"/>
                  </linearGradient>
                  <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fbbf24"/>
                    <stop offset="100%" stopColor="#f59e0b"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            
            <div className="flex justify-between items-center relative z-10">
                <span className="text-2xl font-bold text-teal-800">ByteForge</span>
              <div className="text-right">
                <h2 className="text-2xl font-bold text-teal-800">CERTIFICATE</h2>
                <p className="text-sm text-teal-700 font-medium">OF COMPLETION</p>
              </div>
            </div>
          </div>
          
          {/* Certificate Body */}
          <div className="px-8 py-8 bg-white relative">
            <div className="text-center">
              <p className="text-base text-slate-700 mb-3">This certificate is proudly presented to</p>
              <h1 className="text-4xl font-bold text-slate-800 mb-4 tracking-tight">{data.name}</h1>
              
              <div className="max-w-2xl mx-auto">
                <p className="text-base text-slate-700 mb-2">For successfully completing the comprehensive</p>
                <h3 className="text-2xl font-bold text-teal-800 mb-4">{data.courseTitle}</h3>
                
                <div className="bg-gradient-to-r from-teal-50 to-slate-50 p-5 rounded-xl border-l-4 border-teal-500 mb-6">
                  <p className="text-slate-700 text-sm leading-relaxed">
                    This certification recognizes exceptional dedication, skill mastery, and successful completion of all course requirements. The recipient has demonstrated proficiency and best practices in {data.courseTitle}.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Achievement Badge */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg border-4 border-yellow-300">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-yellow-800" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm4.905 5.212a.75.75 0 00-1.061-1.06L8.56 9.37 7.97 8.78a.75.75 0 00-1.061 1.06l1.237 1.238a.75.75 0 001.061 0l3.965-3.965z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="absolute -inset-3 bg-gradient-to-r from-teal-200 to-teal-300 rounded-full -z-10 blur-lg opacity-20"></div>
              </div>
            </div>
            
            {/* Certificate Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
              <div className="text-center">
                <p className="text-slate-800 text-xs">Certified on</p>
                <p className="font-bold text-teal-800 text-sm">{data.quizAttemptedAt}</p>
              </div>
              <div className="text-center">
                <div className="flex items-center px-3 py-2 bg-gradient-to-r from-teal-100 to-teal-50 rounded-lg border border-teal-200">
                  <svg className="w-4 h-4 text-teal-800 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-teal-800 font-medium text-xs">Verified Certificate</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-slate-800 text-xs">Valid until</p>
                <p className="font-bold text-teal-800 text-sm">{data.quizAttemptedAtPlus5Years}</p>
              </div>
            </div>
          </div>
          
          {/* Decorative Bottom Border */}
          <div className="h-4 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600 relative">
            <div className="absolute inset-0 opacity-30">
              <svg width="100%" height="16" viewBox="0 0 400 16" className="w-full h-full">
                <pattern id="bottom-pattern" x="0" y="0" width="40" height="16" patternUnits="userSpaceOnUse">
                  <circle cx="20" cy="8" r="2" fill="rgba(255,255,255,0.6)"/>
                  <circle cx="10" cy="8" r="1" fill="rgba(255,255,255,0.4)"/>
                  <circle cx="30" cy="8" r="1" fill="rgba(255,255,255,0.4)"/>
                </pattern>
                <rect width="100%" height="100%" fill="url(#bottom-pattern)"/>
              </svg>
            </div>
          </div>
        </div>
        
        {/* Action Button - Single Download PDF Button */}
        <div className="mt-8 flex justify-center">
          <button 
            className="bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white px-8 py-4 rounded-xl shadow-lg font-semibold transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center space-x-3 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
            onClick={handleDownloadPDF}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Download Certificate PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}