'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from "next/link";
import { Inter } from 'next/font/google';
import { Audiowide } from 'next/font/google';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuth } from '@/context/AuthContext';
import AuthLayout from '@/components/layout/AuthLayout';
import { 
  faUser,
  faLock,
  faEdit,
  faKey,
  faEnvelope,
  faMobileAlt
} from '@fortawesome/free-solid-svg-icons';

const inter = Inter({ subsets: ['latin'] });

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

export default function UserProfile() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [editRequested, setEditRequested] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [user, setUserState] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: '',
    accountCreated: ''
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUserState(userData);
      setUser(userData);
    } else {
      router.push('/auth/login');
    }
  }, [router, setUser]);

  const requestEdit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setEditRequested(true);
      setIsLoading(false);
      showToast('Edit request sent to admin team', 'success');
    }, 1500);
  };

  const handlePasswordChange = () => {
    router.push('/auth/login/forgot-password');
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');
    
    if (toast && toastMessage && toastIcon) {
      toastMessage.textContent = message;
      toast.className = `toast show ${type}`;
      
      const iconPath = type === 'success' ? 
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />' :
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />';
      
      toastIcon.innerHTML = iconPath;
      
      setTimeout(() => {
        toast.className = 'toast';
      }, 3000);
    }
  };

  return (
    <AuthLayout user={user}>
      {/* Toast Notification */}
      <div id="toast" className="toast hidden">
        <svg id="toast-icon" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" />
        <span id="toast-message">Notification message</span>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-white mb-2">Aginiti Account Profile</h1>
          <p className="text-gray-400">View and manage your account information</p>
        </div>

        {/* Profile Sections */}
        <div className="space-y-8">
          {/* Personal Information */}
          <div className="glass-card rounded-xl p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center">
              <FontAwesomeIcon icon={faUser} className="text-purple-400 mr-3" />
              Personal Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">First Name</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  {user.firstName}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">Last Name</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  {user.lastName}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">Email</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  {user.email}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">Contact Number</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  {user.contactNumber}
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <button
                onClick={() => router.push('/help')}
                disabled={editRequested || isLoading}
                className="cursor-pointer px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium rounded-lg transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <span>Sending Request</span>
                    <div className="loading-spinner ml-2"></div>
                  </>
                ) : editRequested ? (
                  <>
                    <FontAwesomeIcon icon={faEdit} className="mr-2" />
                    <span>Edit Request Sent</span>
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faEdit} className="mr-2" />
                    <span>Request Information Update</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Account Security */}
          <div className="glass-card rounded-xl p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center">
              <FontAwesomeIcon icon={faLock} className="text-purple-400 mr-3" />
              Account Security
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">Password</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  ••••••••••
                </div>
              </div>
              
              {/* <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">Last Login</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  {user.lastLogin}
                </div>
              </div> */}
              
              <div>
                <label className="block text-sm font-medium text-indigo-300 mb-2">Account Created</label>
                <div className="bg-gray-800/30 border border-gray-700 text-white rounded-lg p-4">
                  {user.accountCreated}
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handlePasswordChange}
                className="cursor-pointer px-6 py-3 bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 text-white font-medium rounded-lg transition-all flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faKey} className="mr-2" />
                <span>Change Password</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .glass-card {
          background: rgba(15, 23, 42, 0.7);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .toast {
          position: fixed;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(15, 23, 42, 0.9);
          border: 1px solid rgba(124, 58, 237, 0.5);
          padding: 12px 24px;
          border-radius: 8px;
          color: white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 1000;
          display: flex;
          align-items: center;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .toast.show {
          opacity: 1;
        }

        .toast svg {
          margin-right: 8px;
        }

        .toast.success {
          border-color: rgba(16, 185, 129, 0.5);
        }

        .toast.error {
          border-color: rgba(239, 68, 68, 0.5);
        }

        .loading-spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255,255,255,.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </AuthLayout>
  );
}