import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { generateVerificationToken } from "@/lib/verification/token";
import { signupSchema } from "@/lib/schema";
import { sendVerificationEmail } from "@/lib/email/sender";
import connectToDatabase from "@/prisma";
import {prisma} from "@/prisma";

export async function POST(request: Request) {
    try {
      const body = await request.json();
  
      const parsedData = signupSchema.parse(body);
      const { email, password } = parsedData;
  
      await connectToDatabase();
  
      const existingUser = await prisma.user.findUnique({ where: { email } });
  
      if (existingUser) {
        return NextResponse.json({ message: "User already exists" }, { status: 400 });
      }
  
      const hashedPassword = await bcrypt.hash(password, 12);
  
      await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          signInWith: "credentials",
        },
      });
  
      const verificationToken = await generateVerificationToken(email);
      await sendVerificationEmail(email, verificationToken.token);
  
      return NextResponse.json({ message: "User Created Successfully, Please Check Your Email" }, { status: 201 });
    } catch (error: any) {
      if (error.name === "ZodError") {
        const zodFormatted = error.flatten().fieldErrors;
        return NextResponse.json({ message: "Validation failed", errors: zodFormatted }, { status: 400 });
      }
      return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
  }