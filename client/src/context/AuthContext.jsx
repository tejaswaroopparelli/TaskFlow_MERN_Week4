import { createContext, useContext, useEffect, useState } from "react";
const C = createContext(null);
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [token, setToken] = useState(() => localStorage.getItem("taskflow_token")),
    [loading, setLoading] = useState(
      Boolean(localStorage.getItem("taskflow_token")),
    );
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setUser(d.user))
      .catch(() => {
        localStorage.removeItem("taskflow_token");
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);
  const authenticate = (d) => {
    localStorage.setItem("taskflow_token", d.token);
    setToken(d.token);
    setUser(d.user);
  };
  const logout = () => {
    localStorage.removeItem("taskflow_token");
    setToken(null);
    setUser(null);
  };
  return (
    <C.Provider value={{ user, token, loading, authenticate, logout }}>
      {children}
    </C.Provider>
  );
}
export const useAuth = () => useContext(C);
