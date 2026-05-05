"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { client } from './graphql-client';
import { OPERATIONS } from './operations';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  uniqueId: string;
  firstName: string;
  lastName: string;
  email: string;
  profileType: string;
  photo: string;
  permissions: string[];
  role?: {
    uniqueId: string;
    name: string;
    isSuperAdmin: boolean;
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  logout: () => {},
  hasPermission: () => false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedToken = localStorage.getItem('access_token');
    if (storedToken) {
      setToken(storedToken);
      fetchProfile(storedToken);
    } else {
      setLoading(false);
      if (!pathname.startsWith('/login')) {
        router.push('/login');
      }
    }
  }, []);

  const fetchProfile = async (currentToken: string) => {
    try {
      const data: any = await client.request(OPERATIONS.GET_MY_PROFILE, {}, currentToken);
      if (data?.myProfile?.data) {
        setUser(data.myProfile.data);
      } else {
        throw new Error('Failed to load profile');
      }
    } catch (err) {
      console.error('Profile fetch error', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (newToken: string) => {
    localStorage.setItem('access_token', newToken);
    setToken(newToken);
    await fetchProfile(newToken);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  const hasPermission = (permission: string) => {
    if (!user) return false;
    if (user.role?.isSuperAdmin) return true;
    return user.permissions?.includes(permission) || false;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};
