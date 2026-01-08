'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type User = {
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  accountCreated: string;
  userId: string;
};

type AuthContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  getAccessToken: () => string | null;
};



const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  getAccessToken: () => null, // Add this with a default implementation
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const getAccessToken = () => {
    return localStorage.getItem('auth_token'); // Retrieve from localStorage
  };
  // Load user from localStorage on page load
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, getAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook to access user
export const useAuth = () => useContext(AuthContext);
