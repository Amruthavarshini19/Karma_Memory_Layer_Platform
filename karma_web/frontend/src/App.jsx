import { useState, useEffect, useRef } from "react";
import { ArrowRight, Menu, X, GitBranch, Search, Plus, GitCommit, Check } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

// Custom slow ambient pulse — Tailwind's default animate-pulse is too fast for background atmosphere
const customStyles = `
@keyframes pulseSlow {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}
.animate-pulse-slow {
  animation: pulseSlow 6s ease-in-out infinite;
}
@keyframes barPulse {
  0%, 100% { transform: scaleY(1); opacity: 0.7; }
  50% { transform: scaleY(1.08); opacity: 1; }
}
.animate-bar-pulse {
  animation: barPulse 3.5s ease-in-out infinite;
  transform-origin: bottom;
}
`;

// ---------- Liquid glass card primitive ----------
function GlassCard({ children, className = "" }) {
  return (
    <div className={`relative rounded-2xl ${className}`}>
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: "rgba(255,255,255,0.02)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          boxShadow: "inset 0 1px 1px rgba(255,255,255,0.08)",
        }}
      />
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          padding: "1.4px",
          background:
            "linear-gradient(160deg, rgba(255,255,255,0.18), rgba(255,255,255,0.02) 40%, rgba(255,255,255,0.06) 100%)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// Ambient vertical light bars — evokes a data/commit pulse behind the hero.
