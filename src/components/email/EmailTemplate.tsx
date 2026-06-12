import {
  Body,
  Link,
  Preview,
  Section,
  Text,
  Img,
} from "@react-email/components";

interface EmailTemplateProps {
  id: number;
  name: string;
  link?: string;
  headerImage?: string; // Optional header image
}

export const EmailTemplate = ({ id, name, link, headerImage }: EmailTemplateProps) => {
  const tipsList = [
    { id: 1, description: "Terima kasih telah mendaftarkan akun ByteForge. Untuk menyelesaikan proses pendaftaran, silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini: " },
    { id: 2, description: "Kami menerima permintaan untuk mereset password akun Anda. Silakan klik tombol di bawah ini untuk mengatur ulang password Anda:" },
    { id: 3, description: "" },
  ];
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const tip = tipsList.find((t) => t.id === id);

  const linkHref =
    tip?.id === 1 && link
      ? link
      : tip?.id === 2
      ? link
      : `${baseUrl}`;

  return (
    <Body style={main}>
      <Preview>Email penting untuk Anda 🎉</Preview>
      
      {/* Header Section dengan Background Hijau */}
      <Section style={header}>
        {headerImage && (
          <Img
            src="https://i.ibb.co.com/Cpq52jBX/Logo2.png"
            alt="Header Image"
            style={headerImageStyle}
          />
        )}
      </Section>

      <Section style={body}>
        <Text style={contentText}>
          Hi {name},<br /><br />
          {
            tip?.id === 3
              ? (
                <>
                  Thank you for registering for ByteForge. <br />
                  We're excited to have you join us for a day full of inspiring talks,
                  groundbreaking ideas, and vibrant connections.
                  <br /><br />
                  <strong>Event Details:</strong><br />
                  Date: Saturday, May 24, 2025 <br />
                  Time: 10:00 AM - 5:00 PM<br />
                  Location: Bento Kopi<br />
                </>
              )
              : tip?.description
          }
          <br /><br />
        </Text>
        
        {/* Button Container dengan Centering yang Diperbaiki */}
        <Section style={buttonContainer}>
          <Link style={button} href={linkHref}>
            {tip?.id === 2 ? 'Reset Password' : tip?.id === 1 ? 'Verifikasi Sekarang' : 'Go to Website ➡'}
          </Link>
        </Section>
        
        <Section style={footer}>
          Need help? Feel free to contact us at [byteforge.developer2025@gmail.com] or follow our updates on
        </Section>
      </Section>
    </Body>
  );
};

export default EmailTemplate;

// Styles
const main = {
  backgroundColor: "#f3f3f5",
  padding: "0",
  fontFamily: "Poppins, sans-serif",
  margin: "0 auto",
  maxWidth: "600px",
};

const header = {
  backgroundColor: "#E7F8EE",
  padding: "40px 20px",
  textAlign: "center" as const,
  borderTopLeftRadius: "8px",
  borderTopRightRadius: "8px",
};

const headerImageStyle = {
  maxWidth: "200px",
  height: "auto",
  display: "block",
  margin: "0 auto",
};

const body = {
  backgroundColor: "#ffffff",
  textAlign: "left" as const,
  fontSize: "16px",
  lineHeight: "24px",
  color: "#000000",
  borderBottomLeftRadius: "8px",
  borderBottomRightRadius: "8px",
};

const contentText = {
  padding: "0 24px",
  margin: "24px 0",
};

const buttonContainer = {
  textAlign: "center" as const,
  padding: "20px 0",
  margin: "0",
};

const button = {
  backgroundColor: "#54D7B2",
  fontSize: "15px",
  lineHeight: "normal",
  padding: "12px 28px",
  borderRadius: "60px",
  color: "#fff",
  textDecoration: "none",
  display: "inline-block",
  textAlign: "center" as const,
  minWidth: "160px",
};

const footer = {
  marginTop: "10px",
  padding: "20px 24px",
  fontSize: "14px",
  color: "#666666",
  textAlign: "center" as const,
};