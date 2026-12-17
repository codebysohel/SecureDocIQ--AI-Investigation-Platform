import React from 'react';

// --- Structured high-clarity data with requested URLs & secure Retinal backups ---
export const accordionItems = [
  {
    id: 1,
    title: 'Analyze',
    targetUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1000&auto=format&fit=crop', // Beautiful virtual interface graphic
    fallbackUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1000',
  },
  {
    id: 2,
    title: 'Investigate',
    targetUrl: 'https://i.pinimg.com/1200x/d1/48/f7/d148f7d227595612958c837954c5a17b.jpg', // Pinterest Batman Detective shot
    fallbackUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1000',
  },
  {
    id: 3,
    title: 'Infer',
    targetUrl: 'https://nita-wp.imgix.net/wall-of-evidence.jpg?auto=format', // Wall of Evidence
    fallbackUrl: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?q=80&w=1000',
  },
  {
    id: 4,
    title: 'Execute',
    targetUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF3vvob-PfR1OZljhPRA9eL5VQJwsWmzM4_KTzacSZBo0pMJrqIZIFxH8&s=10', // Google thumbnail
    fallbackUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000', // Cinematic Unsplash fallback
  },
];

const AccordionItem = ({ item, isActive }) => {
  return (
    <div
      style={{
        transform: 'translate3d(0,0,0)',
        backfaceVisibility: 'hidden',
        willChange: 'width, transform'
      }}
      className={`
        relative h-[430px] rounded-2xl overflow-hidden cursor-pointer
        transition-all duration-[800ms] ease-[cubic-bezier(0.25,1,0.5,1)]
        border border-black/5
        ${isActive ? 'w-[320px] md:w-[400px] shadow-xl' : 'w-[50px] md:w-[65px]'}
      `}
    >
      {/* Background Image */}
      <img
        src={item.targetUrl}
        alt={item.title}
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        onError={(e) => { 
          e.target.onerror = null; 
          e.target.src = item.fallbackUrl; 
        }}
      />
      
      {/* Dark tint overlay for aesthetic contrast */}
      <div className="absolute inset-0 bg-black/30 transition-opacity duration-500" />

      {/* Caption Text — Zero shadows, stark typography */}
      <span
        className={`
          absolute text-white text-xs md:text-sm font-mono tracking-[0.2em] font-black uppercase whitespace-nowrap
          transition-all duration-500 ease-out
          ${
            isActive
              ? 'bottom-6 left-6 rotate-0 opacity-100'
              : 'bottom-20 left-1/2 -translate-x-1/2 -rotate-90 opacity-40'
          }
        `}
      >
        {item.title}
      </span>
    </div>
  );
};

export function InteractiveImageAccordion({ activeIndex }) {
  return (
    <div className="flex flex-row items-center justify-center gap-3.5 p-4 overflow-hidden w-full max-w-4xl mx-auto">
      {accordionItems.map((item, index) => (
        <AccordionItem
          key={item.id}
          item={item}
          isActive={index === activeIndex}
        />
      ))}
    </div>
  );
}
