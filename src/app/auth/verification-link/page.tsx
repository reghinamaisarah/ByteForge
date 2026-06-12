"use client"
import { useRouter } from 'next/navigation';

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  const visiblePart = user.slice(0, 3);
  const maskedPart = "*".repeat(user.length - 3);
  return `${visiblePart}${maskedPart}@${domain}`;
}

export default function VerificationLink() {
  const router = useRouter();
  return (
    <div className="relative flex flex-col">
        {/* Background garis-garis putih */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <svg
            viewBox="0 0 1440 913"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
            fill="none" 
            className="w-full h-full"
          >
            <path
              d="M529.613 1484.94L904.246 -78.8793L1621.49 1039.98L-26.8979 54.609L332.025 1453.37L733.244 -148.494L979.173 1351.45L1846.27 -148.494L2049.29 1039.98L1059.54 506.029L2349 442.873L1717.56 1179.93L2167.12 -78.8793L1246.85 1275.38L1353.81 -78.8793L-326 995.486V334.504L904.246 1128.97L203.32 -78.8793L481.878 1243.09"
              stroke="white"
              strokeOpacity="0.03"
              strokeWidth="5"
            />
          </svg>
        </div>

      {/* Main Content */}
      <main className="relative w-full z-10 min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">
        <div className="w-full max-w-lg bg-white bg-opacity-60 backdrop-blur-md rounded-2xl shadow-lg p-8 text-center">
          {/* Mail Icon */}
          <div className="flex justify-center items-center mb-6">
            <img 
              src="/mail-icon.svg" 
              alt="Mail Icon" 
              className="w-20 h-20 md:w-28 lg:w-24 md:h-28 lg:h-24"
            />
          </div>
          
          <div className="text-center">
            <h1 className="heading text-black text-3xl md:text-4xl lg:text-4xl font-semibold mb-4 md:mb-6 lg:mb-6">
              Verification Link Sent
            </h1>
            <p className="subheading text-black text-base md:text-lg lg:text-lg mb-8 md:mb-10 lg:mb-10 leading-relaxed">
              We will send instructions to your email address.
              If you do not receive it within 5 minutes, it may mean that your email address is not registered in our system.
              Please double-check your input.
              <br /><br />
              Also, be sure to check your <strong>Spam</strong> or <strong>All Mail</strong> folders in case the email was filtered.
            </p>
            <button
              onClick={() => router.push("/")}
              className="btn bg-[#14AE5C] hover:bg-[#0e8b48] transition-colors duration-300 text-white px-8 md:px-10 lg:px-10 py-3 md:py-4 lg:py-4 rounded-2xl text-base md:text-lg lg:text-lg font-semibold w-full max-w-xs"
            >
              Back to sign in page
            </button>
            
            <style jsx>{`
              @media (max-width: 900px) {
                h1.heading {
                  font-size: 2.5rem; 
                }
                p.subheading {
                  font-size: 1.125rem; 
                }
                button.btn {
                  font-size: 1.125rem; 
                }
              }
              @media (max-width: 600px) {
                h1.heading {
                  font-size: 2rem; 
                }
                p.subheading {
                  font-size: 1rem; 
                }
                button.btn {
                  font-size: 1rem; 
                }
              }
              @media (max-width: 440px) {
                h1.heading {
                  font-size: 1.875rem; 
                }
                p.subheading {
                  font-size: 0.875rem; 
                }
                button.btn {
                  font-size: 0.875rem; 
                }
              }
              @media (max-width: 350px) {
                h1.heading {
                  font-size: 1.5rem; 
                }
                p.subheading {
                  font-size: 0.75rem; 
                }
                button.btn {
                  font-size: 0.75rem; 
                }
              }
            `}</style>
          </div>
        </div>
      </main>
    </div>
  );
}