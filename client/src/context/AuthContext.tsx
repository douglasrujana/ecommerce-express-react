/**
 * AUTH CONTEXT - Contexto de Autenticación
 * 
 * Maneja el estado de autenticación global de la aplicación.
 * Integrado con el sistema JWT del backend.
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  email: string;
  name?: string;
  role: 'user' | 'admin' | 'moderator';
  permissions: string[];
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrUser: string | User, passwordOrAccessToken?: string, refreshToken?: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');
      
      // Si hay usuario guardado, cargarlo inmediatamente
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error('Error parsing saved user:', e);
        }
      }
      
      if (token) {
        try {
          console.log('🔍 Checking authentication...');
          const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            console.log('✅ User authenticated:', data.data.user.email);
            setUser(data.data.user);
            // Guardar usuario en localStorage
            localStorage.setItem('user', JSON.stringify(data.data.user));
          } else {
            console.log('❌ Token invalid, clearing session');
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            setUser(null);
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (emailOrUser: string | User, passwordOrAccessToken?: string, refreshToken?: string) => {
    try {
      let userData: User;
      let accessToken: string;
      let refreshTokenValue: string;

      // Check if this is a direct login (with user object and tokens)
      if (typeof emailOrUser === 'object' && passwordOrAccessToken && refreshToken) {
        // Direct login from registration
        userData = emailOrUser;
        accessToken = passwordOrAccessToken;
        refreshTokenValue = refreshToken;
      } else if (typeof emailOrUser === 'string' && passwordOrAccessToken) {
        // Traditional login with email and password
        console.log('📡 Sending login request to:', `${API_URL}/auth/login`);
        console.log('📧 Email:', emailOrUser);
        
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: emailOrUser, password: passwordOrAccessToken }),
        });

        console.log('📥 Response status:', response.status);

        if (!response.ok) {
          const error = await response.json();
          console.error('❌ Login error response:', error);
          throw new Error(error.error?.message || 'Credenciales inválidas');
        }

        const data = await response.json();
        console.log('✅ Login successful:', data);
        userData = data.data.user;
        accessToken = data.data.tokens.accessToken;
        refreshTokenValue = data.data.tokens.refreshToken;
      } else {
        throw new Error('Invalid login parameters');
      }

      // Store tokens and user
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshTokenValue);
      localStorage.setItem('user', JSON.stringify(userData));

      // Set user
      setUser(userData);

      // Redirect based on role
      if (userData.role === 'admin' || userData.role === 'moderator') {
        navigate('/admin');
      } else {
        navigate('/account');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('👋 Logging out...');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const hasPermission = (permission: string): boolean => {
    return user?.permissions.includes(permission) || false;
  };

  const hasRole = (role: string): boolean => {
    return user?.role === role;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasPermission,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
