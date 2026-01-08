'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Audiowide } from 'next/font/google';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});


const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    // { name: 'Home', href: '/', isAnchor: false },
    { name: 'Solutions', href: '/#features', isAnchor: true },
    // { name: 'API Docs', href: '/API_Documentation', isAnchor: true },
    // { name: 'Integrations', href: '/#integrations', isAnchor: true },
    // { name: 'Importance', href: '/#importance', isAnchor: true },
    { name: 'About', href: '/about', isAnchor: false },
    { name: 'Contact', href: '/contact', isAnchor: false },
    // { name: 'Dashboard', href: '/dashboard', isAnchor: false },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === href;
    }
    return pathname?.startsWith(href) || false;
  };

  const renderLink = (link: typeof navLinks[0]) => {
    if (link.isAnchor) {
      return (
        <a
          href={link.href}
          className={`${isActive(link.href) ? 'text-white' : 'text-gray-400 hover:text-white'
            } relative inline-flex items-center px-3 pt-1 text-sm font-medium transition-colors`}
        >
          {link.name}
          <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-600 origin-bottom-right scale-x-0 transition-transform duration-300 ease-out group-hover:origin-bottom-left group-hover:scale-x-100"></span>
        </a>
      );
    }
    return (
      <Link
        href={link.href}
        className={`${isActive(link.href) ? 'text-white' : 'text-gray-400 hover:text-white'
          } relative inline-flex items-center px-3 pt-1 text-sm font-medium transition-colors group`}
      >
        {link.name}
        <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-600 origin-bottom-right scale-x-0 transition-transform duration-300 ease-out group-hover:origin-bottom-left group-hover:scale-x-100"></span>
      </Link>
    );
  };

  return (
    <nav className="fixed w-full bg-gray-800/90 backdrop-blur-md border-b border-gray-700 z-50">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="cursor-pointer flex items-center">
                <Image
                  src="/images/aginiti_logo_small_without_bg.png"
                  alt="Aginiti Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10"
                />
                <span className={`ml-2 text-xl ${audiowide.className} font-bold text-white`}>
                Aginiti
                </span>
              </Link>

            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
              {navLinks.map((link) => (
                <div key={link.name} className="group">
                  {renderLink(link)}
                </div>
              ))}
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-2">
            <Link
              href="/auth/login"
              className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium text-white transition-all bg-gray-700/50 backdrop-blur-sm border border-gray-600/30 hover:bg-gray-600/50"
            >
              Sign In
            </Link>
            <Link
              href="/book-a-demo"
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-all bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-indigo-500/20"
            >
              Request a Demo
            </Link>
          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <svg
                  className="h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`${mobileMenuOpen ? 'block' : 'hidden'} sm:hidden bg-gray-800/95 backdrop-blur-md`}
      >
        <div className="pt-2 pb-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`${isActive(link.href)
                ? 'bg-gray-700/50 border-indigo-500 text-white'
                : 'border-transparent text-gray-400 hover:bg-gray-700/50 hover:text-white'
                } block pl-3 pr-4 py-3 border-l-4 text-base font-medium transition-colors`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
        </div>
        <div className="pt-4 pb-3 border-t border-gray-700 px-4 space-y-3">
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-all bg-gray-700/50 backdrop-blur-sm border border-gray-600/30 hover:bg-gray-600/50 w-full"
          >
            Sign In
          </Link>
          <Link
            href="/book-a-demo"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-all bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-indigo-500/20 w-full"
          >
            Request a Demo
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;