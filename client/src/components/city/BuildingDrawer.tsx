import { useState } from "react";
import { X, ExternalLink, Award, Sparkles, FileText, CheckCircle2, Navigation } from "lucide-react";
import { PlacedBuilding } from "../../types";
import { DISTRICT_META } from "../../lib/scoring";
import { exportApi } from "../../api/export";
import { CertificateModal } from "../app/CertificateModal";

type Props = {
  building: PlacedBuilding | null;
  meLogin: string | null;
  onClose: () => void;
  onFlyTo: (x: number, z: number) => void;
};

export function BuildingDrawer({ building, meLogin, onClose, onFlyTo }: Props) {
  const [showCert, setShowCert] = useState(false);
  if (!building) return null;

  const district = DISTRICT_META[building.district] || DISTRICT_META.general;
  const username = building.github_login || building.display_name || "developer";

  return (
    <>
      <div className="glass-strong pointer-events-auto absolute bottom-5 left-5 top-24 z-30 flex w-80 flex-col overflow-hidden rounded-3xl border border-white/15 p-5 shadow-2xl animate-fade-in backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
            {district.label} District
          </span>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Header Profile */}
        <div className="mt-4 flex items-center gap-3">
          <div
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-xl font-bold text-white shadow-lg"
            style={{
              background: `radial-gradient(circle at 30% 25%, ${district.color}, #1a103a)`,
            }}
          >
            {building.avatar_url ? (
              <img src={building.avatar_url} alt="" className="h-full w-full rounded-2xl object-cover" />
            ) : (
              username.slice(0, 2).toUpperCase()
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-lg font-bold text-white">
              {building.display_name || `@${username}`}
            </h3>
            {building.github_login && (
              <a
                href={`https://github.com/${building.github_login}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs text-white/60 hover:text-white"
              >
                @{building.github_login} <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Level & Rank */}
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/[0.04] p-3 border border-white/5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/40">Rank &amp; Title</div>
            <div className="text-sm font-semibold text-white">{building.rank_title}</div>
          </div>
          <div className="text-right">
            <div className="font-display text-xl font-bold text-gradient">L{building.level}</div>
            <div className="text-[10px] text-white/40">Score: {building.total_score.toLocaleString()}</div>
          </div>
        </div>

        {/* Architecture Specs */}
        <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Skyline Architecture</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <span className="text-white/40">Height</span>
              <p className="mt-0.5 font-semibold text-white">{Math.round(building.height)}m</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <span className="text-white/40">Footprint</span>
              <p className="mt-0.5 font-semibold text-white">{Math.round(building.width)}m²</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <span className="text-white/40">Spires</span>
              <p className="mt-0.5 font-semibold text-white">{building.architecture?.spires ?? 0}</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-2.5">
              <span className="text-white/40">Glass Facade</span>
              <p className="mt-0.5 font-semibold text-white">
                {Math.round((building.architecture?.glassRatio ?? 0.3) * 100)}%
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
          <button
            onClick={() => onFlyTo(building.x, building.z)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-xs font-semibold hover:bg-white/15"
          >
            <Navigation className="h-3.5 w-3.5" /> Center Camera
          </button>

          {building.github_login && (
            <button
              onClick={() => setShowCert(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-purple-500/25 hover:from-purple-500 hover:to-indigo-500"
            >
              <FileText className="h-3.5 w-3.5" /> View Cryptographic Certificate
            </button>
          )}
        </div>
      </div>

      {showCert && building.github_login && (
        <CertificateModal username={building.github_login} onClose={() => setShowCert(false)} />
      )}
    </>
  );
}
