"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, ShieldAlert, Fingerprint, Code2, Bug, Crosshair } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (localStorage.getItem('theme') === 'light') {
      document.documentElement.classList.add('light');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    }
    setIsDark(!isDark);
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-bg-primary flex flex-col justify-start">
      {/* Radial Glow Ambient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[600px] bg-brand-purple/20 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-6 w-full relative z-10 flex flex-col items-center">
        {/* Hero Copy */}
        <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto gap-6 relative z-30">
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight text-text-primary drop-shadow-xl">
            AI-Powered Security Analysis <br/>
            <span className="text-text-secondary text-4xl md:text-5xl font-bold mt-2 block">for Source Code and Configurations</span>
          </h1>
          <p className="text-xl text-text-muted leading-relaxed max-w-2xl font-medium mt-4">
            Automatically analyze your code repositories, detect vulnerabilities, and receive actionable security scores via ML & Rule Engines.
          </p>

          <Link href="/analyze" className="peer mt-8 relative group inline-flex items-center justify-center z-50">
            {/* Soft pink glow behind button */}
            <div className="absolute inset-0 bg-[#EC4899] blur-xl opacity-30 group-hover:opacity-70 transition-opacity duration-500 rounded-full" />
            <button className="relative px-12 py-5 rounded-2xl btn-gradient text-xl font-bold border border-brand-purple/50 shadow-[0_0_30px_rgba(139,92,246,0.3)] bg-bg-secondary/40 backdrop-blur-md text-white transition-all overflow-hidden z-20">
              Start Now
            </button>
          </Link>

          {/* Dynamic Grid Background positioned here to be sibling of peer Link */}
          <div className="absolute -inset-x-[100vw] -bottom-[100vh] top-0 bg-grid-pattern z-0 mix-blend-screen transition-all duration-700 pointer-events-none" />

          {/* DASHBOARD 3D ENVIRONMENT */}
          <div className="dashboard-perspective w-full mt-16 pb-32 transition-all duration-700 relative flex justify-center z-10 pointer-events-none">
            
            <div className="dashboard-panel preserve-3d flex flex-col lg:flex-row gap-8 w-full max-w-5xl transition-all duration-700 rounded-3xl p-4 bg-transparent">
              
              {/* CARD 1: Misconfiguration Analysis */}
              <div className="flex-1 card-left glass-card neon-border rounded-3xl p-8 bg-[#0F0F1A]/80 preserve-3d relative overflow-hidden backdrop-blur-2xl">
                {/* Background abstract shape */}
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-indigo/20 blur-3xl rounded-full z-0" />
                
                <h3 className="text-xl font-bold text-text-primary flex items-center gap-3 mb-6 parallax-layer-1 relative z-10">
                  <ShieldAlert className="w-6 h-6 text-brand-purple" /> Misconfiguration Analysis
                </h3>
                
                <div className="flex flex-col gap-5 parallax-layer-2 relative z-10">
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Our scanner parses your infrastructure and repositories to detect strict IaC component misconfigurations, exposed environments, and architectural vulnerabilities.
                  </p>

                  <div className="relative p-5 rounded-2xl bg-bg-primary/60 border border-brand-purple/20 shadow-inner group-hover:border-brand-purple/40 transition-colors">
                    <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1 h-3/4 rounded-full bg-brand-info" />
                    <div className="flex items-center gap-3 mb-2">
                       <Code2 className="w-5 h-5 text-brand-info" />
                       <h4 className="font-bold text-text-primary">Static Rule Engines</h4>
                    </div>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">Deep AST parsing checks exact logic flaws against thousands of known patterns instantly.</p>
                  </div>

                  <div className="relative p-5 rounded-2xl bg-bg-primary/60 border border-brand-purple/20 shadow-inner group-hover:border-[#EC4899]/40 transition-colors">
                    <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1 h-3/4 rounded-full bg-[#EC4899]" />
                    <div className="flex items-center gap-3 mb-2">
                       <Fingerprint className="w-5 h-5 text-[#EC4899]" />
                       <h4 className="font-bold text-text-primary">Secret Detection</h4>
                    </div>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">Identifies API keys, tokens, and credentials hidden deep in your version history or env files.</p>
                  </div>
                </div>

                <div className="mt-6 parallax-layer-3 relative z-10 w-full h-1 bg-gradient-to-r from-brand-purple to-[#EC4899] rounded-full opacity-50" />
              </div>

              {/* CARD 2: Risk Analysis */}
              <div className="flex-1 card-right glass-card neon-border rounded-3xl p-8 bg-[#0F0F1A]/80 preserve-3d relative overflow-hidden backdrop-blur-2xl">
                <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-[#EC4899]/10 blur-3xl rounded-full" />
                
                <h3 className="text-xl font-bold text-text-primary flex items-center gap-3 mb-6 parallax-layer-1">
                  <Crosshair className="w-6 h-6 text-[#EC4899]" /> Risk Analysis
                </h3>
                
                {/* Fake Radar Chart Area via overlapping polygons */}
                <div className="w-full flex items-center justify-center mt-6 parallax-layer-2 relative h-48">
                  <div className="absolute w-40 h-40 border border-border-glass rounded-full" />
                  <div className="absolute w-24 h-24 border border-border-glass rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-32 h-32 bg-brand-purple/10 border border-brand-purple/50 animate-pulse rounded-[30%] shadow-[0_0_30px_rgba(139,92,246,0.3)]" />
                  </div>
                  <Crosshair className="w-8 h-8 text-brand-purple absolute relative" />
                  <ShieldAlert className="w-5 h-5 text-brand-warning absolute top-4 left-1/4" />
                  <Bug className="w-5 h-5 text-brand-error absolute bottom-8 right-1/4" />
                </div>

                <div className="mt-6 text-sm text-text-secondary leading-relaxed parallax-layer-3 text-center border-t border-border-glass pt-6">
                  Powered by advanced ML models scoring <strong>CWE exposures</strong> simultaneously with deep static rule engines.
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* UI Enhancements */}
      <button 
        onClick={toggleTheme} 
        className="fixed bottom-8 left-8 p-4 rounded-full bg-bg-secondary border border-border-glass shadow-[0_0_20px_rgba(0,0,0,0.2)] hover:scale-110 hover:shadow-brand-warning/30 transition-all z-50 flex items-center justify-center backdrop-blur-md pointer-events-auto"
      >
        {isDark ? <Moon className="w-6 h-6 text-brand-purple" /> : <Sun className="w-6 h-6 text-brand-warning" />}
      </button>
    </div>
  );
}
