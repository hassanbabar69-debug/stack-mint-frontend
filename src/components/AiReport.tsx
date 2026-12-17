import { motion } from "framer-motion";

export interface Issue {
  title: string;
  severity: "critical" | "warning" | "info";
  cause: string;
  fix: string;
}

export interface Analysis {
  healthScore: number;
  verdict: string;
  summary: string;
  regression: string;
  issues: Issue[];
  quickWins: string[];
  followUps: string[];
}

const badge: Record<Issue["severity"], string> = {
  critical: "bg-red-500/15 text-red-300 border-red-500/30",
  warning: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  info: "bg-teal-500/15 text-teal-300 border-teal-500/30",
};

export function ScoreRing({ score, size = 96 }: { score: number; size?: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? "#2dd4bf" : score >= 50 ? "#fbbf24" : "#f87171";
  return (
    <div className="relative shrink-0" style={{ height: size, width: size }}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#262626" strokeWidth="7" />
        <motion.circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * score) / 100 }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="font-bold text-neutral-100" style={{ fontSize: size / 4 }}>{score}</span>
      </div>
    </div>
  );
}

export default function AiReport({ analysis, fallback }: { analysis: Analysis | null; fallback?: string }) {
  const shell =
    "relative overflow-hidden rounded-2xl border border-teal-500/30 bg-linear-to-br from-teal-500/10 via-neutral-900 to-neutral-950 p-6 shadow-xl shadow-teal-500/5";

  if (!analysis) {
    return (
      <div className={shell}>
        <p className="text-lg font-bold text-neutral-100">AI analysis</p>
        <p className="mt-3 text-sm text-neutral-300 whitespace-pre-wrap">{fallback ?? "No analysis available."}</p>
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className="absolute -top-16 -right-16 h-44 w-44 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

      <div className="relative flex items-center gap-5">
        <ScoreRing score={analysis.healthScore} />
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-teal-400">AI health check</p>
          <p className="text-xl font-bold text-neutral-100 leading-tight">{analysis.verdict}</p>
          <p className="mt-1 text-sm text-neutral-400">{analysis.summary}</p>
        </div>
      </div>

      {analysis.regression && (
        <p className="relative mt-4 text-xs text-neutral-400 border-l-2 border-teal-500/50 pl-3">{analysis.regression}</p>
      )}

      {analysis.issues.length > 0 && (
        <div className="relative mt-5 flex flex-col gap-3">
          {analysis.issues.map((issue, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-4"
            >
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${badge[issue.severity]}`}>
                  {issue.severity}
                </span>
                <p className="text-sm font-semibold text-neutral-100">{issue.title}</p>
              </div>
              <p className="mt-2 text-sm text-neutral-400">{issue.cause}</p>
              <p className="mt-1 text-sm text-neutral-300">
                <span className="text-teal-400 font-medium">Fix: </span>
                {issue.fix}
              </p>
            </motion.div>
          ))}
        </div>
      )}

      {analysis.quickWins.length > 0 && (
        <div className="relative mt-5">
          <p className="text-xs uppercase tracking-wider text-teal-400 mb-2">Quick wins</p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-300">
            {analysis.quickWins.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}