"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GoAlert } from "react-icons/go";
import { z } from "zod";
import { emailSchema } from "@/lib/schema";
import Link from "next/link";

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  const visiblePart = user.slice(0, 3);
  const maskedPart = "*".repeat(user.length - 3);
  return `${visiblePart}${maskedPart}@${domain}`;
}

type EmailInput = z.infer<typeof emailSchema>;

// Mail icon using the actual SVG file
function MailIcon({ className }: { className?: string }) {
  return (
    <img 
      src="/mail-icon.svg" 
      alt="Mail Icon" 
      className={className}
    />
  );
}

// Inline Button Component
function ButtonComponent({ 
  onClick, 
  color, 
  placeholder, 
  name 
}: { 
  onClick: () => void; 
  color: string; 
  placeholder: string; 
  name: string; 
}) {
  const baseClasses = "px-8 py-3 rounded-2xl font-semibold transition-colors duration-300";
  const colorClasses = color === "white" 
    ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
    : "bg-emerald-600 hover:bg-emerald-700 text-white";
  
  return (
    <button 
      onClick={onClick}
      className={`${baseClasses} ${colorClasses}`}
      title={placeholder}
    >
      {name}
    </button>
  );
}

// Inline GrupBunga SVG Component
function GrupBunga({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g opacity="0.3">
        <circle cx="50" cy="50" r="20" fill="#4ade80"/>
        <circle cx="70" cy="40" r="15" fill="#22c55e"/>
        <circle cx="40" cy="70" r="18" fill="#16a34a"/>
        <circle cx="150" cy="100" r="22" fill="#4ade80"/>
        <circle cx="130" cy="120" r="16" fill="#22c55e"/>
        <circle cx="170" cy="120" r="14" fill="#16a34a"/>
        <circle cx="100" cy="150" r="19" fill="#4ade80"/>
        <circle cx="80" cy="170" r="17" fill="#22c55e"/>
        <circle cx="120" cy="170" r="15" fill="#16a34a"/>
      </g>
    </svg>
  );
}

function VerificationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("example@gmail.com");
  const [form, setForm] = useState<EmailInput>({
    email: "",
  });

  // Mengambil email dari URL parameter
  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
      // Juga set email dalam form untuk keperluan resend
      setForm({ email: emailParam });
    }
  }, [searchParams]);

  return (
    <div className="relative flex flex-col">
      {/* Background garis-garis putih */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <svg
          viewBox="0 0 1440 913"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          fill="none" 
          className="w-full h-full"
        >
          <path
            d="M529.613 1484.94L904.246 -78.8793L1621.49 1039.98L-26.8979 54.609L332.025 1453.37L733.244 -148.494L979.173 1351.45L1846.27 -148.494L2049.29 1039.98L1059.54 506.029L2349 442.873L1717.56 1179.93L2167.12 -78.8793L1246.85 1275.38L1353.81 -78.8793L-326 995.486V334.504L904.246 1128.97L203.32 -78.8793L481.878 1243.09"
            stroke="white"
            strokeOpacity="0.03"
            strokeWidth="5"
          />
        </svg>
      </div>

      {/* Main Content */}
      <main className="relative w-full z-10 min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">
        <div className="w-full max-w-lg bg-white bg-opacity-60 backdrop-blur-md rounded-2xl shadow-lg p-8 text-center">
          {/* Mail Icon */}
          <div className="flex justify-center items-center mb-6">
            <MailIcon className="w-20 h-20 md:w-28 lg:w-24 md:h-28 lg:h-24" />
          </div>
          
          <div className="text-center">
            <h1 className="text-black text-3xl md:text-4xl lg:text-4xl font-semibold mb-4">
              Verification Email Sent
            </h1>
            <p className="text-black text-base md:text-lg lg:text-lg mb-6 leading-relaxed">
              Please check your inbox to continue.
            </p>
            
            <div className="space-y-6">
              <div className="text-black">
                We've sent a verification link to: <br />
                <strong>{maskEmail(email)}</strong> <br />
                Click the link in your email to verify your account
                <br /><br />
                If you don't see the email within a few minutes, please check your <strong>Spam</strong> or <strong>All Mail</strong> folders — sometimes it might get filtered.
              </div>

              <div className="text-black">
                Didn't receive the email?{" "}                   
                <Link href="resend-verification">
                  <span className="text-[#B02020] underline">Resend Link</span>
                </Link>
              </div>

              {/* Button */}
              <div className="space-y-3">
                <ButtonComponent
                  onClick={() => router.push("/")}
                  color="white"
                  placeholder="Back to Landing Page"
                  name="Back to Landing Page"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function VerificationLoading() {
    return (
      <div className="min-h-screen px-8 py-32 flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="text-center">
          <h1 className="text-4xl lg:text-7xl text-emerald-600 font-bold">
            Loading...
          </h1>
        </div>
      </div>
    );
}

export default function Verification() {
  return (
    <Suspense fallback={<VerificationLoading />}>
      <VerificationContent />
    </Suspense>
  );
}