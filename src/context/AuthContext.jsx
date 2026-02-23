import { createContext, useState, useContext, useEffect } from "react";
import apiClient from "../api/Client";
import axios from "axios";

const AuthContext = createContext(null);

// API Base URL - update this to your Spring Boot server address
const API_BASE_URL = "http://localhost:9090/api/v1/auth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Session Restoration: Check localStorage on app load
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        
        // Re-attach token to axios default headers for all future requests
        if (parsedUser.token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${parsedUser.token}`;
        }
      } catch (e) {
        console.error("Session restore failed", e);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login using Email and Password
   * Backend endpoint: POST /api/v1/auth/login
   */
  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      // Send POST request with email/password payload
      const response = await axios.post("http://localhost:9090/api/v1/auth/login", {
        email,
        password,
      });

      // Your IdentityService returns a raw JWT string
      const token = response.data;

      // Create user session object
      // Note: You might want to decode the JWT here to get the actual name/role
      const userData = {
        email: email,
        token: token,
        loginTime: new Date().toISOString(),
      };

      // Set global axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Persist and update state
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      return { success: true, user: userData };
    } catch (err) {
      // Capture the specific error message from Spring Boot (ResponseStatusException)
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
    // Clear token from headers and storage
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

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}