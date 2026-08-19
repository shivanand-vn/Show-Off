import { useState, useEffect } from "react";
import { X, ShieldCheck, Download, CheckCircle2, Copy, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { exportApi } from "../../api/export";
import { CertificateData } from "../../types";
import { toast } from "sonner";

type Props = {
  username: string;
  onClose: () => void;
};

export function CertificateModal({ username, onClose }: Props) {
  const [data, setData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState<{ valid: boolean; fingerprint: string } | null>(null);

  useEffect(() => {
    exportApi
      .getCertificateData(username)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        toast.error("Failed to load certificate data: " + err.message);
        setLoading(false);
      });
  }, [username]);

  async function handleVerify() {
    if (!data) return;
    setVerifying(true);
    try {
      const res = await exportApi.verifySignature({
        payload: data.payload,
        signatureBase64: data.signature.signatureBase64,
        publicKeyPem: data.signature.publicKeyPem,
      });
      setVerifiedResult({ valid: res.valid, fingerprint: res.fingerprint });
      if (res.valid) {
        toast.success("RSA-SHA256 Cryptographic Signature is VALID and AUTHENTIC!");
      } else {
        toast.error("Cryptographic signature verification failed");
      }
    } catch (err: any) {
      toast.error("Verification error: " + err.message);
    } finally {
      setVerifying(false);
    }
  }

  function handleCopy(text: string, label: string) {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-fade-in">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-purple-500/30 bg-[#0a0a1a] p-6 shadow-[0_0_50px_rgba(168,85,247,0.25)] scrollbar-none">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {loading ? (
          <div className="grid h-64 place-items-center">
            <div className="flex items-center gap-3 text-purple-400">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Generating cryptographic certificate...</span>
            </div>
          </div>
        ) : data ? (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-[0_0_20px_rgba(168,85,247,0.5)]">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-400">
                  ShowOff Metropolis PKI
                </span>
                <h2 className="font-display text-2xl font-bold text-white">Official Developer Certificate</h2>
              </div>
            </div>

            {/* Profile Overview Card */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {data.payload.developer.displayName || `@${data.payload.developer.username}`}
                  </h3>
                  <p className="text-xs text-white/60">
                    GitHub: @{data.payload.developer.username} • {data.payload.developer.district.toUpperCase()} District
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-display text-xl font-bold text-gradient">
                    {data.payload.developer.totalScore.toLocaleString()} pts
                  </div>
                  <div className="text-[11px] text-purple-300">
                    {data.payload.developer.rankTitle} (Lv {data.payload.developer.level})
                  </div>
                </div>
              </div>
            </div>

            {/* Cryptographic PKI Details */}
            <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">RSA-SHA256 Digital Signature</span>
              </div>
              <p className="mt-1 text-[11px] text-white/60">
                Signed by ShowOff Metropolis Authority with 2048-bit RSA encryption to guarantee authenticity.
              </p>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-black/40 px-3 py-2">
                  <span className="text-white/40">Fingerprint:</span>
                  <span className="font-mono text-sky-400">{data.signature.fingerprint}</span>
                </div>
                <div className="rounded-xl bg-black/40 p-3">
                  <div className="flex items-center justify-between text-[11px] text-white/40">
                    <span>Signature Snippet:</span>
                    <button
                      onClick={() => handleCopy(data.signature.signatureBase64, "Digital Signature")}
                      className="flex items-center gap-1 text-purple-400 hover:underline"
                    >
                      <Copy className="h-3 w-3" /> Copy Full Signature
                    </button>
                  </div>
                  <p className="mt-1 break-all font-mono text-[10px] text-emerald-300">
                    {data.signature.signatureBase64.slice(0, 80)}...
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={exportApi.getPdfUrl(username)}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-xs font-semibold text-white shadow-lg shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500"
              >
                <Download className="h-4 w-4" /> Download PDF Certificate
              </a>

              <a
                href={exportApi.getBadgeUrl(username)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Download className="h-4 w-4" /> SVG Badge
              </a>

              <button
                onClick={handleVerify}
                disabled={verifying}
                className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50"
              >
                {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Verify Key
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
