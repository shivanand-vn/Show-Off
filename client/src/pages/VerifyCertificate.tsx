import { useState } from "react";
import { ShieldCheck, CheckCircle2, XCircle, Search, Loader2, Key } from "lucide-react";
import { exportApi } from "../api/export";
import { AppShell } from "../components/app/Shell";
import { toast } from "sonner";

export default function VerifyCertificate() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [verifiedStatus, setVerifiedStatus] = useState<boolean | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    setResult(null);
    setVerifiedStatus(null);

    try {
      const data = await exportApi.getCertificateData(username.trim());
      setResult(data);

      const verification = await exportApi.verifySignature({
        payload: data.payload,
        signatureBase64: data.signature.signatureBase64,
        publicKeyPem: data.signature.publicKeyPem,
      });

      setVerifiedStatus(verification.valid);
      if (verification.valid) {
        toast.success("Certificate is verified authentic with RSA-SHA256 signature!");
      } else {
        toast.error("Signature verification failed.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to find certificate");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell
      title="Cryptographic Certificate Verifier"
      subtitle="Verify digital signatures (RSA-SHA256 / PKI) of developer profiles and city passports."
    >
      <div className="max-w-3xl space-y-6">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="glass rounded-3xl p-6 border border-purple-500/20">
          <label className="text-xs font-semibold text-white/70">Verify Developer by GitHub Username</label>
          <div className="mt-2 flex gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. torvalds, gaearon, or your username"
                className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 font-semibold text-xs text-white shadow-lg hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              Verify Now
            </button>
          </div>
        </form>

        {/* Results Card */}
        {result && (
          <div className="glass rounded-3xl p-6 border border-white/10 animate-fade-in space-y-6">
            {/* Status Banner */}
            <div
              className={`flex items-center gap-3 rounded-2xl p-4 border ${
                verifiedStatus
                  ? "border-emerald-500/30 bg-emerald-950/30 text-emerald-400"
                  : "border-rose-500/30 bg-rose-950/30 text-rose-400"
              }`}
            >
              {verifiedStatus ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
              <div>
                <h3 className="text-sm font-bold">
                  {verifiedStatus ? "CRYPTOGRAPHICALLY AUTHENTIC & VALID" : "SIGNATURE INVALID"}
                </h3>
                <p className="text-xs opacity-80">
                  {verifiedStatus
                    ? "Signed by ShowOff Metropolis Authority with 2048-bit RSA PKI key."
                    : "The payload does not match the signature or has been tampered with."}
                </p>
              </div>
            </div>

            {/* Developer Details */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white/[0.03] p-4 text-xs">
              <div>
                <span className="text-white/40">Developer:</span>
                <p className="font-semibold text-white">
                  {result.payload.developer.displayName || result.payload.developer.username} (@{result.payload.developer.username})
                </p>
              </div>
              <div>
                <span className="text-white/40">Certificate ID:</span>
                <p className="font-mono font-semibold text-purple-300">{result.payload.certificateId}</p>
              </div>
              <div>
                <span className="text-white/40">District:</span>
                <p className="font-semibold text-white">{result.payload.developer.district.toUpperCase()}</p>
              </div>
              <div>
                <span className="text-white/40">ShowOff Score:</span>
                <p className="font-semibold text-gradient">{result.payload.developer.totalScore.toLocaleString()} pts</p>
              </div>
            </div>

            {/* Key & Fingerprint Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-black/40 px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-white/50">
                  <Key className="h-3.5 w-3.5 text-purple-400" /> Public Key Fingerprint (SHA-256):
                </span>
                <span className="font-mono text-sky-400">{result.signature.fingerprint}</span>
              </div>
              <div className="rounded-xl bg-black/40 p-3.5">
                <span className="text-[11px] text-white/40">Digital Signature (Base64):</span>
                <p className="mt-1 break-all font-mono text-[10px] text-emerald-300">
                  {result.signature.signatureBase64}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
