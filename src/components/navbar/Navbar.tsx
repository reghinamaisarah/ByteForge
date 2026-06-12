'use client';

import { Search, Menu, X } from "lucide-react";
import { LoginModal } from "../auth/Login";
import { RegisterModal } from "../auth/Register";
import { useEffect, useRef, useState } from "react";
import { ModalWrapperHandle } from "../ui/ModalWrapper";
import Link from 'next/link';
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";

interface NavbarProps {
  navRef: React.RefObject<HTMLElement | null>;
}

export default function Navbar({ navRef }: NavbarProps) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loginRef = useRef<ModalWrapperHandle>(null);
  const registerRef = useRef<ModalWrapperHandle>(null);

  const { data: session } = useSession();
  const router = useRouter();
  const avatarFallbackText = session?.user?.name?.charAt(0).toUpperCase();


  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await fetch('/api/user/photo');
        const data = await response.json();
        if (!response.ok){setImageUrl("/memoji-avatar.png");throw new Error(data.error || 'Failed to fetch image');} 
        
        setImageUrl(data.photo);  // ambil URL foto dari API
      } catch (error: any) {
        setError(error.message);
      } 
    };
  
    fetchImage();
  }, []);
    
  const handelSignOut = async () => {
    await signOut({
      redirect: false,
    });
    router.push("/");
  };

  const closeModals = () => {
    setIsLoginModalOpen(false);
    setIsRegisterModalOpen(false);
  };

  const openLoginModal = async () => {
    if (isRegisterModalOpen && registerRef.current) {
      await registerRef.current.playCloseAnimation();
      setIsRegisterModalOpen(false);
    }

    setIsLoginModalOpen(true);
    setIsMobileOpen(false);
  };

  const openRegisterModal = async () => {
    if (isLoginModalOpen && loginRef.current) {
      await loginRef.current.playCloseAnimation();
      setIsLoginModalOpen(false);
    }

    setIsRegisterModalOpen(true);
    setIsMobileOpen(false);
  };

  const switchToLogin = async () => {
    if (registerRef.current) {
      await registerRef.current.playCloseAnimation();
      setIsRegisterModalOpen(false);
    }
    setIsLoginModalOpen(true);
  };

  const switchToRegister = async () => {
    if (loginRef.current) {
      await loginRef.current.playCloseAnimation();
      setIsLoginModalOpen(false);
    }
    setIsRegisterModalOpen(true);
  };

  return (
    <div>
      <LoginModal
        ref={loginRef}
        isOpen={isLoginModalOpen}
        onClose={closeModals}
        switchToRegister={switchToRegister}
      />
      <RegisterModal
        ref={registerRef}
        isOpen={isRegisterModalOpen}
        onClose={closeModals}
        switchToLogin={switchToLogin}
      />

      <nav ref={navRef} className="container w-full h-fit mx-auto px-4 py-6 fixed inset-x-0 z-[9999] bg-gradient-to-br from-gray-100/50 to-emerald-100/25 backdrop-blur-3xl rounded-b-3xl shadow-xl md:bg-none md:backdrop-blur-none md:shadow-none">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/" draggable={false}>
            <img src="/Logo4.svg" alt="Logo" className="h-[42px]" draggable={false} />
          </Link>

          {/* Search */}
          <div className="relative mx-4 md:flex-grow max-w-md hidden md:block">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 rounded-full bg-white bg-opacity-70 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Search"
            />
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex space-x-8 items-center">
            <Link href="/dashboard" className="text-gray-800 hover:text-emerald-600">Dashboard</Link>
            <div className="relative group">
              <button className="flex items-center gap-1 text-gray-800 hover:text-emerald-600 focus:outline-none">
                Course
                <svg className="w-4 h-4 mt-[1px] group-hover:-scale-y-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute left-0 mt-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 transform translate-y-2 flex-col bg-white border border-gray-200 rounded shadow-md z-50 w-40 pointer-events-auto">
                <Link href="/my-course">
                  <span className="px-4 py-2 text-gray-700 hover:bg-gray-100 cursor-pointer block">My Course</span>
                </Link>
                <Link href="/course-library">
                  <span className="px-4 py-2 text-gray-700 hover:bg-gray-100 cursor-pointer block">Course Library</span>
                </Link>
              </div>
            </div>
            <Link href="/certificate" className="text-gray-800 hover:text-emerald-600">Certificate</Link>
            <Link href="/settings" className="text-gray-800 hover:text-emerald-600">Settings</Link>
          </div>

          {/* Auth Section: Logged in / Not Logged in */}
          <div className="flex items-center space-x-4 ml-4">
            {/* Show Avatar on Desktop */}
            {session && (
              <div className="hidden lg:flex items-center space-x-2">
                <div className="relative group">
                  <Link href={"/profile"}> 
                  <Avatar className="relative inline-block h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full overflow-hidden ring-2 ring-emerald-500 shadow-md transition-transform hover:scale-105">
                    <AvatarImage
                      className="object-cover w-full h-full"
                      src={imageUrl || undefined}
                      alt="User Avatar"
                    />
                    <AvatarFallback className="flex items-center justify-center h-full w-full bg-sky-900 text-white text-xs sm:text-sm md:text-base font-medium">
                      {avatarFallbackText}
                    </AvatarFallback>
                  </Avatar>
                  </Link>
                </div>
              </div>
            )}

            {/* Mobile Avatar (Conditionally display on mobile only if logged in) */}
            {session && (
              <div className="lg:hidden flex items-center space-x-2">
                <div className="relative group">
                  <Link href={"/profile"}>
                  <Avatar className="relative inline-block h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full overflow-hidden ring-2 ring-emerald-500 shadow-md transition-transform hover:scale-105">
                    <AvatarImage
                      className="object-cover w-full h-full"
                      src={session.user?.image || undefined}
                      alt="User Avatar"
                    />
                    <AvatarFallback className="flex items-center justify-center h-full w-full bg-sky-900 text-white text-xs sm:text-sm md:text-base font-medium">
                      {avatarFallbackText}
                    </AvatarFallback>
                  </Avatar>
                  </Link>
                </div>
              </div>
            )}

            {/* Display Login/Logout */}
            {session ? (
              <>
                <button
                  className="hidden lg:block px-6 py-2 rounded-full bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 cursor-pointer"
                  onClick={handelSignOut}
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                {/* Hide Login if user is logged in */}
                {!session && (
                  <button
                    className="hidden lg:block px-6 py-2 rounded-full bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 cursor-pointer"
                    onClick={openLoginModal}
                  >
                    Login
                  </button>
                )}
                <button
                  className="hidden lg:block px-6 py-2 rounded-full bg-gray-500 text-white hover:bg-gray-600 cursor-pointer"
                  onClick={openRegisterModal}
                >
                  Register
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="lg:hidden ml-2 md:ml-4 mr-2">
            <button onClick={() => setIsMobileOpen(!isMobileOpen)}>
              {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileOpen && (
          <div className="mt-4 flex flex-col space-y-3 lg:hidden transition-all">
            <input
              type="text"
              className="block w-full px-4 py-2 rounded-full bg-white bg-opacity-70 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Search"
            />
            <Link href="/dashboard" className="text-gray-800 hover:text-emerald-600">Dashboard</Link>
            <Link href="/my-course" className="text-gray-800 hover:text-emerald-600">My Course</Link>
            <Link href="/course-library" className="text-gray-800 hover:text-emerald-600">Course Library</Link>
            <Link href="/certificate" className="text-gray-800 hover:text-emerald-600">Certificate</Link>
            <Link href="/settings" className="text-gray-800 hover:text-emerald-600">Settings</Link>
            <div className="flex flex-col gap-2">
              {/* Display Login/Logout */}
              {session ? (
                <>
                  <button
                    className="px-6 py-2 rounded-full bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 cursor-pointer"
                    onClick={handelSignOut}
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  {/* Hide Login if user is logged in */}
                  {!session && (
                    <button
                      className="px-6 py-2 rounded-full bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 cursor-pointer"
                      onClick={openLoginModal}
                    >
                      Login
                    </button>
                  )}
                  <button
                    className="px-6 py-2 rounded-full bg-gray-500 text-white hover:bg-gray-600 cursor-pointer"
                    onClick={openRegisterModal}
                  >
                    Register
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
