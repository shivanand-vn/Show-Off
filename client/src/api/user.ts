import { apiFetch } from "./client";
import { Profile } from "../types";

export const userApi = {
  updateProfile: (data: Partial<Profile>) =>
    apiFetch<{ profile: Profile }>("/users/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  getProfile: (username: string) =>
    apiFetch<{ profile: Profile; score: any; building: any }>(`/users/profile/${username}`),

  syncGithub: (username?: string) =>
    apiFetch<{
      success: boolean;
      login: string;
      score: number;
      rank: string;
      level: number;
      district: string;
      architecture: any;
    }>("/github/sync", {
      method: "POST",
      body: JSON.stringify({ username }),
    }),

  getPublicSnapshot: (login: string) =>
    apiFetch<any>(`/github/snapshot/${login}`),

  getLeaderboard: (limit = 50) =>
    apiFetch<
      Array<{
        user_id: string;
        total_score: number;
        github_score: number;
        level: number;
        rank_title: string;
        display_name: string | null;
        github_username: string | null;
        avatar_url: string | null;
      }>
    >(`/leaderboard/rankings?limit=${limit}`),

  getNetwork: () =>
    apiFetch<{
      followers: Array<{ target_login: string; direction: string; target_avatar_url: string | null }>;
      following: Array<{ target_login: string; direction: string; target_avatar_url: string | null }>;
      stats: { followers: number; following: number; username: string } | null;
    }>("/leaderboard/network"),

  getAchievements: () =>
    apiFetch<
      Array<{
        id: string;
        name: string;
        description: string;
        category: string;
        metric: string;
        target: number;
        points: number;
        icon: string;
        value: number;
        unlocked: boolean;
        pct: number;
      }>
    >("/leaderboard/achievements"),
};
