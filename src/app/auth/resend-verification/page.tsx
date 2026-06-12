"use client";
import { emailSchema } from "@/lib/schema";
import { useState } from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  const visiblePart = user.slice(0, 3);
  const maskedPart = "*".repeat(user.length - 3);
  return `${visiblePart}${maskedPart}@${domain}`;
}

type EmailInput = z.infer<typeof emailSchema>;

export default function ResendVerification() {
  const [form, setForm] = useState<EmailInput>({
    email: "",
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof EmailInput, string>>>({});
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    const result = emailSchema.safeParse(form);

    if (!result.success) {
      const formatted = result.error.flatten().fieldErrors;
      const fieldErr: Partial<Record<keyof EmailInput, string>> = {};

      Object.entries(formatted).forEach(([key, value]) => {
        fieldErr[key as keyof EmailInput] = value?.[0] || "";
      });

      setFieldErrors(fieldErr);
      setPending(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        alert(data.message); // ganti toast.success jadi alert biasa
        router.push("/auth/verification-link");
      } else {
        setError(data.message || "An unexpected error occurred");
      }
    } catch (err) {
      setError("Something went wrong!");
    } finally {
      setPending(false);
    }
  };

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
            <img 
              src="/mail-icon.svg" 
              alt="Mail Icon" 
              className="w-20 h-20 md:w-28 lg:w-24 md:h-28 lg:h-24"
            />
          </div>
          
          <div className="text-center">
            <h1 className="heading text-black text-3xl md:text-4xl lg:text-4xl font-semibold mb-4">
              Resend Verification
            </h1>
            <p className="subheading text-black text-base md:text-lg lg:text-lg mb-6 leading-relaxed">
              Please enter your email to continue.
            </p>
            
            <div className="space-y-6">
              {/* Email Input */}
              <div className="text-left">
                <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  disabled={pending}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    fieldErrors.email ? 'border-red-500' : 'border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ${
                    pending ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="space-y-3">
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={pending}
                  className={`w-full px-8 py-3 rounded-2xl text-base font-semibold transition-colors duration-300 ${
                    pending 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  } text-white`}
                >
                  {pending ? 'Processing...' : 'Continue'}
                </button>
                
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  disabled={pending}
                  className={`w-full px-8 py-3 rounded-2xl text-base font-semibold transition-colors duration-300 ${
                    pending 
                      ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
                      : 'bg-white hover:bg-gray-50 text-black border border-gray-300'
                  }`}
                >
                  Back to Landing Page
                </button>
              </div>
            </div>
            
            <style jsx>{`
              @media (max-width: 900px) {
                h1.heading {
                  font-size: 2.5rem; 
                }
                p.subheading {
                  font-size: 1.125rem; 
                }
              }
              @media (max-width: 600px) {
                h1.heading {
                  font-size: 2rem; 
                }
                p.subheading {
                  font-size: 1rem; 
                }
              }
              @media (max-width: 440px) {
                h1.heading {
                  font-size: 1.875rem; 
                }
                p.subheading {
                  font-size: 0.875rem; 
                }
              }
              @media (max-width: 350px) {
                h1.heading {
                  font-size: 1.5rem; 
                }
                p.subheading {
                  font-size: 0.75rem; 
                }
              }
            `}</style>
          </div>
        </div>
      </main>
    </div>
  );
}