import { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import apiClient from "../api/Client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Session Restoration: Runs once when the app loads/refreshes
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);

        // Extract the actual JWT string from the stored object
        const tokenString = parsedUser.token?.token || parsedUser.token;

        if (tokenString) {
          const decoded = jwtDecode(tokenString);

          // Re-hydrate the state with full details from the token
          setUser({
            ...parsedUser,
            name: decoded.sub, // Matches your login logic
            role: decoded.roles ? decoded.roles[0] : 'USER',
            userId: decoded.userId
          });

          // Re-attach token to axios for refreshed session requests
          axios.defaults.headers.common['Authorization'] = `Bearer ${tokenString}`;
        }
      } catch (e) {
        console.error("Session restore failed", e);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login Handler
   * Backend returns: { token: "eyJ..." }
   */
  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const response = await apiClient.post("http://localhost:9090/api/v1/auth/login", {
        email,
        password,
      });

      const tokenData = response.data; // This is { token: "..." }
      const tokenString = tokenData.token;

      const decoded = jwtDecode(tokenString);

      const userData = {
        email: email,
        token: tokenData,
        name: decoded.sub,      // Subject (usually username/email)
        role: decoded.roles[0], // First role in the array
        userId: decoded.userId,
        loginTime: new Date().toISOString(),
      };

      // Set global header for immediate subsequent calls
      axios.defaults.headers.common['Authorization'] = `Bearer ${tokenString}`;

      // Persist to LocalStorage and State
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);

      return { success: true, user: userData };
    } catch (err) {
      const message = err.response?.data?.message || err.message || "Login failed";
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setError(null);
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem("user");
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading,
    error,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  return useContext(AuthContext);
};