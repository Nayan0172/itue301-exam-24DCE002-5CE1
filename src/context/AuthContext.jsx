import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'swiftparcel-auth';

function readStoredAuth() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.token) {
      sessionStorage.removeItem(STORAGE_KEY);
      return { customer: null, token: null, role: null };
    }
    return {
      customer: parsed.customer ?? null,
      token: parsed.token,
      role: parsed.role ?? null,
    };
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  function login({ customer, token, role }) {
    if (!token || typeof token !== 'string') {
      throw new Error('The login response did not include a valid token.');
    }
    const nextAuth = { customer: customer ?? null, token, role: role ?? null };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setAuth({ customer: null, token: null, role: null });
  }

  const value = useMemo(() => ({ ...auth, login, logout }), [auth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider.');
  return context;
}
