import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, UserPlus, Github, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { userApi } from "../api/user";
import { AppShell, Avatar } from "../components/app/Shell";
import { initialsFrom, hueFrom } from "../lib/utils";

export default function Network() {
  const { data, isLoading } = useQuery({
    queryKey: ["network"],
    queryFn: () => userApi.getNetwork(),
  });

  const [tab, setTab] = useState<"followers" | "following">("followers");
  const list = tab === "followers" ? data?.followers ?? [] : data?.following ?? [];

  return (
    <AppShell title="GitHub Neighbours" subtitle="The developers living in the inner rings around your building.">
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass rounded-2xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-purple-500/10 text-purple-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-white/50">Followers</div>
              <div className="font-display text-xl font-bold text-white">
                {data?.stats?.followers ?? data?.followers.length ?? 0}
              </div>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-white/50">Following</div>
              <div className="font-display text-xl font-bold text-white">
                {data?.stats?.following ?? data?.following.length ?? 0}
              </div>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/10 text-sky-400">
              <Github className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs text-white/50">Neighbours Placed</div>
              <div className="font-display text-xl font-bold text-white">
                {(data?.followers.length ?? 0) + (data?.following.length ?? 0)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
        <button
          onClick={() => setTab("followers")}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition ${
            tab === "followers" ? "bg-white/15 text-white" : "text-white/50 hover:text-white"
          }`}
        >
          Followers
        </button>
        <button
          onClick={() => setTab("following")}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition ${
            tab === "following" ? "bg-white/15 text-white" : "text-white/50 hover:text-white"
          }`}
        >
          Following
        </button>
      </div>

      {isLoading ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-white/60">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your network…
        </div>
      ) : list.length === 0 ? (
        <div className="glass mt-6 rounded-2xl p-10 text-center text-sm text-white/50 border border-white/5">
          No neighbours found. Sync your GitHub from the dashboard to populate your neighborhood.
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((n) => (
            <Link
              key={`${n.direction}-${n.target_login}`}
              to={`/city/${n.target_login}`}
              className="glass flex items-center gap-3 rounded-2xl p-3.5 border border-white/5 transition hover:bg-white/[0.06]"
            >
              <Avatar
                initials={initialsFrom(n.target_login)}
                hue={hueFrom(n.target_login)}
                size={40}
                src={n.target_avatar_url}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-white">@{n.target_login}</div>
                <div className="text-[10px] text-purple-300">View Metropolis Skyline ↗</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
