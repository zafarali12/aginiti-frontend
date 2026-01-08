'use client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOutAlt } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export function LogoutButton() {
  const { setUser } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  };

  return (
    <button onClick={handleLogout} className="cursor-pointer block px-4 py-2 text-sm text-gray-300 hover:text-purple-400">
      <FontAwesomeIcon icon={faSignOutAlt} className="text-xs mr-1" /> Sign Out
    </button>
  );
}