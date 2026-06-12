import VerifyEmailForm from "@/components/email/verify-email-form";
import React, { Suspense } from "react";

function VerifyLoading() {
    return (
        <div className="min-h-screen px-8 py-32 flex items-center justify-center">
            <div className="text-center">
                <h1 className="text-4xl lg:text-7xl text-emerald-500">
                    Loading...
                </h1>
            </div>
        </div>
    );
}


const VerifyEmailPage = () => {
    return (
        <Suspense fallback={<VerifyLoading />}>
            <VerifyEmailForm />
        </Suspense>
    );
};

export default VerifyEmailPage;
