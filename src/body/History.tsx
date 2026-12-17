import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "react-router";
import { API } from "../context/AuthContext";
import AiReport, { ScoreRing, type Analysis } from "../components/AiReport";

interface ScanItem {
  _id: string;
  url: string;
  isUp: boolean;
  score: number | null;
  responseTimeMs: number | null;
  apiCount: number;
  apiFailed: number;
  formCount: number;
  formFailed: number;
  analysis: Analysis | null;
  createdAt: string;
}

export default function History() {
  const client = useQueryClient();
  const [open, setOpen] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const res = await fetch(`${API}/history`, { credentials: "include" });
      if (!res.ok) throw new Error("Could not load history");
      const json = await res.json();
      return json.scans as ScanItem[];
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API}/history/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["history"] }),
  });

  const list = data ?? [];

  function delta(index: number): number | null {
    const cur = list[index];
    if (!cur || cur.score == null) return null;
    const prev = list.slice(index + 1).find((s) => s.url === cur.url && s.score != null);
    return prev ? cur.score - (prev.score as number) : null;
  }

  return (
    <div className="hero-background min-h-screen pt-12 pb-20">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-extrabold text-neutral-100">Scan history</h1>
          <Link
            to="/result"
            className="px-5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-neutral-950 text-sm font-semibold transition-colors"
          >
            New scan
          </Link>
        </div>

        {isLoading && <p className="text-neutral-400">Loading...</p>}
        {isError && <p className="text-red-400">Could not load your history.</p>}

        {!isLoading && !isError && list.length === 0 && (
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-10 text-center">
            <p className="text-neutral-200 font-semibold">No scans yet</p>
            <p className="text-sm text-neutral-500 mt-1">Run your first scan and it will show up here.</p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {list.map((scan, index) => {
            const d = delta(index);
            const isOpen = open === scan._id;
            return (
              <motion.div
                key={scan._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 8) * 0.05 }}
                className="rounded-2xl border border-teal-500/30 bg-linear-to-r from-teal-500/15 via-neutral-900 to-neutral-950 p-5"
              >
                <div className="flex items-center gap-4">
                  {scan.analysis ? (
                    <ScoreRing score={scan.analysis.healthScore} size={64} />
                  ) : (
                    <div className="h-16 w-16 shrink-0 rounded-full border border-neutral-700" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm text-neutral-100 truncate">{scan.url}</p>
                    <p className="text-xs text-neutral-500">{new Date(scan.createdAt).toLocaleString()}</p>
                    <p className="text-sm text-neutral-400 mt-1 truncate">{scan.analysis?.verdict ?? "No AI verdict"}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs font-mono">
                      <span className={scan.isUp ? "text-teal-400" : "text-red-400"}>{scan.isUp ? "Online" : "Down"}</span>
                      <span className="text-neutral-400">
                        {scan.apiCount - scan.apiFailed}/{scan.apiCount} APIs ok
                      </span>
                      <span className="text-neutral-400">
                        {scan.formCount - scan.formFailed}/{scan.formCount} forms ok
                      </span>
                      {d !== null && d !== 0 && (
                        <span className={d > 0 ? "text-teal-400" : "text-red-400"}>
                          {d > 0 ? "+" : ""}
                          {d} perf vs last scan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => setOpen(isOpen ? null : scan._id)}
                      className="text-sm text-teal-400 hover:text-teal-300"
                    >
                      {isOpen ? "Hide" : "View AI report"}
                    </button>
                    <button
                      onClick={() => remove.mutate(scan._id)}
                      disabled={remove.isPending}
                      className="text-xs text-neutral-500 hover:text-red-400 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-5">
                    <AiReport analysis={scan.analysis} fallback="No saved analysis for this scan." />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}