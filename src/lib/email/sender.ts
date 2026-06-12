import nodemailer from 'nodemailer';
import { render } from '@react-email/render';
import { EmailTemplate } from '@/components/email/EmailTemplate';

/**
 * Send verification email to user
 * @param email - User's email address
 * @param token - Verification token
 * @returns Promise resolving to nodemailer send result
 */
export async function sendVerificationEmail(email: string, token: string) {
  const domain = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const name = email.split('@')[0];
  const confirmationLink = `${domain}/auth/verify-email?token=${token}`;
  
  // Render React email template to HTML
  // Using await since render returns a Promise<string>
  const htmlContent = await render(
    EmailTemplate({
      id: 1,
      name: name,
      link: confirmationLink,
    })
  );

  // Create transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  // Send email
  return transporter.sendMail({
    from: {
      name: 'ByteForge',
      address: process.env.EMAIL_USER!,
    },
    to: email,
    subject: 'Verifikasi Email Anda',
    html: htmlContent, // Now htmlContent is a string, not a Promise<string>
  });
}

/**
 * Send password reset email to user
 * @param email - User's email address
 * @param token - Reset token
 * @returns Promise resolving to nodemailer send result
 */
export async function sendPasswordResetEmail(email: string, token: string) {
  const domain = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const name = email.split('@')[0];
  const resetLink = `${domain}/auth/reset-password?token=${token}`;
  
  // Render React email template to HTML
  // Using await since render returns a Promise<string>
  const htmlContent = await render(
    EmailTemplate({
      id: 2,
      name: name,
      link: resetLink,
    })
  );

  // Create transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  // Send email
  return transporter.sendMail({
    from: {
      name: 'ByteForge',
      address: process.env.EMAIL_USER!,
    },
    to: email,
    subject: 'Reset Password',
    html: htmlContent, // Now htmlContent is a string, not a Promise<string>
  });
}

/**
 * Send event confirmation email to user
 * @param email - User's email address
 * @returns Promise resolving to nodemailer send result
 */
export async function sendEventConfirmationEmail(email: string) {
  const name = email.split('@')[0];
  
  // Render React email template to HTML
  // Using await since render returns a Promise<string>
  const htmlContent = await render(
    EmailTemplate({
      id: 3,
      name: name,
    })
  );

  // Create transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  // Send email
  return transporter.sendMail({
    from: {
      name: 'ByteForge',
      address: process.env.EMAIL_USER!,
    },
    to: email,
    subject: 'ByteForge Event Confirmation',
    html: htmlContent, // Now htmlContent is a string, not a Promise<string>
  });
}