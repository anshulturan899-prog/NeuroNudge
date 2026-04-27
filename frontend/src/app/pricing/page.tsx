"use client";

import { ShieldAlert, CheckCircle2, Zap, ArrowRight, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Pricing() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (localStorage.getItem('theme') === 'light') {
      document.documentElement.classList.add('light');
      setIsDark(false);
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col gap-14 relative min-h-[calc(100vh-64px)]">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-brand-purple/10 blur-[120px] pointer-events-none -mr-40" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-brand-indigo/10 blur-[120px] pointer-events-none -ml-40" />

      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto gap-5 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-glass bg-bg-secondary text-brand-purple text-sm font-semibold mb-2 shadow-lg backdrop-blur-md">
           <Zap className="w-4 h-4 text-brand-purple fill-brand-purple/20" />
           NeuroNudge Pro
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight">
          Pricing that scales with your <span className="gradient-text">security needs.</span>
        </h1>
        <p className="text-xl text-text-secondary leading-relaxed max-w-2xl font-medium mt-4">
          Choose the plan that fits your project. Upgrade to handle whole architectural codebases effortlessly.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto relative z-10 w-full mt-10">
        
        {/* Free Plan */}
        <div className="glass-card rounded-3xl p-10 flex flex-col gap-8 shadow-xl border border-border-glass hover:border-brand-purple/30 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-border-glass group-hover:bg-brand-purple/50 transition-colors" />
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-black text-text-primary tracking-tight">Hobby / Starter</h2>
            <div className="text-text-muted font-medium">Perfect for quick analysis and single files.</div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-black text-text-primary">Free</span>
              <span className="text-text-secondary font-semibold">/forever</span>
            </div>
          </div>
          
          <div className="w-full h-[1px] bg-border-glass" />
          
          <div className="flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-success" />
              1 file analysis at a time
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-success" />
              Standard Security Rules
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-success" />
              Misconfiguration Parsing
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary opacity-50 decoration-border-glass line-through">
              <XCircle className="w-5 h-5 text-text-muted" />
              Unlimited Multi-File Architectures
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary opacity-50 decoration-border-glass line-through">
              <XCircle className="w-5 h-5 text-text-muted" />
              AI CodeAssistant Chat
            </div>
          </div>

          <Link href="/" className="w-full py-4 rounded-xl bg-bg-secondary border border-border-glass text-text-primary font-bold hover:bg-bg-primary transition-all text-center">
            Current Plan
          </Link>
        </div>

        {/* Premium Plan */}
        <div className="glass-card rounded-3xl p-10 flex flex-col gap-8 shadow-2xl border border-brand-purple hover:shadow-brand-purple/20 transition-all duration-300 relative overflow-hidden group transform hover:-translate-y-2">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/5 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-indigo to-brand-purple" />
          
          <div className="flex flex-col gap-2 relative z-10">
            <div className="flex justify-between items-center w-full">
              <h2 className="text-2xl font-black text-brand-purple tracking-tight flex items-center gap-2">
                <ShieldAlert className="w-6 h-6" /> Premium
              </h2>
              <span className="text-xs font-bold px-3 py-1 bg-brand-purple/10 text-brand-purple rounded-full border border-brand-purple/20">Most Popular</span>
            </div>
            <div className="text-text-muted font-medium">Enterprise-grade security across your entire repo.</div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-black text-text-primary tracking-tight">₹999</span>
              <span className="text-text-secondary font-semibold">/year</span>
            </div>
          </div>
          
          <div className="w-full h-[1px] bg-border-glass relative z-10" />
          
          <div className="flex flex-col gap-4 flex-1 relative z-10">
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-purple" />
              Unlimited Multi-File Uploads
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-purple" />
              AI CodeAssistant Access
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-purple" />
              Deep ML Architecture Scanning
            </div>
            <div className="flex items-center gap-3 font-medium text-text-primary">
              <CheckCircle2 className="w-5 h-5 text-brand-purple" />
              AI Generated Fixes
            </div>
          </div>

          <button className="relative z-10 w-full py-4 rounded-xl btn-gradient font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg hover:shadow-brand-purple/30 group-hover:gap-4 text-white">
            Upgrade Now <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
}
