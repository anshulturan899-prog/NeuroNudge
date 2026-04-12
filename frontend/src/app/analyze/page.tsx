"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../lib/config";

import { Loader2, ShieldAlert, Terminal, Code2, UploadCloud, FileCode2, Trash2, Github } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { saveAnalysis } from "../../lib/scan-history";

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState<"paste" | "upload" | "github">("paste");
  const [pastedCode, setPastedCode] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; content: string }[]>([]);
  const [githubUrl, setGithubUrl] = useState("");
  const [githubMode, setGithubMode] = useState<"quick" | "deep">("quick");
  const [projectName, setProjectName] = useState("New Project");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  // Theme state
  const [isDark, setIsDark] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (localStorage.getItem('theme') === 'light') {
      document.documentElement.classList.add('light');
      setIsDark(false);
    }
    
    // Auto-grant premium to anshul@gmail.com
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user?.email === 'anshul@gmail.com') {
        localStorage.setItem('isPremium', 'true');
      }
    });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    
    // Check if user is premium to allow multi-file upload
    if (files.length + uploadedFiles.length > 1 && localStorage.getItem('isPremium') !== 'true') {
      alert("Multi-file uploads are only available on the Premium Plan.");
      router.push("/pricing");
      return;
    }
    
    const parsedFiles = await Promise.all(
      files.map(async (f) => ({
        name: f.name,
        content: await f.text()
      }))
    );
    setUploadedFiles((prev) => [...prev, ...parsedFiles]);
  };

  const currentPayloadReady =
    activeTab === "paste" ? pastedCode.trim() !== "" :
    activeTab === "upload" ? uploadedFiles.length > 0 :
    activeTab === "github" ? githubUrl.trim() !== "" : false;

  const handleAnalyze = async () => {
    if (!currentPayloadReady || !projectName.trim()) return;
    
    // Check limits
    const usageCount = parseInt(localStorage.getItem('analyses_count') || '0', 10);
    // User gets 1 free analysis limit (e.g. freemium)
    if (usageCount >= 1 && localStorage.getItem('isPremium') !== 'true') {
      alert("You have reached your free analysis limit. Please upgrade to Premium to continue.");
      router.push("/pricing");
      return;
    }

    setLoading(true);

    try {
      let res;
      if (activeTab === "github") {
        res = await axios.post(`${API_BASE_URL}/analyze_github`, {
          github_url: githubUrl,
          mode: githubMode,
          project_name: projectName,
        });
        if (res.data.error) {
           alert(res.data.error);
           setLoading(false);
           return;
        }
      } else {
        let finalCode = "";
        if (activeTab === "paste") {
          finalCode = pastedCode;
        } else {
          finalCode = uploadedFiles.map(f => `--- FILE: ${f.name} ---\n${f.content}\n`).join("\n");
        }
        res = await axios.post(`${API_BASE_URL}/analyze`, {
          code: finalCode,
          project_name: projectName,
        });
      }
      
      // Save result and increment limit
      localStorage.setItem('analyses_count', (usageCount + 1).toString());
      sessionStorage.setItem('analysisResult', JSON.stringify(res.data));
      
      // Persist to Supabase for history (fire-and-forget, won't block navigation)
      await saveAnalysis(projectName, res.data);
      
      router.push("/results");

    } catch (e: any) {
      alert("Error analyzing code. Is the backend running?");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pb-12 flex flex-col gap-10 relative">
      <div className="flex flex-col items-center gap-2 mb-4">
         <h1 className="text-4xl font-black tracking-tight text-text-primary">Analyzer Workspace</h1>
         <p className="text-text-muted">Paste your code or upload files to detect vulnerabilities instantly.</p>
      </div>

      <div className="flex flex-col flex-1 min-h-[600px] glass-card rounded-2xl p-7 relative border hover:border-brand-purple/30 transition-colors shadow-2xl">
        <div className="flex items-center gap-3 text-xl font-black tracking-tight mb-8">
          <Terminal className="text-brand-purple w-6 h-6" />
          Payload Setup
        </div>
        
        <div className="flex flex-col gap-2 mb-6">
          <label className="text-sm font-bold text-text-secondary uppercase tracking-wider">Project Name</label>
          <input
            type="text"
            className="px-4 py-3.5 rounded-xl bg-bg-secondary border border-border-glass focus:border-brand-purple focus:ring-1 focus:ring-brand-purple outline-none transition-all placeholder:text-text-muted text-text-primary shadow-inner font-medium"
            placeholder="e.g. Project Apollo v2"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
        </div>

        <div className="flex bg-bg-secondary p-1 rounded-xl mb-6 shadow-sm border border-border-glass">
          <button
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${
              activeTab === "paste" ? "bg-bg-card shadow-md text-text-primary" : "text-text-muted hover:text-text-primary"
            }`}
            onClick={() => setActiveTab("paste")}
          >
            <Code2 className="w-4 h-4" />
            Paste Code
          </button>
          <button
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${
              activeTab === "upload" ? "bg-bg-card shadow-md text-text-primary" : "text-text-muted hover:text-text-primary"
            }`}
            onClick={() => setActiveTab("upload")}
          >
            <UploadCloud className="w-4 h-4" />
            Upload Files
          </button>
          <button
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${
              activeTab === "github" ? "bg-bg-card shadow-md text-text-primary" : "text-text-muted hover:text-text-primary"
            }`}
            onClick={() => setActiveTab("github")}
          >
            <Github className="w-4 h-4" />
            GitHub Repo
          </button>
        </div>

        {activeTab === "paste" && (
          <div className="flex flex-col gap-2 flex-1 min-h-[300px]">
            <label className="text-sm font-bold text-text-secondary uppercase tracking-wider flex justify-between">
              <span>Source Code</span>
            </label>
            <textarea
              className="flex-1 w-full h-full px-5 py-4 rounded-xl bg-bg-primary border border-border-glass focus:border-brand-purple focus:ring-1 focus:ring-brand-purple outline-none transition-all font-mono text-[13px] placeholder:text-text-muted resize-none selection:bg-brand-purple/30 leading-relaxed shadow-inner"
              spellCheck={false}
              placeholder="function calculateRisk() { ... }"
              value={pastedCode}
              onChange={(e) => setPastedCode(e.target.value)}
            />
          </div>
        )}

        {activeTab === "upload" && (
          <div className="flex flex-col flex-1 min-h-[300px]">
            <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
            <div 
              className="flex-1 h-full border-2 border-dashed border-border-glass bg-bg-secondary/50 rounded-xl flex flex-col items-center justify-center gap-4 hover:border-brand-purple transition-all cursor-pointer hover:bg-bg-secondary/80 group overflow-hidden"
              onClick={() => fileInputRef.current?.click()}
            >
                {uploadedFiles.length === 0 ? (
                  <div className="flex flex-col items-center gap-4 text-text-muted group-hover:text-brand-purple transition-colors p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-bg-primary flex items-center justify-center shadow-lg border border-border-glass">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="font-bold text-text-primary mb-1 block">Click to upload files</span>
                      <span className="text-sm opacity-80">Or drag and drop your codebase here. All files are scanned at once.</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full p-4 flex flex-col gap-2 overflow-y-auto cursor-default" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between mb-4 sticky top-0 bg-bg-secondary/90 py-2 border-b border-border-glass backdrop-blur-md">
                      <span className="text-sm font-bold text-text-primary px-2">{uploadedFiles.length} files staged</span>
                      <button onClick={() => fileInputRef.current?.click()} className="text-brand-indigo hover:text-brand-purple text-sm font-bold px-2 flex items-center gap-1">
                        + Add More
                      </button>
                    </div>
                    {uploadedFiles.map((f, i) => (
                      <div key={i} className="flex items-center justify-between bg-bg-primary p-3 rounded-lg border border-border-glass hover:border-brand-indigo transition-colors flex-shrink-0">
                        <div className="flex items-center gap-3">
                          <FileCode2 className="w-5 h-5 text-brand-purple" />
                          <span className="text-sm font-medium text-text-primary max-w-[300px] truncate">{f.name}</span>
                          <span className="text-xs text-text-muted">({(f.content.length / 1024).toFixed(1)} KB)</span>
                        </div>
                        <button onClick={(e) => {
                          e.stopPropagation();
                          setUploadedFiles(uploadedFiles.filter((_, idx) => idx !== i));
                        }} className="text-text-muted hover:text-brand-error p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>
        )}

        {activeTab === "github" && (
          <div className="flex flex-col gap-6 flex-1 min-h-[300px]">
            <div>
              <label className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-2 block">GitHub Repository URL</label>
              <input
                type="text"
                className="w-full px-4 py-3.5 rounded-xl bg-bg-primary border border-border-glass focus:border-brand-purple focus:ring-1 focus:ring-brand-purple outline-none transition-all placeholder:text-text-muted text-text-primary shadow-inner font-medium"
                placeholder="https://github.com/owner/repo"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
              />
            </div>
            
            <div>
              <label className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-2 block">Analysis Mode</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setGithubMode("quick")}
                  className={`flex-1 py-4 rounded-xl border-2 text-sm font-bold transition-all ${
                    githubMode === "quick" ? "border-brand-purple bg-brand-purple/10 text-brand-purple shadow-md" : "border-border-glass bg-bg-secondary text-text-muted hover:border-brand-purple/50"
                  }`}
                >
                  Quick Analysis
                  <div className="text-xs font-normal opacity-70 mt-1">Up to 50 files, first 1000 chars</div>
                </button>
                <button
                  onClick={() => setGithubMode("deep")}
                  className={`flex-1 py-4 rounded-xl border-2 text-sm font-bold transition-all ${
                    githubMode === "deep" ? "border-brand-purple bg-brand-purple/10 text-brand-purple shadow-md" : "border-border-glass bg-bg-secondary text-text-muted hover:border-brand-purple/50"
                  }`}
                >
                  Deep Analysis
                  <div className="text-xs font-normal opacity-70 mt-1">Up to 200 files, full content</div>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <button
            onClick={handleAnalyze}
            disabled={loading || !currentPayloadReady || !projectName.trim()}
            className="w-full py-4 px-6 rounded-xl btn-gradient font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg shadow-xl shadow-brand-purple/20"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldAlert className="w-6 h-6" />}
            {loading ? "Running Analysis Engine..." : "Run Security Analysis"}
          </button>
        </div>
      </div>

    </div>
  );
}
