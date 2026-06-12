'use client';

import { forwardRef, useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, UserCircle } from 'lucide-react';
import { ModalWrapper, ModalWrapperHandle } from '../ui/ModalWrapper';
import { useRouter } from 'next/navigation';
import { signupSchema } from '@/lib/schema';
import { z } from 'zod';
import { toast } from 'sonner';

type SignupInput = z.infer<typeof signupSchema>;

export interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  switchToLogin: () => void;
}

export const RegisterModal = forwardRef<ModalWrapperHandle, RegisterModalProps>(
  ({ isOpen, onClose, switchToLogin }, ref) => {
    const [form, setForm] = useState<SignupInput>({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [pending, setPending] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof SignupInput, string>>>({});
    const [callbackUrl, setCallbackUrl] = useState("/profile");
    const router = useRouter();

    useEffect(() => {
      if (typeof window !== "undefined") {
        setCallbackUrl(`${window.location.origin}/profile`);
      }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setPending(true);
      setError(null);
      setFieldErrors({});

      const result = signupSchema.safeParse(form);

      if (!result.success) {
        const formatted = result.error.flatten().fieldErrors;
        const fieldErr: Partial<Record<keyof SignupInput, string>> = {};

        Object.entries(formatted).forEach(([key, value]) => {
          fieldErr[key as keyof SignupInput] = value?.[0] || "";
        });

        setFieldErrors(fieldErr);
        setPending(false);
        return;
      }

      try {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });

        const data = await res.json();

        if (res.ok) {
          toast.success(data.message);
          setForm({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
          });
          router.push(`/auth/verification?email=${encodeURIComponent(form.email)}`);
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
      <ModalWrapper ref={ref} isOpen={isOpen} onClose={onClose}>
        <form
          onSubmit={handleSubmit}
          className="relative bg-gradient-to-br from-gray-100/50 to-emerald-100/25 backdrop-blur-3xl p-8 rounded-3xl w-full shadow-xl"
        >
          <div className="mb-8">
            <h2 className="text-4xl font-bold mb-2">Register Account</h2>
            <p className="text-gray-700">
              👋 Hello,<br />
              Get started with ByteForge!
            </p>
          </div>

          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <UserCircle className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="block w-full pl-12 pr-4 py-4 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
            </div>
          </div>

          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="email"
                placeholder="Enter Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="block w-full pl-12 pr-4 py-4 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>
          </div>

          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                className="block w-full pl-12 pr-12 py-4 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
              <button
                type="button"
                className="absolute inset-y-0 right-0 mr-4 flex items-center cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
              </button>
            </div>
          </div>

          <div className="mb-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
                className="block w-full pl-12 pr-12 py-4 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {fieldErrors.confirmPassword && <p className="text-red-500 text-xs mt-1">{fieldErrors.confirmPassword}</p>}
              <button
                type="button"
                className="absolute inset-y-0 right-0 mr-4 flex items-center cursor-pointer"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
              </button>
            </div>
          </div>

          {error && <div className="text-sm text-red-600 text-center mb-4">{error}</div>}

          <button
            type="submit"
            disabled={pending}
            className="w-full py-4 bg-emerald-400 hover:bg-emerald-500 transition text-white rounded-xl font-medium mb-6 cursor-pointer disabled:opacity-50"
          >
            {pending ? 'Creating Account...' : 'Create Account'}
          </button>

          <div className="text-center mb-4">
            <p className="text-gray-700">
              Already have an account?{' '}
              <button
                type="button"
                className="text-blue-900 font-bold hover:underline cursor-pointer"
                onClick={switchToLogin}
              >
                Sign In!
              </button>
            </p>
          </div>

          <div className="text-center text-sm text-gray-600 mb-4">
            By continuing you indicate that you've read and agreed to the Terms of Use
          </div>
        </form>
      </ModalWrapper>
    );
  }
);

RegisterModal.displayName = "RegisterModal";