// Heights are deterministic (seeded), not random-per-render, so it doesn't jump on re-render.
function LightBars() {
  const bars = useRef(
    Array.from({ length: 48 }, (_, i) => {
      const seed = Math.sin(i * 12.9898) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const height = 15 + frac * 70; // 15% - 85% of container height
      const isAccent = i % 7 === 0; // occasional green accent bar
      const delay = (frac * 4).toFixed(2);
      return { height, isAccent, delay, key: i };
    })
  ).current;

  return (
    <div className="absolute inset-0 flex items-end justify-between px-2 opacity-60">
      {bars.map((bar) => (
        <div
          key={bar.key}
          className="flex-1 mx-[1px] animate-bar-pulse"
          style={{
            height: `${bar.height}%`,
            background: bar.isAccent
              ? "linear-gradient(to top, rgba(94,210,156,0.55), rgba(94,210,156,0.05))"
              : "linear-gradient(to top, rgba(255,255,255,0.10), rgba(255,255,255,0.01))",
            animationDelay: `${bar.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
// ---------- Hero ----------
function Hero({ onTryIt }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#15130F]">
      {/* Grid lines */}
      {/* Ambient vertical light bars — signature background atmosphere */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <LightBars />
      </div>

      {/* Center glow */}
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none animate-pulse-slow"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(94,210,156,0.16), rgba(94,210,156,0) 70%)",
          filter: "blur(40px)",
        }}
      />

      {/* Bottom gradient for readability */}
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#15130F] to-transparent pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center gap-2">
          <GitBranch size={20} className="text-[#5ed29c]" strokeWidth={2.5} />
          <span className="text-white font-bold text-lg tracking-tight">karma</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm text-white/70" style={{ fontFamily: "Inter, sans-serif" }}>
          {["Demo", "How it works", "Cognee", "GitHub"].map((item) => (
            <a key={item} href="#" className="hover:text-[#5ed29c] transition-colors">
              {item}
            </a>
          ))}
        </nav>

        <button className="md:hidden text-white" onClick={() => setMenuOpen(true)}>
          <Menu size={24} />
        </button>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-[#15130F] flex flex-col items-center justify-center gap-8">
          <button className="absolute top-6 right-6 text-white" onClick={() => setMenuOpen(false)}>
            <X size={28} />
          </button>
          {["Demo", "How it works", "Cognee", "GitHub"].map((item) => (
            <a key={item} href="#" className="text-white text-2xl" onClick={() => setMenuOpen(false)}>
              {item}
            </a>
          ))}
        </div>
      )}

      {/* Hero content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-12 md:pt-16">
        {/* Floating decision card — the signature element */}
        <DecisionForkCard />

        <p
          className="mt-10 text-[11px] font-bold tracking-[0.18em] uppercase"
          style={{ color: "#5ed29c", fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          Memory layer for engineering decisions
        </p>

        <h1
          className="mt-4 uppercase font-extrabold tracking-tight text-white leading-[0.95]"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
          }}
        >
          YOUR CODE
          <br />
          <span style={{ fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontWeight: 400, textTransform: "none" }}>
            remembers
          </span>{" "}
          NOTHING<span className="text-[#5ed29c]">.</span>
        </h1>

        <p className="mt-6 max-w-lg text-sm text-white/60 leading-relaxed" style={{ fontFamily: "Inter, sans-serif" }}>
          Git tracks what changed. Karma tracks why — built on Cognee's memory
          graph, so the reasoning behind every decision survives long after the
          conversation that produced it.
        </p>

        <button
          onClick={onTryIt}
          className="mt-8 flex items-center gap-2 rounded-full bg-[#5ed29c] px-6 py-3 text-xs font-bold uppercase tracking-wide text-[#0d0c0a] hover:bg-[#7adcb0] transition-colors"
        >
          Ask Karma Why
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}

// The signature element: a decision card that visibly forks into its replacement.
// Loops continuously: idle (single card) -> fork apart -> hold -> reset -> repeat.
function DecisionForkCard() {
  const [phase, setPhase] = useState("idle"); // idle -> forking -> held -> idle

  useEffect(() => {
    let timers = [];
    function runCycle() {
      timers.push(setTimeout(() => setPhase("forking"), 1500));
      timers.push(setTimeout(() => setPhase("held"), 2300));
      timers.push(setTimeout(() => setPhase("idle"), 6500));
    }
    runCycle();
    const loop = setInterval(runCycle, 7500);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(loop);
    };
  }, []);

  const forked = phase === "forking" || phase === "held";

  return (
    <div className="relative flex items-center justify-center" style={{ minHeight: 180, width: 560 }}>
      {/* Card 1 — slides left on fork */}
      <div
        className="absolute transition-all ease-out"
        style={{
          transitionDuration: "900ms",
          left: forked ? "calc(50% - 280px)" : "50%",
          transform: "translateX(-50%)",
        }}
      >
        <GlassCard className="w-[250px] px-5 py-4">
          <div className="flex items-center gap-1.5 mb-2">
            <span
              className="text-[10px] font-bold tracking-widest uppercase transition-colors duration-700"
              style={{ color: forked ? "#8A9A8E" : "#5ed29c" }}
            >
              [{forked ? " SUPERSEDED " : " ACTIVE "}]
            </span>
          </div>
          <p className="text-[13px] text-white/90 leading-snug" style={{ fontFamily: "Inter, sans-serif" }}>
            Use Redis for the session cache
          </p>
          <p className="mt-2 text-[10px] text-white/40 font-mono">a3f29c1 · 3 commits</p>
        </GlassCard>
      </div>

      {/* Connecting line — draws in once forked */}
      <div
        className="absolute top-1/2 transition-all ease-out"
        style={{
          transitionDuration: "700ms",
          transitionDelay: "300ms",
          left: "calc(50% - 30px)",
          height: 1,
          width: forked ? 60 : 0,
          background: "linear-gradient(90deg, rgba(94,210,156,0.5), rgba(94,210,156,0.5))",
          opacity: forked ? 1 : 0,
        }}
      />

      {/* Card 2 — fades/slides in to the right on fork */}
      <div
        className="absolute transition-all ease-out"
        style={{
          transitionDuration: "900ms",
          transitionDelay: "150ms",
          left: "calc(50% + 30px)",
          opacity: forked ? 1 : 0,
          transform: forked ? "translateX(0)" : "translateX(-24px)",
        }}
      >
        <GlassCard className="w-[250px] px-5 py-4">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#5ed29c]">[ ACTIVE ]</span>
          </div>
          <p className="text-[13px] text-white/90 leading-snug" style={{ fontFamily: "Inter, sans-serif" }}>
            Moved off Redis to simplify infra
          </p>
          <p className="mt-2 text-[10px] text-white/40 font-mono">e7d401f · today</p>
        </GlassCard>
      </div>
    </div>
  );
}

// ---------- Functional panel: Ask ----------
function AskPanel() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleAsk() {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    try {
      const res = await fetch(`${API_BASE}/api/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setAnswer(data.answer);
    } catch (e) {
      setAnswer("Couldn't reach Karma's memory right now. Check the API connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Search size={16} className="text-[#5ed29c]" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wide">Ask Karma</h3>
      </div>
      <div className="flex gap-2">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          placeholder="Why did we choose Redis?"
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#5ed29c]/50"
        />
        <button
          onClick={handleAsk}
          disabled={loading}
          className="rounded-lg bg-[#5ed29c] px-4 py-2.5 text-xs font-bold uppercase text-[#0d0c0a] hover:bg-[#7adcb0] disabled:opacity-50 transition-colors"
        >
          {loading ? "..." : "Ask"}
        </button>
      </div>
      {loading && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/[0.03] border border-white/10 px-4 py-3 text-sm text-white/50">
          <span className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5ed29c] animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-[#5ed29c] animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-[#5ed29c] animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
          Karma is thinking...
        </div>
      )}
      {!loading && answer && (
        <div className="mt-4 rounded-lg bg-white/[0.03] border border-white/10 px-4 py-3 text-sm text-white/80 leading-relaxed">
          {answer}
        </div>
      )}
    </GlassCard>
  );
}

// ---------- Functional panel: Log a decision ----------
function LogPanel({ onLogged }) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  async function handleLog() {
    if (!summary.trim()) return;
    setLoading(true);
    try {
      await fetch(`${API_BASE}/api/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      setConfirmed(true);
      setSummary("");
      onLogged?.();
      setTimeout(() => setConfirmed(false), 2000);
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Plus size={16} className="text-[#5ed29c]" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wide">Log a decision</h3>
      </div>
      <textarea
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="We chose X over Y because..."
        rows={3}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#5ed29c]/50 resize-none"
      />
      <button
        onClick={handleLog}
        disabled={loading}
        className="mt-3 w-full rounded-lg bg-white/10 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-white/15 disabled:opacity-50 transition-colors"
      >
        {confirmed ? "✔ Saved" : loading ? "Saving..." : "Save decision"}
      </button>
    </GlassCard>
  );
}

// ---------- Functional panel: Sync repo ----------
function SyncPanel({ onSynced }) {
  const [repoPath, setRepoPath] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleSync() {
    if (!repoPath.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_BASE}/api/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo_path: repoPath }),
      });
      const data = await res.json();
      setStatus(`Synced ${data.decisions?.length ?? 0} decisions`);
      onSynced?.();
    } catch (e) {
      setStatus("Sync failed — check the repo path");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <GitCommit size={16} className="text-[#5ed29c]" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wide">Sync a repo</h3>
      </div>
      <div className="flex gap-2">
        <input
          value={repoPath}
          onChange={(e) => setRepoPath(e.target.value)}
          placeholder="/path/to/your/repo"
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#5ed29c]/50 font-mono"
        />
        <button
          onClick={handleSync}
          disabled={loading}
          className="rounded-lg bg-white/10 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-white/15 disabled:opacity-50 transition-colors"
        >
          {loading ? "..." : "Sync"}
        </button>
      </div>
      {status && <p className="mt-3 text-xs text-white/50">{status}</p>}
    </GlassCard>
  );
}

// ---------- Single timeline card, with inline supersede flow ----------
function TimelineCard({ decision, onSuperseded }) {
  const [expanded, setExpanded] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isActive = decision.status === "ACTIVE";

  async function handleSupersede() {
    if (!reason.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/supersede`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision_id: decision.id, reason }),
      });
      if (!res.ok) throw new Error("Supersede failed");
      setExpanded(false);
      setReason("");
      onSuperseded?.();
    } catch (e) {
      setError("Couldn't mark this superseded. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative">
      <div
        className="absolute -left-8 top-5 w-3.5 h-3.5 rounded-full border-2"
        style={{
          borderColor: isActive ? "#5ed29c" : "#8A9A8E",
          background: "#15130F",
        }}
      />
      <GlassCard
        className="px-5 py-4"
        style={{ borderLeft: `2px solid ${isActive ? "#5ed29c" : "#8A9A8E"}` }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span
            className="text-[10px] font-bold tracking-widest uppercase"
            style={{ color: isActive ? "#5ed29c" : "#8A9A8E" }}
          >
            [ {decision.status} ]
          </span>
          <span className="text-[10px] font-mono text-white/30">{decision.id}</span>
        </div>
        <p className="text-sm text-white/85 leading-snug">{decision.summary}</p>
        {decision.reason && (
          <p className="mt-1.5 text-xs text-white/40 italic">↳ {decision.reason}</p>
        )}

        {isActive && !expanded && (
          <button
            onClick={() => setExpanded(true)}
            className="mt-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-white/40 hover:text-[#5ed29c] transition-colors"
          >
            <GitBranch size={12} />
            Mark superseded
          </button>
        )}

        {isActive && expanded && (
          <div className="mt-3 pt-3 border-t border-white/10">
            <p className="text-[11px] text-white/40 mb-2">
              Why is this decision being replaced?
            </p>
            <div className="flex gap-2">
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSupersede()}
                placeholder="We moved off this approach because..."
                autoFocus
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#5ed29c]/50"
              />
              <button
                onClick={handleSupersede}
                disabled={submitting || !reason.trim()}
                className="rounded-lg bg-[#5ed29c] px-3 py-2 text-[11px] font-bold uppercase text-[#0d0c0a] hover:bg-[#7adcb0] disabled:opacity-40 transition-colors"
              >
                {submitting ? "..." : <Check size={14} />}
              </button>
              <button
                onClick={() => {
                  setExpanded(false);
                  setReason("");
                  setError(null);
                }}
                className="rounded-lg border border-white/10 px-3 py-2 text-[11px] font-bold uppercase text-white/40 hover:text-white/70 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
            {error && <p className="mt-2 text-[11px] text-red-400">{error}</p>}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

// ---------- Timeline / dashboard ----------
function Timeline({ decisions, onSuperseded }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | ACTIVE | SUPERSEDED

  const filtered = decisions.filter((d) => {
    const matchesStatus = statusFilter === "ALL" || d.status === statusFilter;
    const matchesQuery =
      query.trim() === "" || d.summary.toLowerCase().includes(query.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <div>
      {/* Controls — pure client-side filtering, no API calls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter decisions..."
          className="flex-1 min-w-[200px] bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#5ed29c]/50"
        />
        <div className="flex gap-1.5">
          {["ALL", "ACTIVE", "SUPERSEDED"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="px-3 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-colors"
              style={{
                background: statusFilter === s ? "rgba(94,210,156,0.15)" : "rgba(255,255,255,0.05)",
                color: statusFilter === s ? "#5ed29c" : "rgba(255,255,255,0.5)",
                border: `1px solid ${statusFilter === s ? "rgba(94,210,156,0.3)" : "rgba(255,255,255,0.08)"}`,
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="relative pl-8">
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-white/10" />
        {decisions.length === 0 && (
          <p className="text-sm text-white/30 py-8">
            No decisions yet. Sync a repo or log one above to get started.
          </p>
        )}
        {decisions.length > 0 && filtered.length === 0 && (
          <p className="text-sm text-white/30 py-8">No decisions match that filter.</p>
        )}
        <div className="space-y-4">
          {filtered.map((d) => (
            <TimelineCard key={d.id} decision={d} onSuperseded={onSuperseded} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Main app ----------
export default function KarmaApp() {
  const [decisions, setDecisions] = useState([]);
  const panelsRef = useRef(null);

  async function fetchDecisions() {
    try {
      const res = await fetch(`${API_BASE}/api/decisions`);
      const data = await res.json();
      setDecisions(data.decisions || []);
    } catch (e) {
      // API not reachable yet — fine on first load before backend is running
    }
  }

  useEffect(() => {
    fetchDecisions();
  }, []);

  return (
    <div className="bg-[#15130F] min-h-screen">
      <style>{customStyles}</style>
      <Hero onTryIt={() => panelsRef.current?.scrollIntoView({ behavior: "smooth" })} />

      <section ref={panelsRef} className="px-6 md:px-12 py-20 max-w-5xl mx-auto">
        <h2
          className="text-white text-2xl font-bold mb-8"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          The memory, live.
        </h2>

        <div className="grid md:grid-cols-2 gap-5 mb-12">
          <AskPanel />
          <LogPanel onLogged={fetchDecisions} />
        </div>

        <div className="mb-12">
          <SyncPanel onSynced={fetchDecisions} />
        </div>

        <h3
          className="text-white/50 text-xs font-bold uppercase tracking-widest mb-6"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          Decision timeline
        </h3>
        <Timeline decisions={decisions} onSuperseded={fetchDecisions} />
      </section>

      <footer className="px-6 md:px-12 py-10 border-t border-white/5 text-center text-xs text-white/30">
        Built on Cognee · WeMakeDevs Hackathon 2026
      </footer>
    </div>
  );
}
