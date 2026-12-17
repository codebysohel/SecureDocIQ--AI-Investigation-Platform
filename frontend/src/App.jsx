import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Database, Cpu, Search, Activity, Network, FileText, 
  ChevronDown, Terminal, Eye, Upload, Send, RefreshCw, AlertTriangle, File, Lock, Key, UserPlus
} from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Slide3 from './components/Slide3';
import Slide4 from "./components/Slide4";
import Slide5 from "./components/Slide5";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("secure_auth_token") || "");
  const [username, setUsername] = useState(localStorage.getItem("secure_auth_username") || "");
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthModeForm] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [authLogs, setAuthLogs] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);

  const [analytics, setAnalytics] = useState({
    active_investigations: 0,
    indexed_documents: 0,
    active_threat_level: "NOMINAL",
    recent_alerts: [],
    threat_hotspots: []
  });
  
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'system',
      text: 'UPLINK STABLE. SECURE FEDERAL DATA PORTAL ON. Enter natural language queries to analyze active security incidents.'
    }
  ]);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [retrievedDocs, setRetrievedDocs] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadLogs, setUploadLogs] = useState([]);

  const s1VideoRef = useRef(null);
  const s2VideoRef = useRef(null);

  const slide1Ref = useRef(null);
  const slide2Ref = useRef(null);

  useEffect(() => {
    if (token) {
      fetchAnalyticsData();
    }
  }, [token]);

  const fetchAnalyticsData = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/analytics', {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else if (response.status === 401) {
        handleLogout();
      }
    } catch (err) {
      console.error("Error communicating with backend API: ", err);
    }
  };

  useEffect(() => {
    if (!token) return;

    ScrollTrigger.create({
      trigger: slide1Ref.current,
      start: "top bottom",
      end: "bottom top",
      onEnter: () => s1VideoRef.current?.play().catch(() => {}),
      onLeave: () => s1VideoRef.current?.pause(),
      onEnterBack: () => s1VideoRef.current?.play().catch(() => {}),
      onLeaveBack: () => s1VideoRef.current?.pause(),
    });

    ScrollTrigger.create({
      trigger: slide2Ref.current,
      start: "top top",
      end: "+=100%",
      pin: true,
      scrub: 1.2,
      onEnter: () => s2VideoRef.current?.play().catch(() => {}),
      onLeave: () => s2VideoRef.current?.pause(),
      onEnterBack: () => s2VideoRef.current?.play().catch(() => {}),
      onLeaveBack: () => s2VideoRef.current?.pause(),
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [token]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLogs(prev => [...prev, `[INFO] Initializing handshake request to secure authentication database...`]);

    const endpoint = authMode === "login" ? "login" : "register";
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm)
      });
      
      const data = await response.json();
      if (response.ok) {
        if (authMode === "login") {
          localStorage.setItem("secure_auth_token", data.token);
          localStorage.setItem("secure_auth_username", data.username);
          setToken(data.token);
          setUsername(data.username);
          setAuthLogs(prev => [...prev, `[SUCCESS] Signature verified. Dynamic session decryptor active.`]);
        } else {
          setAuthMode("login");
          setAuthLogs(prev => [...prev, `[SUCCESS] Profile written into active registry directory.`]);
        }
      } else {
        setAuthError(data.detail || "Authentication rejected.");
        setAuthLogs(prev => [...prev, `[CRITICAL_FAIL] Handshake rejected: ${data.detail}`]);
      }
    } catch (err) {
      setAuthError("Failed to initiate communication with backend server.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("secure_auth_token");
    localStorage.removeItem("secure_auth_username");
    setToken("");
    setUsername("");
    setChatHistory([{ sender: 'system', text: 'UPLINK STABLE. SECURE FEDERAL DATA PORTAL ON.' }]);
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!currentPrompt.trim()) return;

    const userMsg = currentPrompt;
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setCurrentPrompt('');
    setIsQuerying(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/query', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: userMsg })
      });
      
      if (response.ok) {
        const data = await response.json();
        setChatHistory(prev => [...prev, { sender: 'system', text: data.rag_response }]);
        setRetrievedDocs(data.retrieved_evidence || []);
      } else if (response.status === 401) {
        handleLogout();
      } else {
        setChatHistory(prev => [...prev, { sender: 'system', text: "ERROR: Secure uplink failed to retrieve contextual data blocks." }]);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { sender: 'system', text: "UPLINK FAILURE: Verify that backend Python server is running on port 8000." }]);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    setIsUploading(true);
    setUploadLogs([`[INFO] Connecting to indexing node: CHROMA_VECTOR_DB_01...`, `[INFO] Uploading: ${file.name}`]);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("classification", "SECRET // LEVEL 4");

    try {
      const response = await fetch('http://127.0.0.1:8000/api/upload', {
        method: 'POST',
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setUploadLogs(prev => [
          ...prev,
          `[SUCCESS] File parsed: ${data.file_size_kb} KB.`,
          `[SUCCESS] Vector extraction complete: Generated ${data.chunks_generated} structural embeddings.`,
          `[SUCCESS] Records locked into vector index.`
        ]);
        fetchAnalyticsData();
      } else if (response.status === 401) {
        handleLogout();
      } else {
        setUploadLogs(prev => [...prev, `[ERROR] Secure parsing sequence rejected document formatting.`]);
      }
    } catch (err) {
      setUploadLogs(prev => [...prev, `[CRITICAL_FAIL] Failed to communicate with vector ingestion node.`]);
    } finally {
      setIsUploading(false);
    }
  };

  if (!token) {
    return (
      <div className="relative min-h-screen bg-[#030303] text-white flex items-center justify-center p-8 select-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute inset-12 border border-white/[0.02] pointer-events-none rounded-3xl" />
        
        <div className="relative z-10 w-full max-w-lg border border-white/[0.05] bg-white/[0.01] backdrop-blur-md rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center space-x-2.5 mb-6 border-b border-white/[0.05] pb-4">
            <Lock className="w-5 h-5 text-white/50 animate-pulse" />
            <span className="font-mono text-xs tracking-[0.3em] text-white/60 uppercase">CLASSIFIED PORTAL // LEVEL 4</span>
          </div>

          <h2 className="text-2xl font-black uppercase tracking-tight text-white mb-2">Secure Authentication</h2>
          <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest leading-relaxed mb-6">
            Enter cryptographic user credentials to synchronize dynamic decryption models.
          </p>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="font-mono text-[9px] text-white/40 tracking-wider uppercase block">IDENT NAME</label>
              <input 
                type="text"
                required
                value={authForm.username}
                onChange={(e) => setAuthModeForm(prev => ({ ...prev, username: e.target.value }))}
                className="w-full rounded-lg bg-transparent border border-white/10 px-4 py-3 text-sm text-white focus:border-white/30 outline-none font-mono"
                placeholder="USERNAME"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[9px] text-white/40 tracking-wider uppercase block">DECRYPT PASS KEY</label>
              <input 
                type="password"
                required
                value={authForm.password}
                onChange={(e) => setAuthModeForm(prev => ({ ...prev, password: e.target.value }))}
                className="w-full rounded-lg bg-transparent border border-white/10 px-4 py-3 text-sm text-white focus:border-white/30 outline-none font-mono"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <div className="bg-red-950/20 border border-red-500/20 rounded-lg p-3 text-[10px] font-mono text-red-400 uppercase tracking-wider flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              <button
                type="submit"
                className="flex-1 py-3.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-mono text-xs font-black tracking-[0.2em] uppercase transition-all duration-300 cursor-pointer flex items-center justify-center space-x-2"
              >
                {authMode === "login" ? <Key className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{authMode === "login" ? "DECRYPT ACCESS" : "WRITE REGISTRY"}</span>
              </button>
            </div>
          </form>

          {authLogs.length > 0 && (
            <div className="mt-6 bg-black/40 border border-white/[0.04] p-3 rounded-lg h-[80px] overflow-y-auto font-mono text-[8px] space-y-1 text-white/50 leading-tight uppercase">
              {authLogs.map((log, idx) => <p key={idx}>{log}</p>)}
            </div>
          )}

          <div className="mt-6 border-t border-white/[0.04] pt-4 text-center">
            <button 
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
              className="font-mono text-[9px] text-white/30 hover:text-white/60 uppercase tracking-[0.2em]"
            >
              {authMode === "login" ? "GENERATE NEW SECURITY ARCHIVE" : "DECRYPT PRE-EXISTING IDENTITY"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black text-white selection:bg-neutral-800 selection:text-white">
      
      <style>{`
        @keyframes scan-vertical {
          0% { top: 0%; opacity: 0.05; }
          50% { opacity: 0.35; }
          100% { top: 100%; opacity: 0.05; }
        }
        .scanner-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 1px;
          background: rgba(0, 0, 0, 0.4);
          box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
          animation: scan-vertical 4.5s infinite linear;
        }
      `}</style>

      {/* GLOBAL SYSTEM HEADER */}
      <header className="fixed top-0 left-0 w-full bg-transparent z-50 px-8 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="font-mono text-sm tracking-[0.3em] text-white font-medium uppercase">
            SECURE MAP MATRIX
          </span>
        </div>
        <button 
          onClick={handleLogout}
          className="font-mono text-[9px] tracking-[0.25em] text-white/40 hover:text-white/80 uppercase cursor-pointer text-right"
        >
          DISCONNECT SESSION [ {username.toUpperCase()} ]
        </button>
      </header>


      {/* ==================== SLIDE 1: CINEMATIC VIDEO ==================== */}
      <section ref={slide1Ref} className="relative h-screen w-full flex flex-col justify-end items-center z-20 overflow-hidden">
        <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
          <video
            ref={s1VideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            style={{ transform: 'translate3d(0, 0, 0)', backfaceVisibility: 'hidden' }}
            className="w-full h-full object-cover will-change-transform"
          >
            <source src="/batman-intro.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="relative z-10 flex flex-col items-center space-y-1 pb-16 opacity-100">
          <ChevronDown className="w-6 h-6 text-white animate-bounce drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
        </div>
      </section>


      {/* ==================== SLIDE 2: DOCUMENT INGESTOR WORKSPACE ==================== */}
      <section ref={slide2Ref} className="relative h-screen w-full z-20 bg-black overflow-hidden">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <video
            ref={s2VideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            style={{ transform: 'translate3d(0, 0, 0)', backfaceVisibility: 'hidden' }}
            className="w-full h-full object-cover"
          >
            <source src="/VIDEO2.mp4" type="video/mp4" />
            <source src="/video2.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="relative z-10 w-full h-full flex items-center justify-between px-8 md:px-24">
          <div className="text-left">
            
            {/* FLOATING GLASS INSTRUMENT PANEL - REFACTORED STRICTLY WITH DEEP BLACK TEXT COLOR */}
            <div 
              style={{
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(0, 0, 0, 0.15)',
                boxShadow: '0 20px 80px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.6)',
                transform: 'translateZ(0)'
              }}
              className="group w-80 backdrop-blur-[24px] hover:backdrop-blur-[32px] saturate-[180%] p-6 rounded-[28px] transition-all duration-700 hover:bg-white/85 shadow-2xl font-mono text-[9px] flex flex-col space-y-5"
            >
              
              {/* Headline Block */}
              <div className="flex flex-col space-y-1 relative z-10">
                <span className="font-mono text-[10px] font-bold tracking-[0.45em] text-black uppercase block">
                  CLASSIFIED EVIDENCE
                </span>
                <span className="text-[8px] text-black/60 uppercase tracking-widest block font-medium">
                  Authorized Investigation Intake
                </span>
              </div>

              <div className="h-[1px] bg-black/10 w-full relative z-10" />

              {/* Minimal Ingestion Capsule */}
              <div className="relative h-20 w-full border border-black/10 bg-black/[0.03] rounded-2xl flex flex-col items-center justify-center overflow-hidden transition-all duration-500 group-hover:border-black/20">
                <div className="scanner-line" />
                
                {uploadedFile ? (
                  <div className="flex flex-col items-center justify-center w-full h-full z-10 text-center p-3">
                    <span className="text-[10px] font-bold text-black tracking-widest uppercase block truncate max-w-[190px] mb-1.5">
                      {uploadedFile.name}
                    </span>
                    <button 
                      onClick={() => { setUploadedFile(null); setUploadLogs([]); }} 
                      className="border border-black/10 hover:border-black/30 text-black/60 hover:text-black px-2.5 py-0.5 rounded-[6px] text-[7px] uppercase tracking-widest transition"
                    >
                      [ CHANGE ]
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-full z-10 cursor-pointer text-center p-3">
                    <input type="file" onChange={(e) => handleFileUpload(e)} className="hidden" />
                    <span className="text-[10px] font-bold text-black/60 tracking-widest uppercase mb-1">
                      NO DOSSIER INSERTED
                    </span>
                    <span className="text-[8px] text-black/45 uppercase tracking-[0.2em]">
                      Tap or Drop File
                    </span>
                  </label>
                )}
              </div>

              {/* Active Intelligence Ingestion Node Pipeline */}
              {uploadedFile && (
                <div className="relative z-10 p-3.5 border border-black/5 bg-black/[0.02] rounded-xl flex flex-col space-y-1.5 text-black/60 text-left">
                  <div className="flex justify-between items-center text-black/80 font-bold border-b border-black/5 pb-1.5 mb-1">
                    <span>DOCUMENT VERIFIED</span>
                    <span className="blinking-cursor">■</span>
                  </div>
                  <div className="flex justify-between">
                    <span>FILE HASH</span>
                    <span className="text-black/80 font-semibold">SHA256 SECURE</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CLASSIFICATION</span>
                    <span className="text-black/80 font-semibold">LEVEL IV</span>
                  </div>
                  <div className="flex justify-between">
                    <span>OWNER</span>
                    <span className="text-black/80 font-semibold">AUTHORIZED</span>
                  </div>
                  <div className="flex justify-between">
                    <span>EMBEDDINGS</span>
                    <span className="text-black/80 font-semibold">GENERATED</span>
                  </div>
                  <div className="flex justify-between border-t border-black/5 pt-1.5 mt-1 text-black font-bold">
                    <span>STATUS</span>
                    <span className="tracking-widest">READY FOR INVESTIGATION</span>
                  </div>
                </div>
              )}

              {/* Ticker Indicator Row */}
              <div className="relative z-10 flex items-center space-x-2 text-[8px] text-black/50 uppercase tracking-widest">
                <span className="w-1 h-1 rounded-full bg-black/40 animate-pulse" />
                <span>
                  {uploadedFile ? "◉ Active Scan: Analyzing..." : "◉ Awaiting Investigation Material"}
                </span>
              </div>

              <div className="h-[1px] bg-black/10 w-full relative z-10" />

              {/* Apple Diagnostic Rows with Micro-Dividers */}
              <div className="relative z-10 flex flex-col space-y-2.5 text-black/70">
                <div className="flex justify-between items-center">
                  <span className="text-black/50 tracking-wider">Security</span>
                  <span className="text-black/90 font-bold">Verified</span>
                </div>
                <div className="h-[1px] bg-black/[0.05] w-full" />
                
                <div className="flex justify-between items-center">
                  <span className="text-black/50 tracking-wider">PBKDF2 Encryption</span>
                  <span className="text-black/90 font-bold">Active</span>
                </div>
                <div className="h-[1px] bg-black/[0.05] w-full" />
                
                <div className="flex justify-between items-center">
                  <span className="text-black/50 tracking-wider">Owner Isolation</span>
                  <span className="text-black/90 font-bold">Enabled</span>
                </div>
              </div>

            </div>

          </div>

          <div className="hidden md:block max-w-xs text-right space-y-2">
            <h4 className="font-mono text-xs tracking-[0.25em] font-medium text-white/90 uppercase">
              SECURE INGESTION PORTAL
            </h4>
            <p className="text-[9px] text-white/40 font-mono uppercase tracking-widest leading-relaxed">
              All vector segments and data structures are processed under strict client authentication guidelines.
            </p>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 flex items-center space-x-2 opacity-80 z-20 font-mono text-[9px] tracking-[0.2em] text-black">
          <span className="font-bold">SCROLL FOR DIAGNOSTICS</span>
          <ChevronDown className="w-4 h-4 text-black animate-bounce" />
        </div>
      </section>


      {/* ==================== SLIDE 3: AI PROCESS FLOW ==================== */}
      <Slide3 />


      {/* ==================== SLIDE 4: SYSTEM WORKSPACE TERMINAL ==================== */}
      <Slide4
        currentPrompt={currentPrompt}
        setCurrentPrompt={setCurrentPrompt}
        handleSearchSubmit={handleSearchSubmit}
        chatHistory={chatHistory}
        isQuerying={isQuerying}
      />


      {/* ==================== SLIDE 5: VISUAL DIAGNOSTICS ==================== */}
      <Slide5 />

    </div>
  );
}
