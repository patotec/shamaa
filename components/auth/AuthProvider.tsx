'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/apiClient';

export interface Profile {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  wallet?: { balance_usd: string };
  vendor_profile?: any;
  full_name?: string; // Fallback
  phone: string;
  country: string;
  state_city: string;
  created_at: string;
}

interface AuthContextType {
  user: any | null; // For legacy supabase compatibility, usually not needed if we use profile
  session: any | null; // Mock session
  profile: Profile | null;
  loading: boolean;
  login: (tokens: { access: string; refresh: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  login: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchProfile = async () => {
    try {
      const res = await apiClient.get('/users/me/');
      // Map django user to profile for backward compatibility
      const data = res.data;
      setProfile({
        ...data,
        full_name: `${data.first_name} ${data.last_name}`.trim() || data.username
      });
    } catch (error) {
      setProfile(null);
    }
  };

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        await fetchProfile();
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = async (tokens: { access: string; refresh: string }) => {
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    await fetchProfile();
  };

  const signOut = async () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setProfile(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ 
      user: profile, // Alias user to profile
      session: profile ? { access_token: localStorage.getItem('access_token') } : null,
      profile, 
      loading, 
      login,
      signOut, 
      refreshProfile: fetchProfile 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
