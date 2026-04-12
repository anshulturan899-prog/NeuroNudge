"use client";

import { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../lib/config";

import { MessageSquare, X, Send, Loader2 } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Saarthi() {
  const pathname = usePathname();
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Exclude Home and Login pages
  if (pathname === "/" || pathname === "/login") return null;

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/chat`, {
        message: userMsg,
      });
      setMessages((prev) => [...prev, { role: "bot", text: res.data.response }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: "bot", text: "Error connecting to AI assistant." }]);
    }
    setChatLoading(false);
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-8 right-8 w-14 h-14 btn-gradient rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-all z-50 group shadow-brand-purple/40"
        >
          <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform text-white drop-shadow-md" />
        </button>
      )}

      {/* Chat Widget */}
      {chatOpen && (
        <div className="fixed bottom-8 right-8 w-[350px] h-[500px] bg-bg-primary/60 backdrop-blur-2xl rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 fade-in duration-300 border border-border-glass shadow-brand-purple/20">
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-brand-purple/20 to-transparent border-b border-border-glass backdrop-blur-md">
            <div className="font-black flex items-center gap-2 text-base tracking-tight text-text-primary">
              <div className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-success"></span>
              </div>
              Saarthi
            </div>
            <button onClick={() => setChatOpen(false)} className="text-text-muted hover:text-text-primary bg-bg-secondary p-1.5 rounded-lg transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-bg-primary/40">
            {messages.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-text-muted text-xs text-center px-4 font-medium">
                <div className="w-12 h-12 rounded-full bg-bg-secondary flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6 text-brand-purple" />
                </div>
                Ask me anything about your code, security practices, or fixing issues!
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed shadow-md ${
                  msg.role === "user" 
                    ? "btn-gradient rounded-br-sm text-white" 
                    : "glass-card text-text-primary rounded-bl-sm whitespace-pre-wrap"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="glass-card rounded-2xl rounded-bl-sm px-4 py-2 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-purple" />
                  <span className="text-[10px] text-text-muted font-medium tracking-wider uppercase">Processing...</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-bg-secondary/50 border-t border-border-glass backdrop-blur-md">
            <div className="flex items-center gap-2 bg-bg-primary p-1 rounded-xl border border-border-glass focus-within:border-brand-purple focus-within:ring-1 focus-within:ring-brand-purple shadow-inner transition-all">
              <input
                type="text"
                placeholder="Ask a question..."
                className="flex-1 bg-transparent px-2.5 py-1.5 outline-none text-xs placeholder:text-text-muted text-text-primary font-medium"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleChat()}
              />
              <button
                onClick={handleChat}
                disabled={chatLoading || !chatInput.trim()}
                className="w-8 h-8 flex items-center justify-center rounded-lg btn-gradient disabled:opacity-50 transition-all shadow-md active:scale-95 text-white"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
