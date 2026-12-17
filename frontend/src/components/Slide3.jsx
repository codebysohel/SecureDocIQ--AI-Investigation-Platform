import React, { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';

const stepsData = [
  {
    id: 0,
    title: 'Analyze',
    stage: 'STAGE 01',
    description: 'Analyze — Understand every user request with advanced LLM reasoning.',
    imageUrl: 'https://i.pinimg.com/736x/19/36/86/1936861d8a74c4e47cb87752abc11b8c.jpg',
    fallback: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200',
  },
  {
    id: 1,
    title: 'Investigate',
    stage: 'STAGE 02',
    description: 'Investigate — Search trusted knowledge through Retrieval-Augmented Generation (RAG).',
    imageUrl: 'https://i.pinimg.com/736x/9d/29/e5/9d29e5b41e5d0ce46e940d1075e4d151.jpg',
    fallback: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200',
  },
  {
    id: 2,
    title: 'Infer',
    stage: 'STAGE 03',
    description: 'Infer — Fuse retrieved evidence with AI intelligence to make informed decisions.',
    imageUrl: 'https://nita-wp.imgix.net/wall-of-evidence.jpg?auto=format',
    fallback: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200',
  },
  {
    id: 3,
    title: 'Execute',
    stage: 'STAGE 04',
    description: 'Execute — Deliver accurate, personalized responses in real time.',
    imageUrl: 'https://i.pinimg.com/1200x/c9/e8/b1/c9e8b123377ac5db7d0d44a65c68343e.jpg',
    fallback: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200',
  },
];

export default function Slide3() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const contentPanelRef = useRef(null);
  const displayedIndex = useRef(0);

  const handleNavClick = (idx) => {
    if (idx === activeIndex || isAnimating) return;
    setIsAnimating(true);

    gsap.to(contentPanelRef.current, {
      opacity: 0,
      y: -20,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        setActiveIndex(idx);
        displayedIndex.current = idx;
        gsap.set(contentPanelRef.current, { y: 24, opacity: 0 });

        gsap.to(contentPanelRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
          onComplete: () => {
            setIsAnimating(false);
          }
        });
      }
    });
  };

  useEffect(() => {
    gsap.fromTo(contentPanelRef.current,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.3 }
    );
  }, []);

  const active = stepsData[activeIndex];

  return (
    <section className="relative h-screen w-full bg-[#080808] text-white overflow-hidden flex items-center">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="absolute inset-8 border border-white/[0.04] pointer-events-none hidden md:block rounded-2xl" />

      <div className="relative z-10 w-full h-full flex flex-col md:flex-row items-center max-w-7xl mx-auto px-8 md:px-20 gap-0">
        <div className="w-full md:w-[30%] flex flex-col justify-center items-start space-y-1 pr-0 md:pr-12">
          <div className="mb-10">
            <p className="font-mono text-[9px] tracking-[0.35em] text-white/25 uppercase">
              INTELLIGENCE ACTIVATED
            </p>
          </div>

          <nav className="flex flex-col space-y-6 w-full">
            {stepsData.map((item) => {
              const isActive = activeIndex === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className="text-left w-full group flex items-center gap-4 focus:outline-none"
                  style={{ cursor: isAnimating ? 'default' : 'pointer' }}
                >
                  <div
                    className="h-px flex-shrink-0 transition-all duration-500 ease-out"
                    style={{
                      width: isActive ? '28px' : '12px',
                      backgroundColor: isActive ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.12)',
                    }}
                  />
                  <span
                    className="font-sans transition-all duration-500 ease-out leading-none tracking-tight"
                    style={{
                      fontSize: isActive ? '1.75rem' : '0.95rem',
                      fontWeight: isActive ? 700 : 400,
                      color: isActive ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.28)',
                      transform: isActive ? 'scale(1.04)' : 'scale(1)',
                      transformOrigin: 'left center',
                      display: 'inline-block',
                      letterSpacing: isActive ? '-0.02em' : '0.02em',
                    }}
                  >
                    {item.title}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-12 pt-8 border-t border-white/[0.06] w-full">
            <p className="font-mono text-[9px] tracking-[0.25em] text-white/20">
              {String(activeIndex + 1).padStart(2, '0')} / {String(stepsData.length).padStart(2, '0')}
            </p>
          </div>
        </div>

        <div className="w-full md:w-[70%] h-[75vh] flex items-center justify-center relative">
          <div
            ref={contentPanelRef}
            className="w-full h-full relative rounded-2xl overflow-hidden"
            style={{ willChange: 'opacity, transform' }}
          >
            <img
              key={`img-${activeIndex}`}
              src={active.imageUrl}
              alt={active.title}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = active.fallback;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-10 flex flex-col justify-end">
              <span className="font-mono text-[9px] tracking-[0.35em] text-white/40 uppercase mb-3 block">
                {active.stage} // {active.title.toUpperCase()}
              </span>
              <p className="text-white/80 text-sm md:text-base font-light leading-relaxed max-w-lg">
                {active.description}
              </p>
            </div>

            <div className="absolute top-8 right-8">
              <span className="font-mono text-[8px] tracking-[0.3em] text-white/20 uppercase">
                SYSTEM // ONLINE
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
