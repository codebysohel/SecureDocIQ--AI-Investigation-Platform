import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Slide5() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);

  const topLeftRef = useRef(null);
  const stage1Ref = useRef(null);
  const stage2Ref = useRef(null);
  const stage3Ref = useRef(null);
  const stage4Ref = useRef(null);
  const stage5Ref = useRef(null);
  const stage6Ref = useRef(null);
  const stage7Ref = useRef(null);
  const outroRef = useRef(null);

  useEffect(() => {
    const stages = [
      stage1Ref.current,
      stage2Ref.current,
      stage3Ref.current,
      stage4Ref.current,
      stage5Ref.current,
      stage6Ref.current,
      stage7Ref.current,
      outroRef.current
    ];

    gsap.set(topLeftRef.current, { opacity: 0, x: -20 });
    gsap.set(stages, { opacity: 0, scale: 0.9, y: 15 });
    gsap.set(overlayRef.current, { opacity: 1 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=750%", // Extended end parameters to allow full video playback sequence
        pin: true,
        scrub: 1.2,
        onLeave: () => {
          if (videoRef.current) videoRef.current.pause();
        },
        onLeaveBack: () => {
          if (videoRef.current) videoRef.current.pause();
        }
      }
    });

    // Stages 1–7 (Exact structural preservation)
    tl.to(topLeftRef.current, { opacity: 0.5, x: 0, duration: 0.5 }, 0)
      .to(stage1Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 0)
      .to(stage1Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 1.5)

      .to(stage2Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 2.5)
      .to(stage2Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 4)

      .to(stage3Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 5)
      .to(stage3Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 6.5)

      .to(stage4Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 7.5)
      .to(stage4Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 9)

      .to(stage5Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 10)
      .to(stage5Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 11.5)

      .to(stage6Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 12.5)
      .to(stage6Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 14)

      .to(stage7Ref.current, { opacity: 1, scale: 1, y: 0, duration: 1 }, 15)
      .to(stage7Ref.current, { opacity: 0, scale: 1.05, y: -20, duration: 1 }, 16.5)

      // Outro / Powered By Ingress
      .to(outroRef.current, { opacity: 1, scale: 1, y: 0, duration: 1.5 }, 17.5)
      
      // Hold Outro
      .to({}, { duration: 2.0 }) 
      
      // Dynamic Outro Exits: Outro and all HUD text elements fade completely
      .to(outroRef.current, { opacity: 0, scale: 1.05, y: -25, duration: 1.2 }, 21.0)
      .to(topLeftRef.current, { opacity: 0, x: -20, duration: 1.0 }, 21.0)
      .to(overlayRef.current, { opacity: 0, duration: 1.5 }, 21.0) // Fade overlay gradient completely for 100% video focus

      // Unified Callback: Reset and trigger natural playback at the 0.3s relative threshold
      .call(() => {
        const isForward = tl.scrollTrigger.direction === 1;
        if (videoRef.current) {
          if (isForward) {
            videoRef.current.currentTime = 0;
            videoRef.current.play().catch(() => {});
          } else {
            videoRef.current.pause();
          }
        }
      }, null, 22.5)

      // Hold segment to let the cinematic video play natively before unpinning
      .to({}, { duration: 4.5 });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <section 
      ref={containerRef} 
      className="relative h-screen w-full bg-[#020202] text-white overflow-hidden flex items-center justify-center select-none"
    >
      {/* Background Video Layer */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          preload="auto"
          style={{ transform: 'translate3d(0, 0, 0)', backfaceVisibility: 'hidden' }}
          className="w-full h-full object-cover opacity-100 will-change-transform"
        >
          <source src="/VIDEO5.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Cinematic overlay */}
      <div 
        ref={overlayRef} 
        className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30 pointer-events-none z-10" 
      />

      {/* TOP LEFT FIXED IDENT */}
      <div 
        ref={topLeftRef}
        className="absolute top-12 left-12 z-20 pointer-events-none font-mono text-xs tracking-[0.4em] text-white/50 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
      >
        THE DARK INTELLIGENCE
      </div>

      {/* FIXED CENTER ALIGNED STAGE CONTAINER */}
      <div className="relative z-20 w-full max-w-7xl mx-auto flex items-center justify-center h-full px-8">
        
        {/* STAGE 1 */}
        <div ref={stage1Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            MISSION INITIALIZED
          </h2>
        </div>

        {/* STAGE 2 */}
        <div ref={stage2Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            PBKDF2-HMAC-SHA256
          </h2>
          <p className="text-sm md:text-lg font-mono tracking-[0.4em] text-white/65 uppercase">
            100,000 ITERATIONS // NATIVE PASSWORD HASHING
          </p>
        </div>

        {/* STAGE 3 */}
        <div ref={stage3Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            CRYPTOGRAPHIC SESSIONS
          </h2>
          <p className="text-sm md:text-lg font-mono tracking-[0.4em] text-white/65 uppercase">
            HMAC-SHA256 AUTHENTICATION
          </p>
        </div>

        {/* STAGE 4 */}
        <div ref={stage4Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            DOCUMENT INGESTION
          </h2>
          <p className="text-sm md:text-lg font-mono tracking-[0.4em] text-white/65 uppercase">
            PDF • DOCX • TXT • CSV
          </p>
        </div>

        {/* STAGE 5 */}
        <div ref={stage5Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            SEMANTIC SEARCH
          </h2>
          <p className="text-sm md:text-lg font-mono tracking-[0.4em] text-white/65 uppercase">
            DENSE VECTOR EMBEDDINGS
          </p>
        </div>

        {/* STAGE 6 */}
        <div ref={stage6Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            VECTOR RETRIEVAL
          </h2>
          <p className="text-sm md:text-lg font-mono tracking-[0.4em] text-white/65 uppercase">
            TOP-K SIMILARITY MATCHING
          </p>
        </div>

        {/* STAGE 7 */}
        <div ref={stage7Ref} className="absolute flex flex-col items-center text-center space-y-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <h2 className="text-4xl md:text-7xl font-bold tracking-[0.25em] text-white uppercase font-sans">
            GROUNDED GENERATION
          </h2>
          <p className="text-sm md:text-lg font-mono tracking-[0.4em] text-white/65 uppercase">
            RETRIEVAL-AUGMENTED GENERATION
          </p>
        </div>

        {/* OUTRO / FINAL HOLD */}
        <div ref={outroRef} className="absolute flex flex-col items-center text-center h-[50vh] justify-between drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <div className="flex flex-col items-center space-y-4 mt-12">
            <span className="font-mono text-xs tracking-[0.4em] text-white/30 uppercase">
              POWERED BY
            </span>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-14">
              <span className="font-mono text-xs md:text-sm tracking-[0.4em] text-white/45 uppercase">FASTAPI</span>
              <span className="font-mono text-xs md:text-sm tracking-[0.4em] text-white/45 uppercase">CHROMADB</span>
              <span className="font-mono text-xs md:text-sm tracking-[0.4em] text-white/45 uppercase">GEMMA 4</span>
              <span className="font-mono text-xs md:text-sm tracking-[0.4em] text-white/45 uppercase">REACT</span>
            </div>
          </div>

          <div className="font-mono text-[9px] tracking-[0.35em] text-white/30 uppercase">
            SECURE • PRIVATE • LOCAL-FIRST
          </div>
        </div>

      </div>

    </section>
  );
}
