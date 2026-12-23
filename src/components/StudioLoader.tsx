import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface StudioLoaderProps {
  onComplete: () => void;
}

export const StudioLoader: React.FC<StudioLoaderProps> = ({ onComplete }) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [percent, setPercent] = useState<number>(0);
  const [dismissed, setDismissed] = useState<boolean>(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      setDismissed(true);
      onComplete();
      return;
    }

    const counter = { value: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDismissed(true);
          onComplete();
        },
      });

      tl.to(counter, {
        value: 100,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: () => {
          setPercent(Math.round(counter.value));
        },
      })
        .to(
          progressBarRef.current,
          {
            scaleX: 1,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          0
        )
        .to(contentRef.current, {
          opacity: 0,
          y: -12,
          duration: 0.25,
          ease: 'power2.in',
        })
        .to(overlayRef.current, {
          yPercent: -100,
          duration: 0.65,
          ease: 'power4.inOut',
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [onComplete]);

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      aria-label="Loading KINETIC Runway"
      className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center px-6"
    >
      <div
        ref={contentRef}
        className="w-full max-w-[260px] flex flex-col items-center text-center"
      >
        <div className="inline-flex items-center gap-2.5 text-zinc-950">
          <svg
            viewBox="0 0 36 16"
            className="w-7 h-3.5 text-zinc-950"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M35.2 0.8C24.8 4.9 14.5 9.1 8.4 9.1C5.2 9.1 3.7 7.4 4.8 4.5C5.5 2.7 7.2 1.0 8.5 0C4.2 1.9 0.4 5.7 0.1 9.5C-0.3 13.8 3.2 15.9 8.2 15.5C15.1 14.9 25.5 8.1 35.2 0.8Z" />
          </svg>
          <span className="font-display text-base font-bold tracking-tight">
            KINETIC
          </span>
        </div>

        <div className="mt-6 w-full h-[1.5px] bg-zinc-200 overflow-hidden rounded-full">
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="w-full h-full bg-zinc-950 origin-left"
          />
        </div>

        <div className="mt-3 w-full flex items-center justify-between text-[11px] font-medium text-zinc-500">
          <span>Six Looks · Runway</span>
          <span className="tabular-nums text-zinc-950">
            {String(percent).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </div>
  );
};
