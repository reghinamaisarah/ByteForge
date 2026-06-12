'use server'

import crypto from "crypto";
import { sendPasswordResetEmail } from "@/lib/email/sender";
import { prisma } from "@/prisma";

export const resetPassword = async (email: string) => {
    console.log("Resetting password for " + email);
    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if(!user){
        throw new Error("User not found");
    }

    const resetPasswordToken = crypto.randomBytes(32).toString("base64url");
    const today = new Date();
    const expiryDate = new Date(today.setDate(today.getDate() + 1)); // 1 day from now

    await prisma.user.update({
        where : {
            id: user.id,
        },
        data: {
            resetPasswordToken: resetPasswordToken,
            resetPasswordTokenExpiry: expiryDate,
        }
    });
    
    // Use the sendPasswordResetEmail function that uses nodemailer directly
    const result = await sendPasswordResetEmail(email, resetPasswordToken);
    
    console.log('Password reset email sent successfully:', result);
    
    return "Password reset email sent";
};