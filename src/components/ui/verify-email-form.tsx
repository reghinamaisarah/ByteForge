"use client"
import { newVerification } from "@/action/new-verification";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { EmailTemplateVerification } from "../email/email-verification";

const VerifyEmailForm = () => {
  const [error, setError] = useState<string | undefined>(undefined);
  const [success, setSuccess] = useState<string | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);
  const SearchParams = useSearchParams();
  const token = SearchParams.get("token");
  const router = useRouter();

  const onSubmit = useCallback(() => {
    if (success || error) {
      return;
    }
    if (!token) {
      setError("No token provided");
      return;
    }
    newVerification(token)
      .then((data) => {
        if (data.success) {
          setSuccess(data.success);
          setTimeout(() => {
            router.push("/");
          }, 2000);
        } else {
          setError(data.error);
        }
      })
      .catch((error) => {
        console.error(error);
        setError("An unexpected error occurred. Please try again later.");
      });
  }, [token, success, error]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (token && isClient) {
      onSubmit();
    }
  }, [token, isClient]);

  const confirmationLink =
    isClient && token ? `${window.location.origin}/verify-email?token=${token}` : "";

  return (
    <div className="flex items-center justify-center min-h-screen bg-emerald-50 px-4">
      <div className="bg-white shadow-xl rounded-3xl p-8 max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-emerald-600 mb-4">Email Verification</h2>

        {success && (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl px-4 py-3">
            {success}
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-800 rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {!success && !error && (
          <>
            {token && (
              <EmailTemplateVerification confirmationLink={confirmationLink} />
            )}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-gray-700 text-sm">Verifying your email...</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailForm;
