import { config } from "../config/index.js";
import { db } from "../db/index.js";
import {
  pickTechDistrict,
  architectureFor,
  computeGithubScore,
  rankFor,
} from "./scoring.service.js";

const BASE = "https://api.github.com";
const TTL_MS = 6 * 60 * 60 * 1000; // 6 hours cache

export type GhUser = {
  login: string;
  id: number;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  followers: number;
  following: number;
  public_repos: number;
  public_gists: number;
  html_url: string;
};

export type GhRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  topics?: string[];
  pushed_at: string;
};

export type GhOrg = { login: string; avatar_url: string };
export type GhFollow = { login: string; id: number; avatar_url: string };

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "show-off-express-app",
    "x-github-api-version": "2022-11-28",
  };
  if (config.githubToken) {
    h.authorization = `Bearer ${config.githubToken}`;
  }
  return h;
}

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: headers() });
  if (res.status === 404) throw new Error("GitHub user not found");
  if (res.status === 403) throw new Error("GitHub rate limit exceeded — try adding a GITHUB_TOKEN to .env");
  if (!res.ok) throw new Error(`GitHub API returned status ${res.status}`);
  return (await res.json()) as T;
}

export class GithubService {
  static async fetchUser(login: string): Promise<GhUser> {
    return gh<GhUser>(`/users/${encodeURIComponent(login)}`);
  }

  static async fetchRepos(login: string): Promise<GhRepo[]> {
    const repos = await gh<GhRepo[]>(
      `/users/${encodeURIComponent(login)}/repos?per_page=100&sort=pushed&type=owner`,
    );
    return repos.filter((r) => !r.fork && !r.archived);
  }

  static async fetchOrgs(login: string): Promise<GhOrg[]> {
    try {
      return await gh<GhOrg[]>(`/users/${encodeURIComponent(login)}/orgs?per_page=20`);
    } catch {
      return [];
    }
  }

  static async fetchFollowers(login: string): Promise<GhFollow[]> {
    try {
      return await gh<GhFollow[]>(`/users/${encodeURIComponent(login)}/followers?per_page=50`);
    } catch {
      return [];
    }
  }

  static async fetchFollowing(login: string): Promise<GhFollow[]> {
    try {
      return await gh<GhFollow[]>(`/users/${encodeURIComponent(login)}/following?per_page=50`);
    } catch {
      return [];
    }
  }

  static async fetchLanguageAggregate(login: string, repos: GhRepo[]): Promise<Record<string, number>> {
    const top = repos.slice(0, 30);
    const results = await Promise.all(
      top.map((r) =>
        gh<Record<string, number>>(`/repos/${login}/${r.name}/languages`).catch(() => ({})),
      ),
    );
    const agg: Record<string, number> = {};
    for (const r of results) {
      for (const [k, v] of Object.entries(r)) {
        agg[k] = (agg[k] ?? 0) + v;
      }
    }
    return agg;
  }

  static async fetchRecentActivity(login: string): Promise<Array<{ week: string; count: number }>> {
    try {
      type Event = { created_at: string; type: string };
      const events = await gh<Event[]>(`/users/${encodeURIComponent(login)}/events/public?per_page=100`);
      const weeks: Record<string, number> = {};
      for (const e of events) {
        const d = new Date(e.created_at);
        const monday = new Date(d);
        monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        monday.setHours(0, 0, 0, 0);
        const key = monday.toISOString().slice(0, 10);
        weeks[key] = (weeks[key] ?? 0) + 1;
      }
      return Object.entries(weeks)
        .map(([week, count]) => ({ week, count }))
        .sort((a, b) => (a.week < b.week ? -1 : 1));
    } catch {
      return [];
    }
  }

  /**
   * Fetches full developer snapshot with intelligent caching.
   */
  static async getOrFetchSnapshot(login: string, forceRefresh = false): Promise<any> {
    const cleanLogin = login.trim().toLowerCase();
    const cached = await db.getSnapshot(cleanLogin);

    if (
      !forceRefresh &&
      cached &&
      Date.now() - new Date(cached.fetchedAt).getTime() < TTL_MS
    ) {
      return cached.data;
    }

    const user = await this.fetchUser(cleanLogin);
    const repos = await this.fetchRepos(cleanLogin);
    const [orgs, followers, following, languages, activity] = await Promise.all([
      this.fetchOrgs(cleanLogin),
      this.fetchFollowers(cleanLogin),
      this.fetchFollowing(cleanLogin),
      this.fetchLanguageAggregate(cleanLogin, repos),
      this.fetchRecentActivity(cleanLogin),
    ]);

    const stars = repos.reduce((a, r) => a + r.stargazers_count, 0);
    const forks = repos.reduce((a, r) => a + r.forks_count, 0);
    const topics = Array.from(new Set(repos.flatMap((r) => r.topics ?? [])));
    const district = pickTechDistrict(languages, topics, stars, forks);
    const primaryLanguage = Object.entries(languages).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    const topRepos = repos
      .slice()
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 12)
      .map((r) => ({
        id: r.id,
        name: r.name,
        html_url: r.html_url,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
      }));

    const architecture = architectureFor({
      stars,
      forks,
      followers: user.followers,
      contributions: activity.reduce((a, e) => a + e.count, 0),
      repos: repos.length,
      primaryLanguage,
      languages,
      topics,
      hardLangs: Object.keys(languages).filter((l) =>
        ["rust", "c", "c++", "zig", "assembly"].includes(l.toLowerCase()),
      ),
      aiRepos: 0,
      activeStreakDays: 0,
      pinnedCount: topRepos.length,
    });

    const score = computeGithubScore({
      repos_count: repos.length,
      stars_total: stars,
      forks_total: forks,
      followers: user.followers,
      following: user.following,
      contributions_last_year: activity.reduce((a, e) => a + e.count, 0),
      organizations_count: orgs.length,
      languages_count: Object.keys(languages).length,
    });

    const rank = rankFor(score);

    const data = {
      user,
      reposCount: repos.length,
      stars,
      forks,
      followersList: followers,
      followingList: following,
      topRepos,
      languages,
      orgs,
      activity,
      district,
      architecture,
      score,
      rank,
    };

    await db.saveSnapshot(cleanLogin, data);
    return data;
  }
}
