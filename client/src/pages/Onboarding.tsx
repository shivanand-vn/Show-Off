import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Github, Linkedin, Code2, Loader2, ChevronRight, Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { userApi } from "../api/user";

const STEPS = [
  { id: 1, label: "GitHub", icon: Github, description: "Connect your GitHub account." },
  { id: 2, label: "LinkedIn", icon: Linkedin, description: "Add your LinkedIn profile URL." },
  { id: 3, label: "LeetCode", icon: Code2, description: "Add your LeetCode username." },
  { id: 4, label: "Build", icon: Sparkles, description: "Generate your 3D Metropolis." },
];

export default function Onboarding() {
  const { profile, updateLocalProfile, refreshMe } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [gh, setGh] = useState("");
  const [li, setLi] = useState("");
  const [lc, setLc] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      if (profile.onboardingCompleted) {
        navigate("/");
        return;
      }
      setGh(profile.githubUsername || "");
      setLi(profile.linkedinUrl || "");
      setLc(profile.leetcodeUsername || "");
      setStep(Math.max(1, Math.min(4, (profile.onboardingStep || 0) + 1)));
    }
  }, [profile, navigate]);

  async function next() {
    setLoading(true);
    try {
      if (step === 1 && gh.trim()) {
        await userApi.updateProfile({ githubUsername: gh.trim(), onboardingStep: 1 });
        updateLocalProfile({ githubUsername: gh.trim(), onboardingStep: 1 });
        // Sync GitHub right away
        await userApi.syncGithub(gh.trim());
      } else if (step === 2 && li.trim()) {
        await userApi.updateProfile({ linkedinUrl: li.trim(), onboardingStep: 2 });
        updateLocalProfile({ linkedinUrl: li.trim(), onboardingStep: 2 });
      } else if (step === 3 && lc.trim()) {
        await userApi.updateProfile({ leetcodeUsername: lc.trim(), onboardingStep: 3 });
        updateLocalProfile({ leetcodeUsername: lc.trim(), onboardingStep: 3 });
      }
      setStep((s) => s + 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to update step");
    } finally {
      setLoading(false);
    }
  }

  async function finish() {
    setLoading(true);
    try {
      await userApi.updateProfile({ onboardingCompleted: true, onboardingStep: 4 });
      updateLocalProfile({ onboardingCompleted: true, onboardingStep: 4 });
      await refreshMe();
      toast.success("Welcome to ShowOff! Your metropolis is ready.");
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "Failed to complete onboarding");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#05050f] p-4 text-white">
      <div className="relative w-full max-w-lg rounded-3xl border border-purple-500/20 bg-black/60 p-8 shadow-2xl backdrop-blur-2xl animate-fade-in">
        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-white/10 pb-6">
          {STEPS.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className={`grid h-8 w-8 place-items-center rounded-xl text-xs font-bold ${
                  step === s.id
                    ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg"
                    : step > s.id
                    ? "bg-emerald-500 text-black"
                    : "border border-white/10 bg-white/5 text-white/40"
                }`}
              >
                {step > s.id ? <Check className="h-4 w-4" /> : s.id}
              </div>
              <span className="hidden text-xs font-medium sm:inline">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="mt-8">
          {step === 1 && (
            <div>
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-fuchsia-500/10 text-fuchsia-400">
                  <Github className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">Connect GitHub</h2>
                  <p className="text-xs text-white/60">Generate your skyline from repositories & stars.</p>
                </div>
              </div>
              <div className="mt-6">
                <label className="text-xs text-white/70">GitHub Username</label>
                <input
                  value={gh}
                  onChange={(e) => setGh(e.target.value)}
                  placeholder="e.g. torvalds"
                  className="mt-1 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-400">
                  <Linkedin className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">Connect LinkedIn</h2>
                  <p className="text-xs text-white/60">Showcase career experience & positions.</p>
                </div>
              </div>
              <div className="mt-6">
                <label className="text-xs text-white/70">LinkedIn Profile URL</label>
                <input
                  value={li}
                  onChange={(e) => setLi(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="mt-1 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/10 text-amber-400">
                  <Code2 className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">Connect LeetCode</h2>
                  <p className="text-xs text-white/60">Unlock algorithm power and problem stats.</p>
                </div>
              </div>
              <div className="mt-6">
                <label className="text-xs text-white/70">LeetCode Username</label>
                <input
                  value={lc}
                  onChange={(e) => setLc(e.target.value)}
                  placeholder="e.g. your_handle"
                  className="mt-1 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-[0_0_30px_rgba(168,85,247,0.6)]">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold">Ready to Explore</h2>
              <p className="mt-2 text-xs text-white/60">
                Your credentials have been computed into architectural blueprints. Enter the city!
              </p>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-8 flex items-center justify-between">
          {step < 4 ? (
            <>
              <button
                onClick={() => setStep(step + 1)}
                className="text-xs text-white/40 hover:text-white"
              >
                Skip for now
              </button>
              <button
                onClick={next}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-2.5 text-xs font-semibold shadow-lg hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Next <ChevronRight className="h-4 w-4" /></>}
              </button>
            </>
          ) : (
            <button
              onClick={finish}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-xs font-semibold shadow-lg hover:from-purple-500 hover:to-indigo-500"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enter Metropolis 🚀"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
