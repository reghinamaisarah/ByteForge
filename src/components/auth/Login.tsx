'use client';

import { forwardRef, useEffect, useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { ModalWrapper, ModalWrapperHandle } from "../ui/ModalWrapper";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession, getSession } from "next-auth/react";
import { toast } from "sonner";
import { FcGoogle } from "react-icons/fc";

export interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  switchToRegister: () => void;
}

export const LoginModal = forwardRef<ModalWrapperHandle, LoginModalProps>(
  ({ isOpen, onClose, switchToRegister }, ref) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [callbackUrl, setCallbackUrl] = useState("/");
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  // Set callback URL safely
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCallbackUrl(`${window.location.origin}/`);
    }
  }, []);

  // Enhanced error handling for both URL parameters and NextAuth callbacks
  useEffect(() => {
    // Function to extract and display errors
    const handleErrors = () => {
      // Check URL parameters first
      const urlParams = new URLSearchParams(window.location.search);
      const errorParam = urlParams.get("error");
      
      if (errorParam) {
        const decodedError = decodeURIComponent(errorParam);
        console.log("Error from URL parameter:", decodedError);
        
        // Map specific errors to user-friendly messages
        if (errorParam === "Callback") {
          setError("Email already registered. Sign in with email and password");
        } else if (decodedError.includes("registered with password")) {
          setError("This email is registered with password. Please sign in with email and password.");
        } else if (decodedError.includes("registered with Google")) {
          setError("This email is registered with Google. Please sign in with Google.");
        } else if (decodedError.includes("Email not verified")) {
          setError("Email not verified. Please verify your email first.");
        } else {
          setError(decodedError);
        }
        
        // Clean URL after displaying error
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
        return;
      }

      // Check for NextAuth callback errors in session
      if (searchParams.get('error')) {
        const callbackError = searchParams.get('error');
        if (callbackError) {
          const decodedCallbackError = decodeURIComponent(callbackError);
          console.log("Error from NextAuth callback:", decodedCallbackError);
          
          if (decodedCallbackError.includes("registered with password")) {
            setError("This email is registered with password. Please sign in with email and password.");
          } else if (decodedCallbackError.includes("registered with Google")) {
            setError("This email is registered with Google. Please sign in with Google.");
          } else if (decodedCallbackError.includes("Email not verified")) {
            setError("Email not verified. Please verify your email first.");
          } else {
            setError(decodedCallbackError);
          }
        }
      }
    };

    // Only handle errors when modal is open
    if (isOpen) {
      handleErrors();
    }
  }, [isOpen, searchParams]);

  // Listen for URL changes to catch callback errors
  useEffect(() => {
    const handlePopState = () => {
      if (isOpen) {
        const urlParams = new URLSearchParams(window.location.search);
        const errorParam = urlParams.get("error");
        
        if (errorParam) {
          const decodedError = decodeURIComponent(errorParam);
          
          if (decodedError.includes("registered with password")) {
            setError("This email is registered with password. Please sign in with email and password.");
          } else if (decodedError.includes("registered with Google")) {
            setError("This email is registered with Google. Please sign in with Google.");
          } else if (decodedError.includes("Email not verified")) {
            setError("Email not verified. Please verify your email first.");
          } else {
            setError(decodedError);
          }
          
          // Clean URL
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isOpen]);

  // Reset error ketika modal dibuka/tutup
  useEffect(() => {
    if (!isOpen) {
      setError('');
      setSuccess('');
    }
  }, [isOpen]);

  // Cek status verifikasi pengguna dan mengarahkan ke halaman yang sesuai
  const checkVerificationStatus = async () => {
    try {
      const response = await fetch('/api/user/verified');
      if (!response.ok) {
        throw new Error('Failed to check verification status');
      }
      
      const data = await response.json();
      
      // Redirect berdasarkan status verifikasi
      if (data.isVerified) {
        router.push('/'); // Landing page
      } else {
        router.push('/settings'); // Settings page untuk verifikasi
      }
    } catch (error) {
      console.error('Error checking verification status:', error);
      // Default redirect ke settings jika terjadi error
      router.push('/settings');
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    setSuccess('');

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password
    });

    if (res?.error) {
      if (res.error === "Email not verified") {
        setError("Email not verified. Please verify your email first.");
        setTimeout(() => {
          router.push("/auth/resend-verification");
        }, 1500);
      } else if (res.error.includes("registered with Google")) {
        setError("This email is registered with Google. Please sign in with Google.");
      } else {
        setError(res.error === "CredentialsSignin" ? "Incorrect email or password" : res.error);
      }
      setLoading(false);
      return;
    }

    if (res?.ok) {
      setSuccess("Login successful!");
      toast.success("Login successful");
      
      const session = await getSession();

      if (session?.user?.role === "ADMIN") {
        router.push("/course-management");
      } else {
        // Cek status verifikasi setelah login berhasil
        await checkVerificationStatus();
      }
      
      // Reset form
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setRememberMe(false);
      onClose(); // close modal setelah login
    } else {
      setError("Something went wrong");
    }

    setLoading(false);
  };

  const handleProvider = async (
    event: React.MouseEvent<HTMLButtonElement>,
    value: "github" | "google"
  ) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Set custom callback URL to catch errors on the same page
      const result = await signIn(value, { 
        callbackUrl: "/",
        redirect: false
      });
      
      // If there's an error in the result, handle it immediately
      if (result?.error) {
        console.log("Provider sign in error:", result.error);
        
        if (result.error.includes("registered with password")) {
          setError("This email is registered with password. Please sign in with email and password.");
        } else if (result.error.includes("registered with Google")) {
          setError("This email is registered with Google. Please sign in with Google.");
        } else if (result.error.includes("Email not verified")) {
          setError("Email not verified. Please verify your email first.");
        } else {
          setError("Something went wrong with social login");
        }
        setLoading(false);
        return;
      }
      
      // If sign in was successful, redirect
      if (result?.ok) {
        router.push("/");
      }
      
    } catch (error: any) {
      console.error("Provider sign in error:", error);
      setError("Something went wrong with social login");
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <ModalWrapper ref={ref} isOpen={isOpen} onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        className="relative bg-gradient-to-br from-gray-100/50 to-emerald-100/25 backdrop-blur-3xl p-8 rounded-3xl w-full max-w-md shadow-xl"
      >
        <div className="mb-8">
          <h2 className="text-4xl font-bold mb-2">Log In</h2>
          <p className="text-gray-700">
            🎉 Welcome back,<br />
            You have been missed!
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="w-full bg-red-500 text-white p-3 rounded-md mb-4 text-center text-sm">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="w-full bg-green-500 text-white p-3 rounded-md mb-4 text-center text-sm">
            {success}
          </div>
        )}

        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              disabled={loading}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="block w-full pl-12 pr-4 py-4 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              disabled={loading}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block w-full pl-12 pr-12 py-4 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 mr-4 flex items-center cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center mb-8">
          <label className="flex items-center cursor-pointer">
            <div className="relative inline-block w-10 mr-2 align-middle select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="sr-only"
              />
              <div
                className={`block w-10 h-6 rounded-full transition ${rememberMe ? 'bg-emerald-500' : 'bg-gray-300'}`}
              ></div>
              <div
                className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition transform ${
                  rememberMe ? 'translate-x-4' : ''
                }`}
              ></div>
            </div>
            <span className="text-sm text-gray-700">Remember me</span>
          </label>
          <a href="/auth/reset-password" className="text-sm text-red-500 hover:underline">
            Recover Password
          </a>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-emerald-400 hover:bg-emerald-500 transition text-white rounded-xl font-medium mb-6 cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Log In'}
        </button>
        
        <button
          type="button"
          disabled={loading}
          onClick={(e) => {
            if (!loading) handleProvider(e, "google");
          }}
          className="flex items-center justify-center gap-3 w-full py-3 sm:py-4 px-4 bg-white border border-gray-300 rounded-xl shadow-sm hover:bg-gray-100 transition disabled:opacity-50"
        >
          <FcGoogle className="w-6 h-6" />
          <span className="text-gray-700 font-medium text-sm sm:text-base">
            Continue with Google
          </span>
        </button>
        
        <div className="text-center text-gray-700 mt-4">
          <p>Don&apos;t have an account?</p>
          <button
            type="button"
            className="text-blue-900 font-bold hover:underline cursor-pointer"
            onClick={switchToRegister}
          >
            Sign Up!
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
});

LoginModal.displayName = "LoginModal";