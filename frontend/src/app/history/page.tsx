"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldAlert, Calendar, FileText, Activity,
  ExternalLink, Loader2, ClipboardX
} from "lucide-react";
import { getScanHistory, clearScanHistory, ScanRecord } from "../../lib/scan-history";

function ScoreChip({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-brand-success" :
    score >= 60 ? "text-brand-purple"  : "text-brand-warning";
  return (
    <span className={`text-base font-black tabular-nums ${color}`}>
      {score}<span className="text-text-muted font-bold text-xs"> / 100</span>
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

// ─── Skeleton row ────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-border-glass animate-pulse">
      <td className="px-8 py-5"><div className="h-3 w-36 rounded bg-border-glass" /></td>
      <td className="px-8 py-5"><div className="h-3 w-72 rounded bg-border-glass" /></td>
      <td className="px-8 py-5 text-right"><div className="h-3 w-16 rounded bg-border-glass ml-auto" /></td>
    </tr>
  );
}

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const [records, setRecords]   = useState<ScanRecord[]>([]);
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState(0);
  const router = useRouter();

  useEffect(() => {
    getScanHistory(200).then((data) => {
      setRecords(data);
      setLoading(false);
    });
  }, []);

  const totalPages = Math.ceil(records.length / PAGE_SIZE);
  const visible    = records.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  function viewResult(record: ScanRecord) {
    sessionStorage.setItem("analysisResult", JSON.stringify(record.full_result));
    router.push("/results");
  }

  return (
    <div className="min-h-screen bg-bg-primary pb-16 px-6 sm:px-12 lg:px-24 transition-colors duration-300">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto pt-10 mb-10 animate-in slide-in-from-top-4 fade-in duration-700">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-10 h-10 rounded-xl bg-brand-purple/20 flex items-center justify-center
                          text-brand-purple border border-brand-purple/30">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-text-primary">Scan History</h1>
        </div>
        <div className="flex items-center justify-between pl-14">
          <p className="text-text-secondary font-medium">
            {loading ? "Loading your analyses…" : `${records.length} scan${records.length !== 1 ? "s" : ""} on record`}
          </p>
          {!loading && records.length > 0 && (
            <button
              onClick={async () => {
                const confirmed = confirm("Are you sure you want to permanently delete all your scan history? This action cannot be undone.");
                if (confirmed) {
                  setLoading(true);
                  await clearScanHistory();
                  setRecords([]);
                  setPage(0);
                  setLoading(false);
                }
              }}
              className="flex items-center gap-2 px-4 py-2 bg-brand-error/10 text-brand-error font-bold rounded-lg hover:bg-brand-error/20 transition-colors text-sm"
            >
              <ClipboardX className="w-4 h-4" /> Clear Records
            </button>
          )}
        </div>
      </div>

      {/* ── Table Card ─────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto glass-card rounded-3xl overflow-hidden border border-border-glass
                      shadow-2xl animate-in slide-in-from-bottom-8 fade-in duration-1000">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-glass bg-bg-secondary/40">
                <th className="px-8 py-5 text-xs font-black text-text-muted uppercase tracking-widest">
                  <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Date & Time</div>
                </th>
                <th className="px-8 py-5 text-xs font-black text-text-muted uppercase tracking-widest">
                  <div className="flex items-center gap-2"><FileText className="w-4 h-4" /> Project / Summary</div>
                </th>
                <th className="px-8 py-5 text-xs font-black text-text-muted uppercase tracking-widest text-right">
                  <div className="flex items-center justify-end gap-2"><Activity className="w-4 h-4" /> Score</div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border-glass">
              {/* Loading skeletons */}
              {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {/* Empty state */}
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 text-text-muted">
                      <ClipboardX className="w-12 h-12 opacity-30" />
                      <p className="font-bold text-sm">No analyses yet.</p>
                      <p className="text-xs">Run your first scan on the <span className="text-brand-purple font-bold">Analyze</span> page.</p>
                    </div>
                  </td>
                </tr>
              )}

              {/* Real rows */}
              {!loading && visible.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => viewResult(item)}
                  className="group hover:bg-brand-purple/[0.03] transition-colors cursor-pointer"
                >
                  <td className="px-8 py-5 text-sm font-medium text-text-secondary whitespace-nowrap">
                    {formatDate(item.created_at)}
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm font-black text-text-primary group-hover:text-brand-purple transition-colors mb-0.5">
                      {item.project_name}
                    </p>
                    {item.summary && (
                      <p className="text-xs text-text-muted line-clamp-1">{item.summary}</p>
                    )}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <ScoreChip score={item.overall_score} />
                      <ExternalLink className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-60 transition-opacity" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ───────────────────────────────────────────────── */}
        <div className="px-8 py-5 border-t border-border-glass flex justify-between items-center
                        text-xs font-bold text-text-muted tracking-widest uppercase">
          <span>
            {loading ? (
              <span className="flex items-center gap-2"><Loader2 className="w-3 h-3 animate-spin" /> Loading…</span>
            ) : (
              records.length > 0
                ? `Showing ${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, records.length)} of ${records.length}`
                : "No records"
            )}
          </span>
          <div className="flex gap-6">
            <button
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              className="hover:text-brand-purple transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages - 1 || totalPages === 0}
              onClick={() => setPage(p => p + 1)}
              className="hover:text-brand-purple transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
