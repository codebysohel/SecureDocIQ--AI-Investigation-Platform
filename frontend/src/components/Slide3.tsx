import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import InteractiveImageAccordion from "./ui/interactive-image-accordion";

gsap.registerPlugin(ScrollTrigger);

export default function Slide3() {

  const sectionRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const analyze = useRef<HTMLDivElement>(null);
  const investigate = useRef<HTMLDivElement>(null);
  const infer = useRef<HTMLDivElement>(null);
  const execute = useRef<HTMLDivElement>(null);

  useEffect(() => {

    const ctx = gsap.context(() => {

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=260%",
          scrub: 1,
          pin: true,
        },
      });

      tl.to(
        analyze.current,
        {
          opacity: 0.3,
          y: -20,
          duration: 1,
          onStart: () => setActiveIndex(0),
        },
        0.6
      );

      tl.fromTo(
        investigate.current,
        {
          opacity: 0,
          y: 50,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          onStart: () => setActiveIndex(1),
        },
        1
      );

      tl.to(
        investigate.current,
        {
          opacity: 0.3,
          y: -20,
          duration: 1,
        },
        1.8
      );

      tl.fromTo(
        infer.current,
        {
          opacity: 0,
          y: 50,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          onStart: () => setActiveIndex(2),
        },
        2.2
      );

      tl.to(
        infer.current,
        {
          opacity: 0.3,
          y: -20,
          duration: 1,
        },
        3
      );

      tl.fromTo(
        execute.current,
        {
          opacity: 0,
          y: 50,
        },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          onStart: () => setActiveIndex(3),
        },
        3.4
      );

    });

    return () => ctx.revert();

  }, []);

  return (

    <section
      ref={sectionRef}
      className="relative h-screen overflow-hidden bg-gradient-to-br from-white via-neutral-100 to-neutral-200"
    >

      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-16">

        {/* LEFT */}

        <div className="w-[42%]">

          <h2 className="mb-12 font-mono text-4xl font-semibold tracking-[0.18em] text-black">
            INTELLIGENCE ACTIVATED
          </h2>

          <div className="space-y-10">

            <div
              ref={analyze}
              className="opacity-100"
            >
              <h3 className="text-2xl font-semibold text-black">
                Analyze
              </h3>

              <p className="mt-2 max-w-md text-neutral-700 leading-7">
                Understand every user request with advanced LLM reasoning.
              </p>
            </div>

            <div
              ref={investigate}
              className="opacity-0"
            >
              <h3 className="text-2xl font-semibold text-black">
                Investigate
              </h3>

              <p className="mt-2 max-w-md text-neutral-700 leading-7">
                Search trusted knowledge through Retrieval-Augmented Generation.
              </p>
            </div>

            <div
              ref={infer}
              className="opacity-0"
            >
              <h3 className="text-2xl font-semibold text-black">
                Infer
              </h3>

              <p className="mt-2 max-w-md text-neutral-700 leading-7">
                Fuse retrieved evidence with AI intelligence to make informed decisions.
              </p>
            </div>

            <div
              ref={execute}
              className="opacity-0"
            >
              <h3 className="text-2xl font-semibold text-black">
                Execute
              </h3>

              <p className="mt-2 max-w-md text-neutral-700 leading-7">
                Deliver accurate, personalized responses in real time.
              </p>
            </div>

          </div>

        </div>

        {/* RIGHT */}

        <div className="w-[52%] flex justify-center">

          <InteractiveImageAccordion
            activeIndex={activeIndex}
          />

        </div>

      </div>

    </section>

  );

}
