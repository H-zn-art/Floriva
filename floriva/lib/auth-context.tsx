'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, UserProfile } from '@/lib/api';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = 'floriva_token';
const USER_KEY = 'floriva_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Restore session dari localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      // Pastikan cookie juga ter-set (bisa hilang setelah browser restart)
      document.cookie = `floriva_token=${savedToken}; path=/; max-age=${7 * 24 * 60 * 60}`;
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const result = await authApi.login(email, password);
      setToken(result.accessToken);
      setUser(result.user);
      localStorage.setItem(TOKEN_KEY, result.accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(result.user));
      // Set cookie agar proxy.ts bisa baca untuk route protection
      document.cookie = `floriva_token=${result.accessToken}; path=/; max-age=${7 * 24 * 60 * 60}`;

      // Redirect berdasarkan role
      if (result.user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/staf');
      }
    } catch (err: any) {
      const isNetworkError =
        err?.message?.includes('fetch') ||
        err?.message?.includes('NetworkError') ||
        err?.message?.includes('Failed');

      // Fallback cerdas offline jika server backend belum di-start
      if (isNetworkError) {
        if (email.toLowerCase() === 'admin@floriva.id' && password === 'admin123') {
          const demoAdminUser: UserProfile = {
            id: 'demo-admin-1',
            nama: 'Admin Floriva',
            email: 'admin@floriva.id',
            role: 'ADMIN',
          };
          const demoToken = 'demo-token-admin-' + Date.now();
          setToken(demoToken);
          setUser(demoAdminUser);
          localStorage.setItem(TOKEN_KEY, demoToken);
          localStorage.setItem(USER_KEY, JSON.stringify(demoAdminUser));
          document.cookie = `floriva_token=${demoToken}; path=/; max-age=${7 * 24 * 60 * 60}`;
          router.push('/admin');
          return;
        }

        if (
          (email.toLowerCase() === 'rina@floriva.id' && password === 'staf123') ||
          (email.toLowerCase() === 'budi@floriva.id' && password === 'staf123')
        ) {
          const demoStafUser: UserProfile = {
            id: email.toLowerCase().startsWith('rina') ? 'staff-2' : 'staff-3',
            nama: email.toLowerCase().startsWith('rina') ? 'Rina Kusuma' : 'Budi Santoso',
            email: email,
            role: 'STAF',
          };
          const demoToken = 'demo-token-staf-' + Date.now();
          setToken(demoToken);
          setUser(demoStafUser);
          localStorage.setItem(TOKEN_KEY, demoToken);
          localStorage.setItem(USER_KEY, JSON.stringify(demoStafUser));
          document.cookie = `floriva_token=${demoToken}; path=/; max-age=${7 * 24 * 60 * 60}`;
          router.push('/staf');
          return;
        }

        throw new Error(
          'Server backend (port 3001) sedang tidak aktif. Nyalakan backend (npm run start:dev) atau gunakan akun demo Admin (admin@floriva.id / admin123).'
        );
      }

      throw err;
    }
  };

  const logout = async () => {
    // Panggil endpoint logout ke backend agar aktivitas ter-log
    if (token && !token.startsWith('demo-token-')) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Abaikan error jaringan — logout tetap lanjut
      }
    }

    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    // Hapus cookie
    document.cookie = 'floriva_token=; path=/; max-age=0';

    // Redirect ke login yang sesuai
    if (user?.role === 'ADMIN') {
      router.push('/admin/login');
    } else {
      router.push('/staf/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan dalam AuthProvider');
  return ctx;
}

// Custom hook: ambil token dari localStorage (untuk server actions)
export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

