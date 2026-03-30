import { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/api";

const API_URL = "/user";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // null = logged out
  const [loading, setLoading] = useState(true); // loading state

  // Load user from token on page refresh
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`${API_URL}/data`);

        if (response.data.success) {
          setUser(response.data.user);
        } else {
          // Token is invalid, remove it
          localStorage.removeItem("token");
          setUser(null);
        }
      } catch (error) {
        console.error("Error loading user:", error);
        // Token is invalid or expired, remove it
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (token, userData = null) => {
    localStorage.setItem("token", token);
    
    // If userData is provided (from login response), use it
    // Otherwise, fetch from backend
    if (userData) {
      setUser(userData);
    } else {
      try {
        const response = await api.get(`${API_URL}/data`);
        if (response.data.success) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth anywhere
export const useAuth = () => useContext(AuthContext);