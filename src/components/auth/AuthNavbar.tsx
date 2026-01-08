'use client';
import { useState, useEffect } from 'react';
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldAlt, faChevronDown, faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { Audiowide } from 'next/font/google';
import { useAuth } from '@/context/AuthContext';
import { LogoutButton } from '@/components/auth/LogoutButton';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

interface AuthNavbarProps {
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export default function AuthNavbar({ onMenuToggle, isSidebarOpen }: AuthNavbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <nav className="gradient-bg fixed w-full z-50 border-b border-purple-900/50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <button
              onClick={onMenuToggle}
              className="mr-2 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none lg:hidden"
            >
              <FontAwesomeIcon icon={isSidebarOpen ? faTimes : faBars} className="h-5 w-5" />
            </button>
            <div className="flex-shrink-0 flex items-center">
              <FontAwesomeIcon icon={faShieldAlt} className="text-purple-400 text-xl sm:text-2xl mr-2" />
              <Link href="/"><span className={`text-white ${audiowide.className} font-bold text-lg sm:text-xl`}>Aginiti</span></Link>
            </div>
          </div>

          <div className="relative ml-3">
            <button
              className="flex items-center space-x-1 sm:space-x-2 focus:outline-none"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-medium text-sm sm:text-base">
                {(user?.firstName?.charAt(0) || 'U').toUpperCase()}
                {(user?.lastName?.charAt(0) || 'S').toUpperCase()}
              </div>
              {windowWidth > 640 && (
                <>
                  <span className="cursor-pointer text-white text-sm">{user?.firstName} {user?.lastName}</span>
                  <FontAwesomeIcon icon={faChevronDown} className="cursor-pointer text-gray-400 text-xs" />
                </>
              )}
            </button>

            {isProfileOpen && (
              <div className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-gray-800 ring-1 ring-black ring-opacity-5 z-50 ${windowWidth <= 640 ? 'origin-top-right' : ''}`}>
                <div className="py-1">
                  <Link href="/profile" className="cursor-pointer block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">Your Profile</Link>
                  <Link href="/contact" className="cursor-pointer block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">Contact Us</Link>
                  <LogoutButton />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}