import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Github, ShieldCheck, Download, Loader2 } from "lucide-react";
import { userApi } from "../api/user";
import { exportApi } from "../api/export";
import { CertificateModal } from "../components/app/CertificateModal";

export default function PublicCity() {
  const { login } = useParams<{ login: string }>();
  const navigate = useNavigate();
  const [showCert, setShowCert] = useState(false);

  const { data: snapshot, isLoading, error } = useQuery({
    queryKey: ["public-snapshot", login],
    queryFn: () => userApi.getPublicSnapshot(login!),
    enabled: !!login,
  });

  if (isLoading) {
    return (
      <div className="grid h-screen w-screen place-items-center bg-[#05050f] text-white">
        <div className="flex items-center gap-3 text-purple-400">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading developer profile...</span>
        </div>
      </div>
    );
  }

  if (error || !snapshot) {
    return (
      <div className="grid h-screen w-screen place-items-center bg-[#05050f] p-4 text-white">
        <div className="max-w-md text-center">
          <h2 className="font-display text-2xl font-bold">Developer Not Found</h2>
          <p className="mt-2 text-sm text-white/60">Could not find GitHub developer @{login}.</p>
          <button
            onClick={() => navigate("/")}
            className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/15"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05050f] p-6 text-white">
      <div className="mx-auto max-w-4xl animate-fade-in">
        <button
          onClick={() => navigate(-1)}
          className="glass-strong mb-6 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-white/15"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {/* Profile Card */}
        <div className="glass relative overflow-hidden rounded-3xl border border-purple-500/20 p-8 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src={snapshot.user.avatar_url}
                alt=""
                className="h-20 w-20 rounded-2xl border-2 border-purple-400 object-cover shadow-lg"
              />
              <div>
                <h1 className="font-display text-3xl font-bold text-white">
                  {snapshot.user.name || snapshot.user.login}
                </h1>
                <p className="text-sm text-purple-300">
                  @{snapshot.user.login} • {snapshot.district.toUpperCase()} District
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-white/60">
                  <span>{snapshot.rank.title} (Level {snapshot.rank.level})</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-purple-400">Total Score</div>
              <div className="font-display text-4xl font-bold text-gradient">
                {snapshot.score.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-center">
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <div className="text-xs text-white/40">Repositories</div>
              <div className="mt-1 font-display text-2xl font-bold">{snapshot.reposCount}</div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <div className="text-xs text-white/40">Stars</div>
              <div className="mt-1 font-display text-2xl font-bold">{snapshot.stars.toLocaleString()}</div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <div className="text-xs text-white/40">Followers</div>
              <div className="mt-1 font-display text-2xl font-bold">{snapshot.user.followers.toLocaleString()}</div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => setShowCert(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-xs font-semibold text-white shadow-lg hover:from-purple-500 hover:to-indigo-500"
            >
              <ShieldCheck className="h-4 w-4" /> View Verified Cryptographic Certificate
            </button>

            <a
              href={exportApi.getPdfUrl(snapshot.user.login)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Download className="h-4 w-4" /> Download PDF
            </a>
          </div>
        </div>
      </div>

      {showCert && (
        <CertificateModal username={snapshot.user.login} onClose={() => setShowCert(false)} />
      )}
    </div>
  );
}
