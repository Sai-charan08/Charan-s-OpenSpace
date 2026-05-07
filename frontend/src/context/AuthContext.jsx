import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("openspace_user") || "null"));
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("openspace_theme") || "light");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("openspace_theme", theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem("openspace_token");
    if (!token) return;

    api.get("/auth/me")
      .then(({ data }) => persistUser(data.user))
      .catch(() => {
        localStorage.removeItem("openspace_token");
        localStorage.removeItem("openspace_user");
        setUser(null);
      });
  }, []);

  const persist = (payload) => {
    localStorage.setItem("openspace_token", payload.token);
    localStorage.setItem("openspace_user", JSON.stringify(payload.user));
    setUser(payload.user);
  };

  const persistUser = (nextUser) => {
    localStorage.setItem("openspace_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", credentials);
      persist(data);
      toast.success("Welcome back to Charan's OpenSpace");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signup", payload);
      persist(data);
      toast.success("Your workspace is ready");
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("openspace_token");
    localStorage.removeItem("openspace_user");
    setUser(null);
    toast.success("Signed out");
  };

  const value = useMemo(() => ({
    user,
    loading,
    theme,
    isAdmin: user?.role === "Admin",
    login,
    signup,
    logout,
    persistUser,
    toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark"))
  }), [user, loading, theme]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
