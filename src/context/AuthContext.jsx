// NEW CODE:-
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";

// We keep this internal to the file to satisfy the "only export components" rule
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Session restore failed", e);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setError(null);
    setLoading(true);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      // Mock Users since the backend doesn't have a user API yet
      const MOCK_USERS = [
        {
          id: 1,
          email: "compliance@datavista.com",
          password: "password123",
          first_name: "John",
          last_name: "Doe",
          role: "compliance_officer"
        },
        {
          id: 2,
          email: "steward@datavista.com",
          password: "password123",
          first_name: "Jane",
          last_name: "Smith",
          role: "data_steward"
        },
        {
          id: 3,
          email: "marco@ferrari.it",
          password: "marco@123",
          first_name: "Marco",
          last_name: "Ferrari",
          role: "compliance_officer"
        }
      ];

      const foundUser = MOCK_USERS.find(
        (u) => u.email === email && u.password === password
      );

      if (!foundUser) {
        throw new Error("Invalid work email or password");
      }

      const userData = {
        ...foundUser,
        name: `${foundUser.first_name} ${foundUser.last_name}`,
        role: foundUser.role,
        loginTime: new Date().toISOString(),
      };

      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (err) {
      const message = err.message || "Login failed";
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setError(null);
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

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}