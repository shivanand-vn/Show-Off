import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Profile, Score } from "../types";
import { authApi } from "../api/auth";

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  score: Score | null;
  stats: any | null;
  loading: boolean;
  login: (token: string, user: User, profile: Profile, score?: Score) => void;
  logout: () => void;
  refreshMe: () => Promise<void>;
  updateLocalProfile: (p: Partial<Profile>) => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  score: null,
  stats: null,
  loading: true,
  login: () => {},
  logout: () => {},
  refreshMe: async () => {},
  updateLocalProfile: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [score, setScore] = useState<Score | null>(null);
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshMe() {
    const token = localStorage.getItem("showoff_token");
    if (!token) {
      setUser(null);
      setProfile(null);
      setScore(null);
      setStats(null);
      setLoading(false);
      return;
    }
    try {
      const data = await authApi.getMe();
      setUser(data.user);
      setProfile(data.profile);
      setScore(data.score);
      setStats(data.stats);
    } catch {
      localStorage.removeItem("showoff_token");
      setUser(null);
      setProfile(null);
      setScore(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshMe();
  }, []);

  function login(token: string, u: User, p: Profile, s?: Score) {
    localStorage.setItem("showoff_token", token);
    setUser(u);
    setProfile(p);
    if (s) setScore(s);
  }

  function logout() {
    localStorage.removeItem("showoff_token");
    setUser(null);
    setProfile(null);
    setScore(null);
    setStats(null);
  }

  function updateLocalProfile(patch: Partial<Profile>) {
    setProfile((prev) => (prev ? { ...prev, ...patch } : null));
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        score,
        stats,
        loading,
        login,
        logout,
        refreshMe,
        updateLocalProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
