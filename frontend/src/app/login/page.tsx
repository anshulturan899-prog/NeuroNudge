"use client";

import { useState, useEffect } from "react";
import { Lock, Mail, ShieldAlert, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        if (["anshul@gmail.com", "anshul2@gmail.com"].includes(data.session.user.email?.toLowerCase() || "")) {
          localStorage.setItem("isPremium", "true");
        }
        router.push("/");
      }
    };
    checkSession();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        if (data.session) {
          document.cookie = "neuronudge_auth=1; path=/; max-age=86400";
          if (["anshul@gmail.com", "anshul2@gmail.com"].includes(email.toLowerCase())) {
            localStorage.setItem("isPremium", "true");
          }
          router.push("/");
        } else {
          setError("Sign up successful! You may need to confirm your email.");
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        if (data.session) {
          document.cookie = "neuronudge_auth=1; path=/; max-age=86400";
          if (["anshul@gmail.com", "anshul2@gmail.com"].includes(email.toLowerCase())) {
            localStorage.setItem("isPremium", "true");
          }
          router.push("/");
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center py-12 px-6 sm:px-6 lg:px-8 bg-bg-primary relative overflow-hidden">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-purple/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-brand-indigo/20 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 w-full animate-in slide-in-from-bottom-8 fade-in duration-700">
        <div className="flex flex-col items-center text-center gap-3 mb-8">
          <div className="w-14 h-14 rounded-2xl glass-card flex items-center justify-center text-brand-purple shadow-[0_0_30px_rgba(167,139,250,0.3)]">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-text-primary">
            {isSignUp ? "Create Account" : "Welcome back"}
          </h2>
          <p className="text-text-secondary text-sm font-medium">
            {isSignUp ? "Sign up to secure your code architecture" : "Sign in to your NeuroNudge account"}
          </p>
        </div>

        <div className="glass-card py-8 px-6 shadow-2xl rounded-2xl sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Email address
              </label>
              <div className="relative relative flex items-center bg-bg-secondary rounded-xl border border-border-glass focus-within:border-brand-purple focus-within:ring-1 focus-within:ring-brand-purple transition-all duration-300">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-text-muted" />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full bg-transparent pl-10 pr-3 py-3 border-0 text-text-primary placeholder:text-text-muted focus:ring-0 sm:text-sm outline-none"
                  placeholder="admin@acme.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Password
              </label>
              <div className="relative relative flex items-center bg-bg-secondary rounded-xl border border-border-glass focus-within:border-brand-purple focus-within:ring-1 focus-within:ring-brand-purple transition-all duration-300">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-text-muted" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="block w-full bg-transparent pl-10 pr-10 py-3 border-0 text-text-primary placeholder:text-text-muted focus:ring-0 sm:text-sm outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-text-muted hover:text-text-primary transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {error && (
                <p className="mt-2 text-sm text-brand-error font-medium">{error}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  className="h-4 w-4 rounded border-border-glass bg-bg-secondary text-brand-purple focus:ring-brand-purple focus:ring-offset-bg-primary"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-text-secondary">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-brand-purple hover:text-brand-purple-glow transition-colors">
                  Forgot password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold btn-gradient flex items-center gap-2 hover:opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {isSignUp ? "Register Account" : "Sign in to Dashboard"} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>


          
          <p className="mt-8 text-center text-xs text-text-muted">
             {isSignUp ? "Already have an account?" : "Don't have an account?"} 
             <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-brand-info hover:text-brand-info/80 transition-colors ml-1 font-bold">
               {isSignUp ? "Sign in" : "Sign up"}
             </button>
          </p>
        </div>
      </div>
    </div>
  );
}
