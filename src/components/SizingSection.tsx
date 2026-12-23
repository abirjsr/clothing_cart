import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const SizingSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-sizing-intro]', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from('[data-sizing-card]', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-sizing-grid]',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        id="sizing"
        className="py-16 sm:py-24 bg-zinc-50/70 border-b border-zinc-200/80"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-10 lg:gap-16 items-start">
            <div data-sizing-intro data-scroll data-scroll-speed="0.04">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance">
                Silhouette & Fit Standards
              </h2>
              <p className="mt-3 text-sm text-zinc-500 leading-relaxed">
                Every look is proportioned around relaxed volume—dropped shoulders on 340–500gsm tops, full-length wide leg openings on bottoms, and true-to-size court footwear.
              </p>
            </div>

            <div
              data-sizing-grid
              className="grid grid-cols-1 sm:grid-cols-3 gap-6"
            >
              <div data-scroll data-scroll-speed="0.02">
                <div
                  data-sizing-card
                  className="h-full bg-white rounded-2xl border border-zinc-200/80 p-6"
                >
                  <p className="text-xs font-medium tracking-wider uppercase text-zinc-500">
                    01 · Tops & Knitwear
                  </p>
                  <h3 className="font-display text-base font-semibold text-zinc-950 mt-2">
                    Boxy Cropped Block
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                    Cut wide through the chest with structured rib cuffs that hold shape at the waist.
                  </p>
                  <dl className="mt-4 pt-4 border-t border-zinc-100 space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">Size M Chest</dt>
                      <dd className="font-medium text-zinc-950">61 cm</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">Size L Chest</dt>
                      <dd className="font-medium text-zinc-950">64 cm</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">Jersey / Fleece</dt>
                      <dd className="font-medium text-zinc-950">340–500 gsm</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div data-scroll data-scroll-speed="0.05">
                <div
                  data-sizing-card
                  className="h-full bg-white rounded-2xl border border-zinc-200/80 p-6"
                >
                  <p className="text-xs font-medium tracking-wider uppercase text-zinc-500">
                    02 · Denim & Trousers
                  </p>
                  <h3 className="font-display text-base font-semibold text-zinc-950 mt-2">
                    Full-Length Drape
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                    Mid-rise waist with a generous straight leg engineered to stack cleanly over sneakers.
                  </p>
                  <dl className="mt-4 pt-4 border-t border-zinc-100 space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">Size 32 Waist</dt>
                      <dd className="font-medium text-zinc-950">84 cm</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">Leg Opening</dt>
                      <dd className="font-medium text-zinc-950">25.5 cm</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">Standard Inseam</dt>
                      <dd className="font-medium text-zinc-950">81 cm</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div data-scroll data-scroll-speed="0.08">
                <div
                  data-sizing-card
                  className="h-full bg-white rounded-2xl border border-zinc-200/80 p-6"
                >
                  <p className="text-xs font-medium tracking-wider uppercase text-zinc-500">
                    03 · Footwear
                  </p>
                  <h3 className="font-display text-base font-semibold text-zinc-950 mt-2">
                    True-to-Size Last
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                    Standard US D-width athletic last with cushioned collars and sculpted cupsoles.
                  </p>
                  <dl className="mt-4 pt-4 border-t border-zinc-100 space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">US 9 / EU</dt>
                      <dd className="font-medium text-zinc-950">42.5 (27 cm)</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">US 10 / EU</dt>
                      <dd className="font-medium text-zinc-950">44.0 (28 cm)</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-zinc-500">US 11 / EU</dt>
                      <dd className="font-medium text-zinc-950">45.0 (29 cm)</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-white py-10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-zinc-950">KINETIC</span>
            <span aria-hidden="true">·</span>
            <span>Six Looks Runway Archive</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Complimentary 30-day returns</span>
            <span aria-hidden="true">·</span>
            <span>10% automatic 3-piece look bundle</span>
          </div>
        </div>
      </footer>
    </>
  );
};
