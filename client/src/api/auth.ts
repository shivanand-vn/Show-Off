import { apiFetch } from "./client";
import { User, Profile, Score } from "../types";

export type AuthResponse = {
  token: string;
  user: User;
  profile: Profile;
  score?: Score;
};

export const authApi = {
  signup: (data: { email: string; password: string; name?: string }) =>
    apiFetch<AuthResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMe: () =>
    apiFetch<{ user: User; profile: Profile; score: Score; stats: any }>("/auth/me"),
};
