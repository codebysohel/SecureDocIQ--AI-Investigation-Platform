import React from "react";

export const accordionItems = [
  {
    id: 1,
    title: "Analyze",
    description:
      "Understand every user request with advanced LLM reasoning.",
    image:
      "https://i.pinimg.com/736x/19/36/86/1936861d8a74c4e47cb87752abc11b8c.jpg",
  },
  {
    id: 2,
    title: "Investigate",
    description:
      "Search trusted knowledge through Retrieval-Augmented Generation.",
    image:
      "https://i.pinimg.com/736x/9d/29/e5/9d29e5b41e5d0ce46e940d1075e4d151.jpg",
  },
  {
    id: 3,
    title: "Infer",
    description:
      "Fuse retrieved evidence with AI intelligence to make informed decisions.",
    image:
      "https://nita-wp.imgix.net/wall-of-evidence.jpg?auto=format",
  },
  {
    id: 4,
    title: "Execute",
    description:
      "Deliver accurate, personalized responses in real time.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF3vvob-PfR1OZljhPRA9eL5VQJwsWmzM4_KTzacSZBo0pMJrqIZIFxH8&s=10",
  },
];

type Props = {
  activeIndex: number;
};

export default function InteractiveImageAccordion({
  activeIndex,
}: Props) {
  return (
    <div className="flex items-center justify-center gap-4">

      {accordionItems.map((item, index) => (

        <div
          key={item.id}
          className={`
            relative
            overflow-hidden
            rounded-3xl
            transition-all
            duration-700
            ease-out
            ${
              activeIndex === index
                ? "w-[360px] h-[500px]"
                : "w-[70px] h-[500px]"
            }
          `}
        >

          <img
            src={item.image}
            alt={item.title}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/30" />

          {activeIndex === index ? (
            <div className="absolute bottom-8 left-8 text-white">

              <h2 className="font-mono text-xl font-semibold tracking-[0.18em] uppercase">
                {item.title}
              </h2>

              <p className="mt-3 max-w-xs text-sm leading-6 text-white/90">
                {item.description}
              </p>

            </div>
          ) : (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 rotate-90 whitespace-nowrap">

              <p className="font-mono text-sm tracking-[0.25em] uppercase text-white">
                {item.title}
              </p>

            </div>
          )}

        </div>

      ))}

    </div>
  );
}
