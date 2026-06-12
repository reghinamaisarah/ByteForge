// app/(auth)/reset-password/page.tsx
import React from "react";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import { prisma } from "@/prisma";

interface ResetPasswordPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

const ResetPasswordPage = async ({ searchParams }: ResetPasswordPageProps) => {
  const token = await searchParams.token as string | undefined;

  const user = token
    ? await prisma.user.findFirst({
        where: { resetPasswordToken: token },
      })
    : null;

  const isTokenValid = !!user;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">
      <div className="w-full max-w-md bg-white bg-opacity-60 backdrop-blur-md rounded-2xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          {isTokenValid ? "🔐 Set New Password" : "🔄 Reset Your Password"}
        </h2>

        {token ? (
          isTokenValid ? (
            <div>
              <ChangePasswordForm resetPasswordToken={token} />
              <button
                type="submit"
                form="change-password-form"
                className="mt-6 w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-xl transition duration-200"
              >
                Reset Password
              </button>
            </div>
          ) : (
            <div className="text-center text-red-500 font-medium">
              Invalid or expired token
            </div>
          )
        ) : (
          <div>
            <ResetPasswordForm />
            <button
              type="submit"
              form="reset-password-form"
              className="mt-6 w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 rounded-xl transition duration-200"
            >
              Send Reset Link
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
