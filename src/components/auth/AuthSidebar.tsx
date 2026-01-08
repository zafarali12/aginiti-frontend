'use client';
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTachometerAlt,
  faRobot,
  faPlusCircle,
  faHistory,
  faChartLine,
  faPhone
} from '@fortawesome/free-solid-svg-icons';
import { LogoutButton } from '@/components/auth/LogoutButton';

interface AuthSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  windowWidth: number;
}

export default function AuthSidebar({ isOpen, onClose, windowWidth }: AuthSidebarProps) {
  return (
    <>
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 pt-16 flex flex-col gradient-bg border-r border-purple-900/50 transition-all duration-300 ease-in-out transform ${isOpen ? 'translate-x-0' : '-translate-x-0'} lg:translate-x-0`}>
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="flex-1 px-2 sm:px-4 space-y-1">
            <Link href="/dashboard" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg bg-purple-900/30 text-white">
              <FontAwesomeIcon icon={faTachometerAlt} className="mr-3 text-purple-300" />
              Dashboard
            </Link>
            <Link href="/register-agent" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faRobot} className="mr-3" />
              Register Agent
            </Link>
            <Link href="/test" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faPlusCircle} className="mr-3" />
              New Test
            </Link>
            <Link href="/test-history" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faHistory} className="mr-3" />
              Test History
            </Link>
            <Link href="/summary" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faChartLine} className="mr-3" />
              Executive Summary
            </Link>
            <Link href="/help" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faPhone} className="mr-3" />
              Contact Us
            </Link>
          </nav>
        </div>
        <div className="px-2 sm:px-4 py-4 border-t border-purple-900/50">
          <LogoutButton />
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isOpen && windowWidth < 1024 && (
        <div className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden" onClick={onClose} />
      )}
    </>
  );
}