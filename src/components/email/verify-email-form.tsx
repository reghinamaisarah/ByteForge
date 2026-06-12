"use client";
import { newVerification } from "@/action/new-verification";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
// import Valid from "../Valid";
// import Invalid from "../Invalid";
// import Expired from "../Expired";
import EmailTemplate from "../email/EmailTemplate";
import Invalid from "./Invalid";
import Expired from "./Expired";
import Valid from "./Valid";

const VerifyEmailForm = () => {
    const [error, setError] = useState<string | undefined>(undefined);
    const [success, setSuccess] = useState<string | undefined>(undefined);
    const [name, setName] = useState<string>("");
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const SearchParams = useSearchParams();
    const token = SearchParams.get("token");

    const onSubmit = useCallback(() => {
        if (success || error) {
            return;
        }
        if (!token) {
            setError("No token provided");
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        newVerification(token)
            .then((data) => {
                if (data.success) {
                    setSuccess(data.success);
                    setName(data.name);
                } else {
                    setError(data.error);
                }
            })
            .catch((error) => {
                console.error(error);
                setError("An unexpected error occurred. Please try again later.");
            })
            .finally(() => {
                setIsLoading(false);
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
        isClient && token ? `${window.location.origin}/verification?token=${token}` : "";

    if (success) return <Valid />;
    if (error === "Token has expired") return <Expired />;
    if (error) return <Invalid />;

    if (isLoading) {
        return (
            <div className="min-h-screen px-8 py-32 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl lg:text-7xl text-[#fab100]">
                        Loading...
                    </h1>
                </div>
            </div>
        );
    }

    return (
        <div>
            {token && <EmailTemplate id={1} name={name} link={confirmationLink} />}
        </div>
    );
};

export default VerifyEmailForm;