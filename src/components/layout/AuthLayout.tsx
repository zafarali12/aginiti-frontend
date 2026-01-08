// components/layouts/AuthLayout.tsx
'use client';

import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from "next/link";
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTachometerAlt,
  faRobot,
  faPlusCircle,
  faHistory,
  faPhone,
  faShieldAlt,
  faSignOutAlt,
  faBook,
  faBars,
  faTimes,
  faChevronDown,
  faChartLine,
  faCode
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Audiowide } from 'next/font/google';
import '@/app/globals.css';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

interface AuthLayoutProps {
  children: React.ReactNode;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    lastLogin: string;
  };
}

export default function AuthLayout({ children, user }: AuthLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { setUser } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);

  // Navigation items with highlighting logic
  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: faTachometerAlt },
    { href: '/register-agent', label: 'Register Agent', icon: faRobot },
    { href: '/test', label: 'New Test', icon: faPlusCircle },
    { href: '/dashboard#test-history', label: 'Test History', icon: faHistory },
    { href: '/summary', label: 'Executive Summary', icon: faChartLine },
    { href: '/test/otel-setup', label: 'OpenTelemetry Setup', icon: faCode },
    // { href: '/API_Documentation', label: 'API Documentation', icon: faBook },
    { href: '/help', label: 'Contact Us', icon: faPhone },
  ];

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  };

  // Window width detection
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-[#0f0f17] text-[#e2e8f0]">
      {/* Navbar */}
      <nav className="gradient-bg fixed w-full z-50 border-b border-purple-900/50">
        <div className="w-full">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-6 xl:px-8">
            {/* Left side - Burger menu and Logo */}
            <div className="flex items-center lg:ml-8 xl:ml-12">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="mr-3 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none lg:hidden"
              >
                <FontAwesomeIcon icon={isSidebarOpen ? faTimes : faBars} className="h-5 w-5" />
              </button>
              <div className="flex-shrink-0 flex items-center">
                <Link href="/dashboard" className="flex items-center">
                  <Image
                    src="/images/aginiti_logo_small_without_bg.png"
                    alt="Aginiti Logo"
                    width={40}
                    height={40}
                    className="h-10 w-10 mr-2"
                  />
                  <span className={`${audiowide.className} text-white font-bold text-lg sm:text-xl`}>Aginiti</span>
                </Link>
              </div>
            </div>

            {/* Right side - Profile dropdown */}
            <div className="relative lg:mr-8 xl:mr-12">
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
                    <span className="text-white text-sm">{user.firstName} {user.lastName}</span>
                    <FontAwesomeIcon icon={faChevronDown} className="text-gray-400 text-xs" />
                  </>
                )}
              </button>

              {isProfileOpen && (
                <div className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-gray-800 ring-1 ring-black ring-opacity-5 z-50 ${windowWidth <= 640 ? 'origin-top-right right-4' : ''}`}>
                  <div className="py-1">
                    <Link href="/profile" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 cursor-pointer">Your Profile</Link>
                    <Link href="/help" className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 cursor-pointer">Contact Us</Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 cursor-pointer">
                      <FontAwesomeIcon icon={faSignOutAlt} className="text-xs mr-1" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 pt-16 flex flex-col gradient-bg border-r border-purple-900/50 transition-all duration-300 ease-in-out transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="flex-1 px-2 sm:px-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href === '/test/otel-setup' && pathname?.startsWith('/test/otel-setup'));
              return (
                <Link 
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-3 py-3 text-sm font-medium rounded-lg ${isActive ? 'bg-purple-900/30 text-white' : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'} cursor-pointer`}
                >
                  <FontAwesomeIcon icon={item.icon} className={`mr-3 ${isActive ? 'text-purple-300' : ''}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="px-2 sm:px-4 py-4 border-t border-purple-900/50">
          <button onClick={handleLogout} className="block px-4 py-2 text-sm text-gray-300 hover:text-purple-400 cursor-pointer">
            <FontAwesomeIcon icon={faSignOutAlt} className="text-xs mr-1" /> Sign Out
          </button>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && windowWidth < 1024 && (
        <div className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className={`pt-16 min-h-screen transition-all duration-300 ${isSidebarOpen ? 'lg:pl-64' : ''}`}>
        {children}
      </main>
    </div>
  );
}