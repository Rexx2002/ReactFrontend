"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: number
  name: string
  email: string
  role: "admin" | "user"
  created_at: string
  reviews_count?: number
  average_rating?: number
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (user: User, token: string) => void
  logout: () => void
  loading: boolean
  updateUser: (userData: Partial<User>) => void
  authError: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  // Al iniciar, recupera sesión de localStorage y valida el token
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedToken = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");
      console.log("AuthProvider mounted");
      console.log("savedToken:", savedToken);
      console.log("savedUser:", savedUser);

      if (savedToken && savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          setToken(savedToken);
          setUser(userData);
          console.log("User loaded from localStorage:", userData);
          
          // Verificar token en background, pero no bloquear la UI
          verifyToken(savedToken);
        } catch (error) {
          // Si hay error al parsear, limpiar datos
          console.log("Error parseando user:", error);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
          setToken(null);
        } finally {
          setLoading(false);
        }
      } else {
        console.log("No saved credentials found");
        setLoading(false);
      }
    }
  }, []);

  // Si verifyToken falla, también termina loading
  const verifyToken = async (tokenToVerify: string) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${tokenToVerify}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        // Solo limpiar sesión si es un error de autenticación (401), no de conexión
        if (response.status === 401) {
          console.log("verifyToken: Token inválido (401), ejecutando logout");
          setAuthError("Tu sesión ha expirado. Por favor, inicia sesión de nuevo.");
          logout();
        } else {
          console.log("verifyToken: Error de servidor:", response.status);
          setAuthError("Error del servidor. Manteniendo sesión local.");
          // No hacer logout en errores del servidor, mantener sesión local
        }
      } else {
        const data = await response.json();
        if (data.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
          setAuthError(null);
        }
      }
    } catch (error) {
      console.error("Error verifying token:", error);
      console.log("Error de conexión, manteniendo sesión local");
      setAuthError("Error de conexión. Usando datos de sesión local.");
      // No hacer logout en errores de conexión, mantener sesión local
    } finally {
      setLoading(false);
    }
  };

  const login = (userData: User, userToken: string) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem("token", userToken);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setLoading(false);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, updateUser, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
