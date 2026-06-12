import { NextResponse } from "next/server";
import { generateVerificationToken } from "@/lib/verification/token";
import { emailSchema } from "@/lib/schema";
import { sendVerificationEmail } from "@/lib/email/sender";
import connectToDatabase from "@/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = emailSchema.parse(body);
    const { email } = parsedData;

    await connectToDatabase();
    const verificationToken = await generateVerificationToken(email);

    // Send verification email using the utility function
    const result = await sendVerificationEmail(email, verificationToken.token);
    
    console.log('Email sent successfully:', result);

    return NextResponse.json({ message: "User Created Successfully, Please Check Your Email" }, { status: 201 });
  } catch (error: any) {
    console.error("Error in resend verification route:", error);

    if (error.name === "ZodError") {
      const zodFormatted = error.flatten().fieldErrors;
      return NextResponse.json({ message: "Validation failed", errors: zodFormatted }, { status: 400 });
    }

    return NextResponse.json({ message: "Something went wrong", error: error.message }, { status: 500 });
  }
}