import { useQuery } from "@tanstack/react-query";
import { Trophy, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { userApi } from "../api/user";
import { useAuth } from "../context/AuthContext";
import { AppShell, Avatar } from "../components/app/Shell";
import { initialsFrom, hueFrom } from "../lib/utils";

const medal = ["from-amber-300 to-orange-500", "from-slate-200 to-slate-400", "from-amber-600 to-amber-800"];

export default function Rankings() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => userApi.getLeaderboard(50),
  });

  return (
    <AppShell title="Global Leaderboard" subtitle="Top developers and towering skylines in the ShowOff Metropolis.">
      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading rankings…
        </div>
      ) : (data ?? []).length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-white/50 border border-white/5">
          No ranked citizens yet. Sync your GitHub to claim the top spot!
        </div>
      ) : (
        <div className="space-y-2">
          {(data ?? []).map((row, i) => {
            const name = row.display_name || row.github_username || "Anonymous";
            const isMe = row.user_id === user?.id;

            return (
              <div
                key={row.user_id}
                className={`glass flex items-center gap-4 rounded-2xl p-4 transition border border-white/5 ${
                  isMe ? "ring-neon" : "hover:bg-white/[0.06]"
                }`}
              >
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-sm font-bold ${
                    i < 3
                      ? `bg-gradient-to-br ${medal[i]} text-black`
                      : "border border-white/10 bg-white/[0.04] text-white/60"
                  }`}
                >
                  {i < 3 ? <Trophy className="h-4 w-4" /> : i + 1}
                </div>

                <Avatar
                  initials={initialsFrom(name)}
                  hue={hueFrom(row.user_id)}
                  size={40}
                  src={row.avatar_url}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 truncate text-sm font-semibold text-white">
                    {name} {isMe && <span className="rounded-md bg-purple-500/20 text-purple-300 px-1.5 py-0.5 text-[10px]">YOU</span>}
                  </div>
                  {row.github_username && (
                    <Link
                      to={`/city/${row.github_username}`}
                      className="text-xs text-white/50 hover:text-purple-300 hover:underline"
                    >
                      @{row.github_username}
                    </Link>
                  )}
                </div>

                <div className="text-right">
                  <div className="font-display text-sm font-bold text-gradient">
                    {row.total_score.toLocaleString()} pts
                  </div>
                  <div className="text-[11px] text-white/40">{row.rank_title} · Lv {row.level}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
