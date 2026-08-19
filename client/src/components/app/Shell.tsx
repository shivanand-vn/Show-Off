import { Link, useLocation, useNavigate } from "react-router-dom";
import { ReactNode } from "react";
import {
  LayoutGrid,
  Building2,
  Network as NetworkIcon,
  Trophy,
  Award,
  ShieldCheck,
  LogOut,
  Search,
  Sparkles,
  Crown,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { initialsFrom, hueFrom } from "../../lib/utils";

export const NAV_ITEMS = [
  { icon: LayoutGrid, label: "Dashboard", to: "/" },
  { icon: Building2, label: "My City", to: "/my-city" },
  { icon: NetworkIcon, label: "Network", to: "/network" },
  { icon: Trophy, label: "Rankings", to: "/rankings" },
  { icon: Award, label: "Achievements", to: "/achievements" },
  { icon: ShieldCheck, label: "Verify Certificate", to: "/verify" },
];

export function Avatar({
  initials,
  hue,
  size = 40,
  ring = false,
  src,
}: {
  initials: string;
  hue: number;
  size?: number;
  ring?: boolean;
  src?: string | null;
}) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {src ? (
        <img
          src={src}
          alt=""
          className={`h-full w-full rounded-full object-cover ${
            ring ? "ring-2 ring-purple-400 ring-offset-2 ring-offset-black" : ""
          }`}
          loading="lazy"
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center rounded-full font-display font-semibold text-white ${
            ring ? "ring-2 ring-purple-400 ring-offset-2 ring-offset-black" : ""
          }`}
          style={{
            background: `radial-gradient(circle at 30% 25%, hsl(${hue}, 80%, 65%), hsl(${hue + 30}, 80%, 45%))`,
            boxShadow: `0 6px 20px hsla(${hue}, 80%, 50%, 0.4)`,
            fontSize: size * 0.35,
          }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}

export function AppSidebar() {
  const { user, profile, score, logout } = useAuth();
  const location = useLocation();

  const meName = profile?.displayName || profile?.username || user?.email?.split("@")[0] || "You";
  const meInitials = initialsFrom(meName);
  const meHue = user ? hueFrom(user.id) : 270;
  const meRank = score?.rankTitle ?? "Newcomer";
  const meLevel = score?.level ?? 1;
  const scorePct = Math.min(100, ((score?.totalScore ?? 0) / 9000) * 100);

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-white/5 bg-black/40 px-4 py-5 backdrop-blur-xl">
      <Link to="/" className="flex items-center gap-2.5 px-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-[0_0_20px_rgba(168,85,247,0.6)]">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-display text-xl font-bold tracking-tight text-white">ShowOff</span>
      </Link>

      {/* User profile pill */}
      <div className="mt-6 flex items-center gap-3 rounded-2xl glass p-3 border border-white/10">
        <Avatar initials={meInitials} hue={meHue} size={42} ring src={profile?.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 truncate text-sm font-semibold text-white">
            {meName} {meLevel >= 4 && <Crown className="h-3 w-3 text-amber-300" />}
          </div>
          <div className="truncate text-[11px] text-white/60">{meRank}</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] text-white/50">Level {meLevel}</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400"
                style={{ width: `${scorePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation menu */}
      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((it) => {
          const Icon = it.icon;
          const active = location.pathname === it.to;
          return (
            <Link
              key={it.label}
              to={it.to}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                active
                  ? "bg-gradient-to-r from-purple-600/40 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-purple-400" : ""}`} />
              <span className="font-medium">{it.label}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="mt-4 border-t border-white/5 pt-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}

export function TopBar({
  search,
  onSearch,
  placeholder = "Search developers, buildings, skills…",
}: {
  search?: string;
  onSearch?: (v: string) => void;
  placeholder?: string;
}) {
  const { user, profile } = useAuth();
  const meName = profile?.displayName || profile?.username || user?.email?.split("@")[0] || "You";

  return (
    <header className="flex items-center gap-4 border-b border-white/5 bg-black/20 px-8 py-4 backdrop-blur-xl">
      <div className="relative max-w-xl flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        <input
          value={search ?? ""}
          onChange={(e) => onSearch?.(e.target.value)}
          readOnly={!onSearch}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-4 text-xs placeholder:text-white/40 outline-none transition focus:border-purple-400 focus:bg-white/[0.06] focus:ring-2 focus:ring-purple-400/40"
        />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-3">
          <Avatar initials={initialsFrom(meName)} hue={user ? hueFrom(user.id) : 270} size={28} src={profile?.avatarUrl} />
          <span className="text-xs font-semibold text-white/90">{meName}</span>
        </div>
      </div>
    </header>
  );
}

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-screen w-screen overflow-hidden text-white bg-[#05050f]">
      <AppSidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div className="min-h-0 flex-1 overflow-y-auto px-8 py-7 scrollbar-none">
          <div className="mx-auto w-full max-w-6xl animate-fade-in">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-white/60">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
