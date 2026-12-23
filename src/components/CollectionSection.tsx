import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react';
import { GarmentCategory, GarmentPiece, RunwayLook } from '../types/runway';
import { PiecePreview } from './PiecePreview';

gsap.registerPlugin(ScrollTrigger);

interface CollectionSectionProps {
  looks: RunwayLook[];
  onAddPiece: (piece: GarmentPiece, look: RunwayLook, size: string) => void;
  onAddFullLook: (look: RunwayLook, sizesByPiece: Record<string, string>) => void;
  onInspectOnModel: (lookIndex: number, pieceId: string) => void;
  onLayoutChange?: () => void;
}

type FilterTab = 'all' | GarmentCategory;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'tops', label: 'Tops & Knitwear' },
  { id: 'bottoms', label: 'Denim & Trousers' },
  { id: 'footwear', label: 'Footwear' },
];

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  looks,
  onAddPiece,
  onAddFullLook,
  onInspectOnModel,
  onLayoutChange,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const horizontalWrapRef = useRef<HTMLDivElement | null>(null);
  const horizontalTrackRef = useRef<HTMLDivElement | null>(null);
  const horizontalProgressRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const hasEnteredGridRef = useRef<boolean>(false);

  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [addedId, setAddedId] = useState<string | null>(null);
  const [bundledLookId, setBundledLookId] = useState<string | null>(null);

  const allEntries = useMemo(() => {
    const entries: { piece: GarmentPiece; look: RunwayLook; lookIndex: number }[] = [];
    looks.forEach((look, lookIndex) => {
      look.pieces.forEach((piece) => {
        entries.push({ piece, look, lookIndex });
      });
    });
    return entries;
  }, [looks]);

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return allEntries;
    return allEntries.filter((entry) => entry.piece.category === filter);
  }, [allEntries, filter]);

  // GSAP ScrollTrigger Horizontal Scroll for the Lookbook Showcase (Desktop) + Card Stagger
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const wrap = horizontalWrapRef.current;
        const track = horizontalTrackRef.current;
        if (!wrap || !track) return;

        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - wrap.clientWidth);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 64px',
            end: () => `+=${Math.max(600, getScrollDistance() * 1.15)}`,
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (horizontalProgressRef.current) {
                horizontalProgressRef.current.style.transform = `scaleX(${self.progress})`;
              }
            },
          },
        });

        gsap.from('[data-lookbook-card]', {
          y: 36,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 80%',
            once: true,
          },
        });
      }
    );

    const ctx = gsap.context(() => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      if (prefersReduced) return;

      gsap.from('[data-collection-header]', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-collection-header]',
          start: 'top 85%',
          once: true,
        },
      });

      gsap.from('[data-collection-card]', {
        y: 40,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 86%',
          once: true,
          onEnter: () => {
            hasEnteredGridRef.current = true;
          },
        },
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Re-animate Piece Index cards when category filter changes
  useEffect(() => {
    onLayoutChange?.();
    if (!hasEnteredGridRef.current) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-collection-card]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [filter, onLayoutChange]);

  const handleManualScroll = (direction: 'left' | 'right') => {
    const wrap = horizontalWrapRef.current;
    const scroller = wrap?.querySelector<HTMLElement>('[data-mobile-track]');
    if (scroller && window.innerWidth < 1024) {
      scroller.scrollBy({
        left: direction === 'right' ? 320 : -320,
        behavior: 'smooth',
      });
      return;
    }
    const delta = direction === 'right' ? 420 : -420;
    window.scrollBy({ top: delta, behavior: 'smooth' });
  };

  const handleAdd = (piece: GarmentPiece, look: RunwayLook) => {
    const size = selectedSizes[piece.id] ?? piece.defaultSize;
    onAddPiece(piece, look, size);
    setAddedId(piece.id);
    window.setTimeout(() => {
      setAddedId((cur) => (cur === piece.id ? null : cur));
    }, 1100);
  };

  const handleBundleFromCard = (look: RunwayLook) => {
    const sizesMap: Record<string, string> = {};
    look.pieces.forEach((p) => {
      sizesMap[p.id] = p.defaultSize;
    });
    onAddFullLook(look, sizesMap);
    setBundledLookId(look.id);
    window.setTimeout(() => {
      setBundledLookId((cur) => (cur === look.id ? null : cur));
    }, 1200);
  };

  return (
    <section
      ref={sectionRef}
      id="collection"
      className="bg-white border-b border-zinc-200/80"
    >
      {/* Part 1: GSAP Pinned Horizontal Lookbook Reel (Matching Reference Photos) */}
      <div
        ref={horizontalWrapRef}
        className="relative py-12 sm:py-16 border-b border-zinc-200/80 overflow-hidden bg-white"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10">
          {/* Editorial Lookbook Header Bar */}
          <div className="flex items-end justify-between gap-6 mb-7 sm:mb-9">
            <div>
              <p className="text-[11px] font-medium tracking-wider uppercase text-zinc-500">
                Collection Lookbook · 01–06
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 mt-1 text-balance">
                Styled Sets
              </h2>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2 mr-2">
                <button
                  type="button"
                  onClick={() => handleManualScroll('left')}
                  aria-label="Scroll lookbook left"
                  className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleManualScroll('right')}
                  aria-label="Scroll lookbook right"
                  className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onInspectOnModel(0, looks[0].pieces[0].id)}
                className="px-4 py-2 rounded-full bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Shop Runway
              </button>
            </div>
          </div>

          {/* Horizontal Lookbook Cards Track */}
          <div
            data-mobile-track
            className="overflow-x-auto lg:overflow-visible no-scrollbar"
          >
            <div
              ref={horizontalTrackRef}
              className="flex items-stretch gap-5 sm:gap-6 w-max lg:pr-10"
            >
              {looks.map((look, lookIdx) => {
                const rawTotal = look.pieces.reduce((s, p) => s + p.price, 0);
                const bundleTotal = +(rawTotal * 0.9).toFixed(2);
                const isBundled = bundledLookId === look.id;

                return (
                  <article
                    key={look.id}
                    data-lookbook-card
                    onClick={() => onInspectOnModel(lookIdx, look.pieces[0].id)}
                    className="group w-[72vw] sm:w-[290px] lg:w-[325px] xl:w-[340px] shrink-0 flex flex-col cursor-pointer"
                  >
                    {/* Tall Studio Lookbook Frame (Matching Reference Card Proportion) */}
                    <div className="relative aspect-[3/4] bg-[#efefef] rounded-xl overflow-hidden flex items-end justify-center pt-5 px-4">
                      <span className="absolute top-3.5 left-3.5 z-10 text-xs font-medium text-zinc-500 tabular-nums">
                        {look.indexLabel}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBundleFromCard(look);
                        }}
                        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-zinc-200/80 text-[11px] font-medium text-zinc-900 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer whitespace-nowrap"
                      >
                        {isBundled ? (
                          <>
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>Bundled</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" aria-hidden="true" />
                            <span>Bundle Set</span>
                          </>
                        )}
                      </button>

                      <img
                        src={look.imageUrl}
                        alt={`${look.indexLabel} ${look.title}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain object-bottom mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] select-none"
                      />
                    </div>

                    {/* Clean Minimalist Label Row Beneath Frame */}
                    <div className="pt-3 flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-zinc-950 truncate group-hover:underline underline-offset-4">
                          {look.title}
                        </h3>
                        <p className="text-xs text-zinc-500 truncate mt-0.5">
                          3-piece styled bundle
                        </p>
                      </div>
                      <span className="text-sm font-medium text-zinc-900 tabular-nums shrink-0">
                        ${bundleTotal.toFixed(2)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Scrubbed GSAP Progress Hairline */}
          <div className="hidden lg:block mt-8 w-full h-[1.5px] bg-zinc-200/80 overflow-hidden rounded-full">
            <div
              ref={horizontalProgressRef}
              style={{ transform: 'scaleX(0)' }}
              className="w-full h-full bg-zinc-950 origin-left will-change-transform"
            />
          </div>
        </div>
      </div>

      {/* Part 2: Filterable Piece Index Grid with GSAP Stagger + Locomotive Depth */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-16 sm:py-24">
        <div
          data-collection-header
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-200/80"
        >
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance">
              Piece Index
            </h2>
            <p className="mt-2 text-sm text-zinc-500 leading-relaxed">
              Every garment and silhouette featured across the six runway looks. Select a piece to inspect it on the model or add directly to your bag.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter collection by category"
            className="inline-flex items-center p-1 bg-zinc-100 rounded-full border border-zinc-200/70 self-start md:self-auto overflow-x-auto max-w-full"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          {filteredEntries.map(({ piece, look, lookIndex }, idx) => {
            const activeSize = selectedSizes[piece.id] ?? piece.defaultSize;
            const isAdded = addedId === piece.id;
            const columnSpeed = idx % 3 === 1 ? '0.05' : idx % 3 === 2 ? '0.03' : '0.01';

            return (
              <div
                key={piece.id}
                data-scroll
                data-scroll-speed={columnSpeed}
                className="flex"
              >
                <article
                  data-collection-card
                  className="group w-full flex flex-col bg-white rounded-2xl border border-zinc-200/80 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[4/3] bg-[#f2f2f0] flex items-center justify-center p-4 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onInspectOnModel(lookIndex, piece.id)}
                      className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Look {look.indexLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <PiecePreview
                      piece={piece}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium tracking-wider uppercase text-zinc-500">
                          {piece.brand} · {piece.colorway}
                        </span>
                        <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                          ${piece.price.toFixed(2)}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-zinc-950 mt-1">
                        {piece.name}
                      </h3>
                      <p className="text-xs text-zinc-500 mt-1">
                        {piece.materialNote}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1 flex-wrap">
                        {piece.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [piece.id]: size }))
                            }
                            className={`min-w-[28px] h-7 px-2 rounded-md text-[11px] font-medium tabular-nums transition-colors cursor-pointer ${
                              activeSize === size
                                ? 'bg-zinc-950 text-white'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAdd(piece, look)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAdded
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 text-zinc-950 hover:bg-zinc-950 hover:text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
