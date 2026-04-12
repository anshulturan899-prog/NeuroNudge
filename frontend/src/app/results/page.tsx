"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, BadgeCheck, Terminal } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const SciFiRadarChart = ({ title, subTitle = "Reasons", score, issues, fixedCategories, scoreLabel = "Security Score" }: any) => {
  const plotData = fixedCategories.map((name: string, i: number) => {
    const actual = issues[i];
    return {
      label: name,
      actualIssueName: actual ? actual.issue : name,
      penalty: actual ? actual.penalty : 0,
    };
  });

  const cx = 250;
  const cy = 250;
  const radius = 165;

  const polygonPoints = plotData.map((d: any, i: number) => {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const normalized = d.penalty === 0 ? 0.08 : Math.min(d.penalty / 15, 1);
    const x = cx + radius * normalized * Math.cos(angle);
    const y = cy + radius * normalized * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  const drawGrid = (scale: number) => Array.from({ length: 5 }).map((_, i) => {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const x = cx + radius * scale * Math.cos(angle);
    const y = cy + radius * scale * Math.sin(angle);
    return `${x},${y}`;
  }).join(" ");

  const labels = plotData.map((d: any, i: number) => {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    let rMult = 1.18;
    // slightly shrink distance to prevent hard overflow
    if (i === 1 || i === 4) rMult = 1.15;
    const x = cx + radius * rMult * Math.cos(angle);
    const y = cy + radius * 1.15 * Math.sin(angle);
    return { x, y, label: d.label, isLeft: x < cx };
  });

  const gradId = title.replace(/\s+/g, '') + "Grad";

  return (
    <div className="relative w-full min-h-[450px] h-full flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-border-glass bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary shadow-xl group hover:-translate-y-1 transition-transform">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="absolute w-1 h-1 bg-brand-purple/40 rounded-full animate-pulse" style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${Math.random() * 3 + 2}s`
          }} />
        ))}
      </div>

      <div className="absolute top-4 w-full text-center z-20 px-4">
        <h2 className="text-[12px] font-bold text-brand-purple uppercase tracking-widest drop-shadow-md">
          {title}
        </h2>
      </div>

      <div className="relative w-full h-full flex items-center justify-center pt-8">

        <div className="absolute z-0 w-[450px] h-[450px] rounded-full border border-brand-purple/10 border-dashed animate-[spin_40s_linear_infinite] opacity-40 max-w-[80%] max-h-[80%]" />
        <div className="absolute z-0 w-[350px] h-[350px] rounded-full border-[1px] border-brand-purple/20 border-dotted animate-[spin_30s_linear_infinite_reverse] opacity-40 max-w-[65%] max-h-[65%]" />

        <div className="absolute z-40 w-[160px] glass-card rounded-xl border border-brand-purple/40 p-3 flex flex-col items-center gap-1 shadow-[0_0_30px_rgba(139,92,246,0.2)] backdrop-blur-2xl bg-bg-secondary/90 transition-all">
          <div className="text-center w-full relative pb-2 border-b border-border-glass">
            <div className="text-text-primary font-bold tracking-wider text-[9px] uppercase">{scoreLabel}</div>
            <div className="text-2xl font-black mt-1 text-transparent bg-clip-text bg-gradient-to-br from-text-primary to-brand-purple leading-none drop-shadow-md">
              {score} <span className="text-[10px] text-brand-purple/80 font-bold">/ 100</span>
            </div>
          </div>

          {plotData.filter((d: any) => d.penalty > 0).length > 0 && (
            <div className="flex flex-col gap-1 w-full pt-1">
              <div className="text-[8px] text-text-muted uppercase font-bold tracking-widest text-center mt-0 mb-1">{subTitle}</div>
              {plotData.filter((d: any) => d.penalty > 0).map((d: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center text-[9px] leading-relaxed group/item">
                  <span className="text-text-secondary truncate max-w-[80px]" title={d.actualIssueName}>{d.actualIssueName}</span>
                  <span className="text-[#EC4899] font-black drop-shadow-[0_0_5px_rgba(236,72,153,0.5)]">-{d.penalty}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="absolute inset-0 w-full h-full pointer-events-none p-4 flex items-center justify-center">
          {/* Extended viewBox guarantees outer labels do not crop horizontally or vertically */}
          <svg viewBox="-80 -40 660 580" className="w-full h-full max-w-[500px] max-h-[500px] overflow-visible z-10">

            <polygon points={drawGrid(1.0)} fill="none" stroke="rgba(139,92,246,0.3)" strokeWidth="1.5" />
            <polygon points={drawGrid(0.7)} fill="none" stroke="rgba(139,92,246,0.15)" strokeWidth="1" />
            <polygon points={drawGrid(0.4)} fill="none" stroke="rgba(139,92,246,0.05)" strokeWidth="1" />

            {Array.from({ length: 5 }).map((_, i) => {
              const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
              return <line key={i} x1={cx} y1={cy} x2={cx + radius * Math.cos(angle)} y2={cy + radius * Math.sin(angle)} stroke="rgba(139,92,246,0.2)" strokeWidth="1" />
            })}

            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(139, 92, 246, 0.4)" />
                <stop offset="100%" stopColor="rgba(236, 72, 153, 0.15)" />
              </linearGradient>
            </defs>

            <polygon
              points={polygonPoints}
              fill={`url(#${gradId})`}
              stroke="#A855F7"
              strokeWidth="2"
              className="drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]"
            />

            {plotData.map((d: any, i: number) => {
              if (d.penalty === 0) return null;
              const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
              const normalized = Math.min(d.penalty / 15, 1);
              const pX = cx + radius * normalized * Math.cos(angle);
              const pY = cy + radius * normalized * Math.sin(angle);

              return (
                <g key={'node' + i}>
                  <line x1={cx} y1={cy} x2={pX} y2={pY} stroke={`url(#${gradId})`} strokeWidth="2" />
                  <circle cx={pX} cy={pY} r="8" fill="rgba(168,85,247,0.3)" className="animate-ping" />
                  <circle cx={pX} cy={pY} r="3" fill="currentColor" stroke="#EC4899" strokeWidth="1.5" className="text-bg-secondary" />
                </g>
              )
            })}

            {labels.map((L: any, i: number) => (
              <text
                key={'lbl' + i}
                x={L.x}
                y={L.y}
                fill="currentColor"
                fontSize="18"
                fontWeight="bold"
                textAnchor={L.isLeft ? "end" : "start"}
                dominantBaseline="middle"
                className="drop-shadow-[0_0_8px_rgba(139,92,246,0.3)] text-text-primary"
              >
                {L.label}
              </text>
            ))}
          </svg>
        </div>
      </div>
    </div>
  )
}

export default function ResultsPage() {
  const [result, setResult] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const rawData = sessionStorage.getItem("analysisResult");
    if (rawData) {
      setResult(JSON.parse(rawData));
    } else {
      router.push("/analyze");
    }
  }, [router]);

  if (!result) return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-64px)]">
      <div className="animate-spin text-brand-purple">
        <ShieldAlert className="w-10 h-10" />
      </div>
    </div>
  );

  let displayMlScore = result.scores?.ml_score;
  let isAiFallback = false;

  if (displayMlScore === null || displayMlScore === "N/A" || displayMlScore === undefined) {
    if (result.ai_explanation?.ai_security_score && result.ai_explanation.ai_security_score !== "N/A") {
      displayMlScore = result.ai_explanation.ai_security_score;
      isAiFallback = true;
    } else {
      displayMlScore = Math.round((result.scores.security * 0.6) + (result.scores.misconfiguration * 0.4));
      isAiFallback = true;
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 pb-12 flex flex-col gap-8 relative">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-text-primary tracking-tight">Analysis Report</h1>
        <Link href="/analyze" className="px-4 py-2 border border-border-glass rounded-xl text-sm font-bold hover:bg-bg-secondary transition-colors text-text-primary">
          New Analysis
        </Link>
      </div>

      <div className="flex flex-col gap-6 w-full animate-in slide-in-from-bottom-8 fade-in duration-500">
        <div className="border hover:border-brand-purple/50 border-border-glass rounded-3xl p-8 bg-bg-secondary w-full shadow-2xl transition-all duration-300 relative overflow-hidden glass-card">
          <div className="flex items-center gap-4 mb-8 border-b border-border-glass pb-4 relative z-10">
            <ShieldAlert className="w-10 h-10 text-brand-success drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]" />
            <h2 className="text-3xl font-black text-text-primary tracking-tight">Analysis Complete</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10 w-full mb-6 items-stretch">

            <div className="col-span-1 h-full flex">
              <SciFiRadarChart
                title="Security Risk Distribution"
                score={result.scores.security}
                issues={result.issues.security}
                fixedCategories={["SQL Injection", "Hardcoded Secrets", "Config Weakness", "Debug Mode", "Open Port"]}
                subTitle="Reasons"
              />
            </div>

            <div className="col-span-1 h-full flex">
              <SciFiRadarChart
                title="Misconfiguration Risk Analysis"
                score={result.scores.misconfiguration}
                issues={result.issues.misconfiguration}
                fixedCategories={["AWS Misconfig", "Sensitive Info Leak", "Debug Settings", "Container Misconfig", "Database Exposure"]}
                subTitle="Misconfig's"
                scoreLabel="Misconfig Score"
              />
            </div>

            <div className="col-span-1 p-6 rounded-2xl glass-card flex flex-col items-center justify-center gap-2 hover:-translate-y-1 transition-transform border border-brand-success/20 bg-brand-success/5 shadow-[0_0_15px_rgba(74,222,128,0.1)] min-h-[150px]">
              <div className="text-xs font-bold text-brand-success uppercase tracking-wider text-center flex flex-col items-center justify-center gap-1">
                {isAiFallback ? <><span>AI Predicted</span><span className="opacity-70">(Fallback)</span></> : <><span>ML Predicted</span><span className="opacity-70">(C/C++)</span></>}
              </div>
              <div className="text-6xl font-black text-text-primary drop-shadow-md">{displayMlScore}</div>
            </div>

            <div className="col-span-1 p-6 rounded-2xl glass-card flex flex-col items-center justify-center gap-2 hover:-translate-y-1 transition-transform border border-brand-purple/20 bg-brand-purple/5 shadow-[0_0_15px_rgba(139,92,246,0.1)] min-h-[150px]">
              <div className="text-xs font-bold text-brand-purple uppercase tracking-wider text-center">Comprehensive<br />Score</div>
              <div className="text-6xl font-black text-text-primary drop-shadow-md">
                {result.scores.overall_score ?? (() => {
                  let total = result.scores.security + result.scores.misconfiguration;
                  let divisor = 2;
                  if (typeof result.scores.ml_score === 'number') {
                    total += result.scores.ml_score;
                    divisor = 3;
                  }
                  return Math.round(total / divisor);
                })()}
              </div>
            </div>
          </div>

          {/* ML CWE Banner */}
          {result.ml?.cwe && !["No Threat Detected", "ML_SKIPPED", "ML_TRAINING_IN_PROGRESS", "ML Engine Offline"].includes(result.ml.cwe) && (
            <div className="p-5 rounded-xl bg-brand-success/10 border border-brand-success/20 flex flex-col sm:flex-row items-center gap-5 shrink-0 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-success/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none group-hover:bg-brand-success/10 transition-colors" />
              <div className="w-12 h-12 rounded-full bg-brand-success/20 flex items-center justify-center border border-brand-success/30 shrink-0">
                <ShieldAlert className="w-6 h-6 text-brand-success" />
              </div>
              <div className="flex flex-col gap-1 relative z-10 w-full">
                <h3 className="text-xs font-bold text-brand-success tracking-widest uppercase">ML Threat Detection Engine</h3>
                <div className="text-sm font-medium text-text-primary leading-relaxed">
                  The custom local Random Forest model scanned your C/C++ architectural patterns and identified the dominating threat vector as:
                  <span className="inline-block mt-2 sm:mt-0 sm:ml-2 font-black px-3 py-1 bg-bg-primary text-brand-error border border-brand-error/20 rounded-md shadow-sm">
                    {result.ml.cwe}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-0 glass-card rounded-2xl overflow-hidden shadow-2xl shrink-0">
          <div className="p-5 border-b border-border-glass bg-bg-secondary/50">
            <h2 className="text-xl font-black flex items-center gap-3 text-text-primary">
              <ShieldAlert className="w-6 h-6 text-brand-error" />
              Vulnerabilities Detected
            </h2>
          </div>
          <div className="p-5 flex flex-col gap-3">
            {[...result.issues.security, ...result.issues.misconfiguration].length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center text-brand-success font-medium bg-brand-success/5 rounded-xl border border-brand-success/20">
                <BadgeCheck className="w-8 h-8 mb-2" />
                No security issues found! Pristine condition.
              </div>
            ) : (
              [...result.issues.security, ...result.issues.misconfiguration].map((issue: any, idx) => (
                <div key={idx} className="group flex items-center justify-between p-4 rounded-xl bg-bg-primary border border-border-glass hover:border-border-glass/60 transition-colors shadow-inner">
                  <div className="font-semibold text-text-primary text-base">{issue.issue}</div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs px-3 py-1.5 rounded-lg tracking-wider uppercase font-black ${issue.severity === "High" ? "bg-brand-error/10 text-brand-error border border-brand-error/20" :
                        issue.severity === "Medium" ? "bg-brand-warning/10 text-brand-warning border border-brand-warning/20" :
                          "bg-brand-info/10 text-brand-info border border-brand-info/20"
                      }`}>
                      {issue.severity}
                    </span>
                    <span className="text-sm font-bold text-text-muted py-1 flex items-center gap-1 group-hover:text-brand-error transition-colors">
                      -{issue.penalty} pts
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Explanation */}
        <div className="p-6 rounded-2xl bg-bg-secondary border border-border-glass shrink-0">
          <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-brand-purple" /> Minimal AI Explanation & Review
          </h3>
          <div className="text-text-secondary whitespace-pre-wrap leading-relaxed font-semibold">
            {result.ai_explanation?.explanation || (typeof result.ai_explanation === 'string' ? result.ai_explanation : 'No concise explanation provided.')}
          </div>
        </div>

        {/* AI Reflected Code Block */}
        {result.ai_explanation?.code_with_fixes && (
          <div className="p-6 rounded-2xl bg-bg-primary border border-border-glass relative overflow-hidden shadow-inner shrink-0 mb-8">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-warning to-brand-error opacity-50" />
            <h3 className="text-sm font-bold text-text-muted mb-4 uppercase tracking-widest flex items-center gap-2">
              <Terminal className="w-4 h-4 text-brand-error" /> Reflected Issues in Code
            </h3>
            <pre className="text-sm font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {result.ai_explanation.code_with_fixes.split('\n').map((line: string, i: number) => {
                const isComment = line.trim().startsWith('//') || line.trim().startsWith('#');
                return (
                  <span key={i} className={isComment ? "text-brand-success" : "text-text-primary"}>
                    {line}
                    {'\n'}
                  </span>
                );
              })}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
