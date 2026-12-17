import React from 'react';
import { Terminal, Send, ShieldAlert, Cpu, Eye } from 'lucide-react';

export default function Slide4({
  currentPrompt,
  setCurrentPrompt,
  handleSearchSubmit,
  chatHistory,
  isQuerying,
}) {
  return (
    <section className="relative min-h-screen bg-[#030303] text-white flex items-center justify-center px-8 md:px-16 py-28 overflow-hidden select-none">
      
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="absolute inset-12 border border-white/[0.02] pointer-events-none rounded-3xl" />

      <div className="relative z-10 w-full max-w-5xl border border-white/[0.04] bg-white/[0.01] backdrop-blur-md rounded-2xl p-8 md:p-10 flex flex-col justify-between h-[72vh]">
        
        <div className="absolute top-4 right-8 flex items-center space-x-2 pointer-events-none">
          <span className="font-mono text-[8px] tracking-[0.2em] text-white/20">NODE_SECURE // 127.0.0.1</span>
        </div>

        <div className="flex-1 flex flex-col justify-between overflow-hidden">
          
          <div className="flex items-center space-x-2.5 border-b border-white/[0.04] pb-4 mb-4">
            <Terminal className="w-4 h-4 text-white/40 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.25em] text-white/60 uppercase">
              ACTIVE COGNITIVE PROCESSOR // INTERROGATION MODULE
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 scrollbar-none flex flex-col justify-end space-y-4">
            
            {isQuerying && (
              <div className="flex items-start space-x-4 animate-pulse">
                <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center flex-shrink-0 bg-white/5">
                  <Cpu className="w-3.5 h-3.5 text-white/50" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <span className="font-mono text-[9px] text-white/30 tracking-widest uppercase block">QUERYING RAG DISTRIBUTED CORE</span>
                  <p className="text-xs font-mono text-white/60 tracking-wider">SEARCHING HIGH-DENSITY CHUNKS FOR RETRIEVAL CONTEXT...</p>
                </div>
              </div>
            )}

            {!isQuerying && chatHistory.length > 1 && (
              <div className="flex items-start space-x-4">
                <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center flex-shrink-0 bg-white/5">
                  <ShieldAlert className="w-3.5 h-3.5 text-white/60" />
                </div>
                <div className="space-y-2 flex-1">
                  <span className="font-mono text-[9px] text-white/40 tracking-widest uppercase block">
                    SYNTHESIZED INTEL REPORT
                  </span>
                  <p className="text-xs md:text-sm text-neutral-300 font-light leading-relaxed font-sans pr-4">
                    {chatHistory[chatHistory.length - 1].text}
                  </p>
                </div>
              </div>
            )}

            {!isQuerying && chatHistory.length <= 1 && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Eye className="w-8 h-8 text-white/10 animate-pulse mb-3" />
                <span className="font-mono text-[9px] text-white/30 tracking-[0.25em] uppercase block mb-1">COGNITIVE FEED READY</span>
                <p className="text-xs text-neutral-500 font-light max-w-sm">Provide real-world queries in the terminal below to scan ingested security vectors, intelligence matrices, or system event logs.</p>
              </div>
            )}

          </div>

        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 flex gap-3 border-t border-white/[0.04] pt-6"
        >
          <input
            value={currentPrompt}
            onChange={(e) => setCurrentPrompt(e.target.value)}
            placeholder="Ask about your investigation..."
            className="flex-1 rounded-xl bg-transparent border border-white/10 hover:border-white/20 focus:border-white/30 px-5 py-4 text-xs md:text-sm text-white placeholder:text-white/20 outline-none transition-all duration-300 font-mono tracking-wide"
          />

          <button
            type="submit"
            className="px-6 py-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-mono text-[10px] font-black tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer flex items-center space-x-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>QUERY</span>
          </button>
        </form>

      </div>
    </section>
  );
}
