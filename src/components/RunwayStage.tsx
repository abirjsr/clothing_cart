import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Monitor,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  SlidersHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import {
  GarmentPiece,
  PreviewDevice,
  RunwayLook,
  RunwayMode,
  RunwaySettings,
} from '../types/runway';
import { PiecePreview } from './PiecePreview';

interface RunwayStageProps {
  looks: RunwayLook[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  settings: RunwaySettings;
  onChangeSettings: (next: RunwaySettings) => void;
  previewDevice: PreviewDevice;
  onChangePreviewDevice: (device: PreviewDevice) => void;
  isPanelOpen: boolean;
  onTogglePanel: (open: boolean) => void;
  selectedPieceId: string | null;
  onSelectPiece: (pieceId: string | null) => void;
  onAddPiece: (piece: GarmentPiece, look: RunwayLook, size: string) => void;
  onAddFullLook: (look: RunwayLook, sizesByPiece: Record<string, string>) => void;
  isLoaded: boolean;
}

const DESKTOP_MODE_OPTIONS: { id: RunwayMode; label: string; fullLabel: string }[] = [
  { id: 'ring', label: '3D Ring', fullLabel: '3D ring' },
  {
    id: 'cinema',
    label: 'Catwalk Cinema',
    fullLabel: 'Catwalk cinema — line-up with morph',
  },
  {
    id: 'queue',
    label: 'Classic Queue',
    fullLabel: 'Classic queue — first version',
  },
];

const MOBILE_MODE_OPTIONS: { id: RunwayMode; fullLabel: string }[] = [
  {
    id: 'cinema',
    fullLabel: 'Line-up with morph — 2 models + a peek of the next',
  },
  {
    id: 'ring',
    fullLabel: '3D ring — front model with neighbours at the edges',
  },
  {
    id: 'queue',
    fullLabel: 'Classic queue — first version',
  },
];

export const RunwayStage: React.FC<RunwayStageProps> = ({
  looks,
  activeIndex,
  onChangeIndex,
  settings,
  onChangeSettings,
  previewDevice,
  onChangePreviewDevice,
  isPanelOpen,
  onTogglePanel,
  selectedPieceId,
  onSelectPiece,
  onAddPiece,
  onAddFullLook,
  isLoaded,
}) => {
  const sectionRootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState<number>(1120);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState<boolean>(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [justBundledLookId, setJustBundledLookId] = useState<string | null>(null);
  const dragStartX = useRef<number | null>(null);
  const dragMoved = useRef<boolean>(false);

  const activeLook = looks[activeIndex];
  const total = looks.length;

  useEffect(() => {
    if (!isLoaded) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-runway-intro]', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, sectionRootRef);

    return () => ctx.revert();
  }, [isLoaded]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      setStageWidth(el.clientWidth);
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [previewDevice, isCustomizerOpen, isPanelOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % total);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + total) % total);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, total, onChangeIndex]);

  const getSizeForPiece = (piece: GarmentPiece) =>
    selectedSizes[piece.id] ?? piece.defaultSize;

  const handleSetSize = (pieceId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [pieceId]: size }));
  };

  const handleQuickAdd = (piece: GarmentPiece) => {
    onAddPiece(piece, activeLook, getSizeForPiece(piece));
    setRecentlyAddedId(piece.id);
    window.setTimeout(() => {
      setRecentlyAddedId((cur) => (cur === piece.id ? null : cur));
    }, 1200);
  };

  const handleBundleLook = () => {
    const sizesMap: Record<string, string> = {};
    activeLook.pieces.forEach((p) => {
      sizesMap[p.id] = getSizeForPiece(p);
    });
    onAddFullLook(activeLook, sizesMap);
    setJustBundledLookId(activeLook.id);
    window.setTimeout(() => {
      setJustBundledLookId((cur) => (cur === activeLook.id ? null : cur));
    }, 1400);
  };

  const rawLookTotal = activeLook.pieces.reduce((sum, p) => sum + p.price, 0);
  const bundledLookTotal = +(rawLookTotal * 0.9).toFixed(2);

  const isMobilePreview = previewDevice === 'mobile' || stageWidth < 640;
  const activeMode = isMobilePreview ? settings.mobileStyle : settings.desktopStyle;

  const computeModelTransform = (index: number) => {
    const rawDiff = index - activeIndex;
    let delta = ((rawDiff % total) + total) % total;
    if (delta > total / 2) delta -= total;
    const forwardOffset = ((rawDiff % total) + total) % total;

    if (activeMode === 'ring') {
      if (isMobilePreview) {
        if (delta === 0) {
          return { x: 0, y: 0, scale: 1, zIndex: 55, opacity: 1, blur: 0 };
        }
        if (Math.abs(delta) === 1) {
          return {
            x: delta * stageWidth * 0.37,
            y: -16,
            scale: 0.72,
            zIndex: 35,
            opacity: 0.82,
            blur: 0,
          };
        }
        if (Math.abs(delta) === 2) {
          return {
            x: delta * stageWidth * 0.45,
            y: -30,
            scale: 0.56,
            zIndex: 20,
            opacity: 0.22,
            blur: 1.8,
          };
        }
        return { x: 0, y: -42, scale: 0.46, zIndex: 10, opacity: 0, blur: 2.5 };
      }

      if (delta === 0) {
        return { x: 0, y: 0, scale: 1, zIndex: 60, opacity: 1, blur: 0 };
      }
      if (Math.abs(delta) === 1) {
        const spread =
          isPanelOpen || isCustomizerOpen ? stageWidth * 0.24 : stageWidth * 0.21;
        return {
          x: Math.sign(delta) * spread,
          y: -18,
          scale: 0.81,
          zIndex: 45,
          opacity: 0.96,
          blur: 0,
        };
      }
      if (Math.abs(delta) === 2) {
        const spread =
          isPanelOpen || isCustomizerOpen ? stageWidth * 0.42 : stageWidth * 0.38;
        return {
          x: Math.sign(delta) * spread,
          y: -34,
          scale: 0.65,
          zIndex: 28,
          opacity: 0.74,
          blur: 1.2,
        };
      }
      return {
        x: 0,
        y: -48,
        scale: 0.5,
        zIndex: 10,
        opacity: 0.14,
        blur: 2.5,
      };
    }

    if (activeMode === 'cinema') {
      if (isMobilePreview) {
        // Line-up with morph: 2 models + a peek of the next
        if (forwardOffset === 0) {
          return {
            x: stageWidth * 0.11,
            y: 0,
            scale: 1,
            zIndex: 60,
            opacity: 1,
            blur: 0,
          };
        }
        if (forwardOffset === 1) {
          return {
            x: -stageWidth * 0.25,
            y: -14,
            scale: 0.76,
            zIndex: 45,
            opacity: 0.9,
            blur: 0,
          };
        }
        if (forwardOffset === 2) {
          return {
            x: -stageWidth * 0.47,
            y: -26,
            scale: 0.6,
            zIndex: 30,
            opacity: 0.55,
            blur: 1,
          };
        }
        return {
          x: -stageWidth * 0.62,
          y: -36,
          scale: 0.48,
          zIndex: 10,
          opacity: 0,
          blur: 2,
        };
      }

      const activeX =
        isPanelOpen || isCustomizerOpen ? stageWidth * 0.18 : stageWidth * 0.24;
      if (forwardOffset === 0) {
        return { x: activeX, y: 0, scale: 1.03, zIndex: 60, opacity: 1, blur: 0 };
      }
      if (isPanelOpen && forwardOffset >= 3) {
        return {
          x: activeX - stageWidth * 0.45,
          y: -42,
          scale: 0.52,
          zIndex: 15,
          opacity: 0,
          blur: 2,
        };
      }
      const stepOffset =
        stageWidth * (0.165 * forwardOffset - 0.011 * forwardOffset * forwardOffset);
      return {
        x: activeX - stepOffset,
        y: -forwardOffset * 13,
        scale: Math.pow(0.84, forwardOffset),
        zIndex: 60 - forwardOffset * 8,
        opacity: Math.max(0.56, 1 - forwardOffset * 0.08),
        blur: forwardOffset >= 4 ? 1 : 0,
      };
    }

    // Classic Queue mode
    if (isMobilePreview) {
      if (forwardOffset === 0) {
        return {
          x: -stageWidth * 0.11,
          y: 0,
          scale: 1,
          zIndex: 60,
          opacity: 1,
          blur: 0,
        };
      }
      if (forwardOffset === 1) {
        return {
          x: stageWidth * 0.25,
          y: -14,
          scale: 0.76,
          zIndex: 45,
          opacity: 0.9,
          blur: 0,
        };
      }
      if (forwardOffset === 2) {
        return {
          x: stageWidth * 0.47,
          y: -26,
          scale: 0.6,
          zIndex: 30,
          opacity: 0.55,
          blur: 1,
        };
      }
      return {
        x: stageWidth * 0.62,
        y: -36,
        scale: 0.48,
        zIndex: 10,
        opacity: 0,
        blur: 2,
      };
    }

    const queueActiveX =
      isPanelOpen || isCustomizerOpen ? -stageWidth * 0.18 : -stageWidth * 0.24;
    if (forwardOffset === 0) {
      return { x: queueActiveX, y: 0, scale: 1.03, zIndex: 60, opacity: 1, blur: 0 };
    }
    if (isPanelOpen && forwardOffset >= 3) {
      return {
        x: queueActiveX + stageWidth * 0.45,
        y: -42,
        scale: 0.52,
        zIndex: 15,
        opacity: 0,
        blur: 2,
      };
    }
    const stepOffset =
      stageWidth * (0.165 * forwardOffset - 0.011 * forwardOffset * forwardOffset);
    return {
      x: queueActiveX + stepOffset,
      y: -forwardOffset * 13,
      scale: Math.pow(0.84, forwardOffset),
      zIndex: 60 - forwardOffset * 8,
      opacity: Math.max(0.56, 1 - forwardOffset * 0.08),
      blur: forwardOffset >= 4 ? 1 : 0,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartX.current = e.clientX;
    dragMoved.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    if (Math.abs(e.clientX - dragStartX.current) > 10) {
      dragMoved.current = true;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const diff = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(diff) > 48) {
      if (diff < 0) {
        onChangeIndex((activeIndex + 1) % total);
      } else {
        onChangeIndex((activeIndex - 1 + total) % total);
      }
    }
  };

  const stageHeightStyle: React.CSSProperties =
    settings.heightPreset === 'custom'
      ? { minHeight: `${Math.max(70, settings.customHeightVh)}vh` }
      : {};

  return (
    <section
      ref={sectionRootRef}
      id="runway"
      className="relative bg-white border-b border-zinc-200/80 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row">
        {/* Left Runway Customizer Studio Drawer (Matches Video 0:04-0:28) */}
        {isCustomizerOpen && (
          <aside
            aria-label="Runway settings"
            className="w-full lg:w-[320px] xl:w-[340px] shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200/90 bg-zinc-50/70 p-5 sm:p-6 flex flex-col justify-between gap-6 z-40"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                <div>
                  <h2 className="font-display text-sm font-semibold text-zinc-950">
                    The Runway
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Movement & viewport controls
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustomizerOpen(false)}
                  aria-label="Close Runway customizer"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-950 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Preview Viewport Switch */}
              <div>
                <span className="block text-xs font-medium text-zinc-700 mb-2">
                  Preview viewport
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-200/70 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangePreviewDevice('desktop')}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePreviewDevice('mobile')}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mobile</span>
                  </button>
                </div>
              </div>

              {/* Desktop Style */}
              <div>
                <label
                  htmlFor="desktop-style-select"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  Desktop style
                </label>
                <select
                  id="desktop-style-select"
                  value={settings.desktopStyle}
                  onChange={(e) => {
                    onChangePreviewDevice('desktop');
                    onChangeSettings({
                      ...settings,
                      desktopStyle: e.target.value as RunwayMode,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-950 cursor-pointer"
                >
                  {DESKTOP_MODE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.fullLabel}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mobile Style */}
              <div>
                <label
                  htmlFor="mobile-style-select"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  Mobile style
                </label>
                <select
                  id="mobile-style-select"
                  value={settings.mobileStyle}
                  onChange={(e) => {
                    onChangePreviewDevice('mobile');
                    onChangeSettings({
                      ...settings,
                      mobileStyle: e.target.value as RunwayMode,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-950 cursor-pointer"
                >
                  {MOBILE_MODE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.fullLabel}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-zinc-500 leading-snug">
                  Shoppers swipe left / right to change the look.
                </p>
              </div>

              {/* Mobile Product Panel Corner Radius */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="mobile-radius-slider"
                    className="text-xs font-medium text-zinc-700"
                  >
                    Mobile card corner radius
                  </label>
                  <span className="text-xs font-medium text-zinc-900 tabular-nums">
                    {settings.mobileCardRadius} px
                  </span>
                </div>
                <input
                  id="mobile-radius-slider"
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={settings.mobileCardRadius}
                  onChange={(e) => {
                    onChangePreviewDevice('mobile');
                    onChangeSettings({
                      ...settings,
                      mobileCardRadius: Number(e.target.value),
                    });
                  }}
                  className="w-full accent-zinc-950 cursor-pointer"
                />
              </div>

              {/* Section Height */}
              <div className="pt-2 border-t border-zinc-200/80 space-y-3">
                <div>
                  <label
                    htmlFor="section-height-select"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Section height
                  </label>
                  <select
                    id="section-height-select"
                    value={settings.heightPreset}
                    onChange={(e) =>
                      onChangeSettings({
                        ...settings,
                        heightPreset: e.target.value as 'full' | 'custom',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-900 focus:outline-none focus:border-zinc-950 cursor-pointer"
                  >
                    <option value="full">Full screen (100vh)</option>
                    <option value="custom">Custom height</option>
                  </select>
                </div>

                {settings.heightPreset === 'custom' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="custom-vh-slider"
                        className="text-xs font-medium text-zinc-700"
                      >
                        Custom height
                      </label>
                      <span className="text-xs font-medium text-zinc-900 tabular-nums">
                        {settings.customHeightVh} vh
                      </span>
                    </div>
                    <input
                      id="custom-vh-slider"
                      type="range"
                      min={75}
                      max={115}
                      step={1}
                      value={settings.customHeightVh}
                      onChange={(e) =>
                        onChangeSettings({
                          ...settings,
                          customHeightVh: Number(e.target.value),
                        })
                      }
                      className="w-full accent-zinc-950 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onChangeSettings({
                  desktopStyle: 'ring',
                  mobileStyle: 'cinema',
                  mobileCardRadius: 20,
                  heightPreset: 'full',
                  customHeightVh: 100,
                })
              }
              className="w-full py-2 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:text-zinc-950 hover:border-zinc-300 transition-colors cursor-pointer"
            >
              Reset Defaults
            </button>
          </aside>
        )}

        {/* Main Runway Stage + Right-Hand Inspector */}
        <div
          className={`flex-1 min-w-0 ${
            previewDevice === 'mobile'
              ? 'bg-zinc-100/80 py-6 px-4 flex justify-center items-start'
              : isPanelOpen
              ? 'lg:grid lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px]'
              : ''
          }`}
        >
          {/* Runway Stage Column */}
          <div
            style={stageHeightStyle}
            className={`relative flex flex-col bg-white ${
              previewDevice === 'mobile'
                ? 'w-full max-w-[390px] min-h-[730px] rounded-[28px] border border-zinc-200 shadow-lg overflow-hidden'
                : settings.heightPreset === 'full'
                ? 'min-h-[640px] sm:min-h-[700px] lg:h-[calc(100vh-4rem)] lg:min-h-[660px] lg:max-h-[880px]'
                : 'min-h-[620px]'
            }`}
          >
            {/* Stage Editorial Header & Movement Controls */}
            <div
              className={`relative z-30 flex flex-col gap-3.5 ${
                previewDevice === 'mobile'
                  ? 'px-5 pt-5'
                  : 'px-5 sm:px-8 lg:px-10 pt-5 sm:pt-7 lg:flex-row lg:items-start lg:justify-between'
              }`}
            >
              <div data-runway-intro className="max-w-md">
                <h1
                  className={`font-display font-semibold tracking-tight text-zinc-950 leading-[1.08] text-balance ${
                    previewDevice === 'mobile'
                      ? 'text-2xl'
                      : 'text-3xl sm:text-4xl lg:text-[42px]'
                  }`}
                >
                  Try the Look.
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">
                  Six looks, styled head to toe. Tap a pin to see the piece.
                </p>
              </div>

              {/* Interactive Runway Controls */}
              <div data-runway-intro className="flex flex-wrap items-center gap-2 shrink-0">
                {previewDevice === 'desktop' && (
                  <div
                    role="tablist"
                    aria-label="Runway movement style"
                    className="hidden sm:inline-flex items-center p-1 bg-zinc-100 rounded-full border border-zinc-200/70"
                  >
                    {DESKTOP_MODE_OPTIONS.map((opt) => {
                      const isActive = settings.desktopStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() =>
                            onChangeSettings({ ...settings, desktopStyle: opt.id })
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-white text-zinc-950 shadow-sm'
                              : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsCustomizerOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCustomizerOpen
                      ? 'bg-zinc-950 border-zinc-950 text-white'
                      : 'bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Customize</span>
                </button>

                {previewDevice === 'desktop' && (
                  <button
                    type="button"
                    onClick={() => onTogglePanel(!isPanelOpen)}
                    className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-zinc-200 bg-white text-xs font-medium text-zinc-900 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPanelOpen ? (
                      <>
                        <PanelRightClose className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hide look</span>
                      </>
                    ) : (
                      <>
                        <PanelRightOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>In this look</span>
                      </>
                    )}
                  </button>
                )}

                {previewDevice === 'mobile' && (
                  <button
                    type="button"
                    onClick={() => onChangePreviewDevice('desktop')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-zinc-200 bg-white text-xs font-medium text-zinc-900 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Desktop view</span>
                  </button>
                )}
              </div>
            </div>

            {/* 3D Runway Floor Stage */}
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className={`relative flex-1 w-full overflow-hidden select-none cursor-grab active:cursor-grabbing ${
                previewDevice === 'mobile' ? 'min-h-[370px]' : 'min-h-[420px] sm:min-h-[480px]'
              }`}
            >
              {/* Subtle studio floor depth gradient */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 60% at 50% 90%, rgba(0,0,0,0.045) 0%, rgba(0,0,0,0) 72%)',
                }}
                aria-hidden="true"
              />

              {/* Models */}
              {looks.map((look, idx) => {
                const isActive = idx === activeIndex;
                const { x, y, scale, zIndex, opacity, blur } =
                  computeModelTransform(idx);

                return (
                  <div
                    key={look.id}
                    onClick={() => {
                      if (dragMoved.current) return;
                      if (!isActive) {
                        onChangeIndex(idx);
                      }
                    }}
                    style={{
                      transform: `translate3d(calc(-50% + ${x}px), ${y}px, 0) scale(${scale})`,
                      zIndex,
                      opacity,
                      filter: blur > 0 ? `blur(${blur}px)` : 'none',
                    }}
                    className={`runway-transition absolute left-1/2 bottom-2 sm:bottom-3 h-[92%] sm:h-[95%] aspect-[2/3] origin-bottom transition-[transform,opacity,filter] duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <img
                      src={look.imageUrl}
                      alt={`${look.indexLabel} ${look.title} — full body look`}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain object-bottom mix-blend-multiply pointer-events-none select-none"
                    />

                    {/* Interactive Garment Hotspot Pins (Active Model Only) */}
                    {isActive &&
                      look.pieces.map((piece) => {
                        const isPinSelected = selectedPieceId === piece.id;
                        return (
                          <div
                            key={piece.id}
                            style={{
                              top: piece.pinPosition.top,
                              left: piece.pinPosition.left,
                            }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectPiece(piece.id);
                                if (previewDevice === 'desktop') {
                                  onTogglePanel(true);
                                }
                              }}
                              aria-label={`Inspect ${piece.name} (${piece.price} dollars)`}
                              className={`group flex items-center gap-2 rounded-full pl-1 pr-3 py-1 transition-all duration-200 cursor-pointer border shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 ${
                                isPinSelected
                                  ? 'bg-zinc-950 text-white border-zinc-950 scale-105 shadow-md'
                                  : 'bg-white/95 backdrop-blur-sm text-zinc-950 border-zinc-200 hover:border-zinc-400 hover:scale-105'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold tabular-nums transition-colors ${
                                  isPinSelected
                                    ? 'bg-white text-zinc-950'
                                    : 'bg-zinc-100 text-zinc-900 group-hover:bg-zinc-950 group-hover:text-white'
                                }`}
                              >
                                {piece.pinNumber}
                              </span>
                              <span className="text-xs font-medium whitespace-nowrap max-w-[125px] sm:max-w-[180px] truncate">
                                {piece.name}
                              </span>
                            </button>
                          </div>
                        );
                      })}
                  </div>
                );
              })}
            </div>

            {/* Mobile Horizontal Product Strip (shown on real mobile OR inside Mobile Preview) */}
            <div
              className={`${
                previewDevice === 'mobile' ? 'block' : 'lg:hidden'
              } border-t border-zinc-200/80 bg-white px-4 sm:px-5 pt-3.5 pb-4`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-500 tabular-nums">
                    {activeLook.indexLabel}
                  </span>
                  <span className="text-sm font-semibold text-zinc-950">
                    {activeLook.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleBundleLook}
                  className="text-xs font-medium text-zinc-950 underline underline-offset-4 hover:text-zinc-600 cursor-pointer whitespace-nowrap"
                >
                  {justBundledLookId === activeLook.id
                    ? 'Added full look'
                    : `Add full look · $${bundledLookTotal.toFixed(0)}`}
                </button>
              </div>

              <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
                {activeLook.pieces.map((piece) => {
                  const isSelected = selectedPieceId === piece.id;
                  const wasAdded = recentlyAddedId === piece.id;
                  return (
                    <div
                      key={piece.id}
                      onClick={() => onSelectPiece(piece.id)}
                      style={{ borderRadius: `${settings.mobileCardRadius}px` }}
                      className={`min-w-[235px] flex items-center gap-3 p-2.5 border transition-colors cursor-pointer shrink-0 ${
                        isSelected
                          ? 'border-zinc-950 bg-zinc-50'
                          : 'border-zinc-200/90 bg-white'
                      }`}
                    >
                      <div
                        style={{
                          borderRadius: `${Math.max(6, settings.mobileCardRadius - 6)}px`,
                        }}
                        className="relative w-14 h-14 bg-[#f2f2f0] overflow-hidden flex items-center justify-center shrink-0 p-1"
                      >
                        <span className="absolute top-1 left-1 z-10 w-4 h-4 rounded-full bg-white text-[10px] font-semibold text-zinc-900 flex items-center justify-center border border-zinc-200/80 tabular-nums">
                          {piece.pinNumber}
                        </span>
                        <PiecePreview piece={piece} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-medium tracking-wider uppercase text-zinc-500 truncate">
                          {piece.brand}
                        </p>
                        <p className="text-xs font-semibold text-zinc-950 truncate">
                          {piece.name}
                        </p>
                        <p className="text-xs text-zinc-700 tabular-nums mt-0.5">
                          ${piece.price.toFixed(2)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickAdd(piece);
                        }}
                        aria-label={`Add ${piece.name} to bag`}
                        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          wasAdded
                            ? 'bg-zinc-950 border-zinc-950 text-white'
                            : 'border-zinc-200 text-zinc-900 hover:bg-zinc-950 hover:text-white'
                        }`}
                      >
                        {wasAdded ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Runway Index & Stepper Bar */}
            <div className="relative z-30 border-t border-zinc-200/70 bg-white px-5 sm:px-8 lg:px-10 h-14 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex - 1 + total) % total)}
                  aria-label="Previous look"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-3 sm:gap-4">
                  {looks.map((look, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={look.id}
                        type="button"
                        onClick={() => onChangeIndex(idx)}
                        className={`inline-flex items-center gap-2 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                          isCurrent
                            ? 'text-zinc-950 font-semibold'
                            : 'text-zinc-400 hover:text-zinc-700 font-medium'
                        }`}
                      >
                        <span className="tabular-nums">{look.indexLabel}</span>
                        {isCurrent && previewDevice !== 'mobile' && (
                          <span className="hidden sm:inline text-zinc-900">
                            {look.title}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex + 1) % total)}
                  aria-label="Next look"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Right-Hand "In this look" Product Inspector Panel */}
          {isPanelOpen && previewDevice === 'desktop' && (
            <aside
              aria-label="Pieces in this look"
              style={stageHeightStyle}
              className={`hidden lg:flex flex-col border-l border-zinc-200/90 bg-white ${
                settings.heightPreset === 'full'
                  ? 'h-[calc(100vh-4rem)] min-h-[660px] max-h-[880px]'
                  : 'min-h-[620px]'
              }`}
            >
              {/* Panel Header */}
              <div className="px-6 pt-6 pb-4 border-b border-zinc-200/80 flex items-baseline justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-zinc-950">
                    In this look
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {activeLook.indexLabel} · {activeLook.title}
                  </p>
                </div>
                <span className="text-xs font-medium tracking-wide uppercase text-zinc-500 tabular-nums">
                  {activeLook.pieces.length} pieces
                </span>
              </div>

              {/* Piece List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-zinc-200/70">
                {activeLook.pieces.map((piece) => {
                  const isSelected = selectedPieceId === piece.id;
                  const activeSize = getSizeForPiece(piece);
                  const wasAdded = recentlyAddedId === piece.id;

                  return (
                    <div
                      key={piece.id}
                      onMouseEnter={() => onSelectPiece(piece.id)}
                      onClick={() => onSelectPiece(piece.id)}
                      className={`py-4 first:pt-2 last:pb-2 transition-colors rounded-xl px-2 -mx-2 cursor-pointer ${
                        isSelected ? 'bg-zinc-50/90' : 'hover:bg-zinc-50/50'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Studio Square Thumbnail */}
                        <div className="relative w-20 h-20 rounded-xl bg-[#f2f2f0] overflow-hidden flex items-center justify-center shrink-0 border border-zinc-200/60 p-1">
                          <span
                            className={`absolute top-1.5 left-1.5 z-10 w-5 h-5 rounded-full text-[11px] font-semibold tabular-nums flex items-center justify-center border ${
                              isSelected
                                ? 'bg-zinc-950 text-white border-zinc-950'
                                : 'bg-white text-zinc-900 border-zinc-200/80'
                            }`}
                          >
                            {piece.pinNumber}
                          </span>
                          <PiecePreview piece={piece} className="w-full h-full" />
                        </div>

                        {/* Metadata & Quick Size */}
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-medium tracking-wider uppercase text-zinc-500">
                            {piece.brand}
                          </p>
                          <h3 className="text-sm font-semibold text-zinc-950 mt-0.5 truncate">
                            {piece.name}
                          </h3>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {piece.colorway}
                          </p>
                          <p className="text-sm font-medium text-zinc-900 tabular-nums mt-1.5">
                            ${piece.price.toFixed(2)}
                          </p>
                        </div>

                        {/* Add Single Piece Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuickAdd(piece);
                          }}
                          aria-label={`Add ${piece.name} to bag`}
                          className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-all duration-150 cursor-pointer mt-1 ${
                            wasAdded
                              ? 'bg-zinc-950 border-zinc-950 text-white'
                              : 'bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-950 hover:text-white hover:border-zinc-950'
                          }`}
                        >
                          {wasAdded ? (
                            <Check className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {/* Compact Size Selector Row */}
                      <div className="mt-3 pl-[94px] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 flex-wrap">
                          {piece.sizes.map((size) => (
                            <button
                              key={size}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSetSize(piece.id, size);
                              }}
                              className={`min-w-[28px] h-7 px-2 rounded-md text-[11px] font-medium tabular-nums transition-colors cursor-pointer ${
                                activeSize === size
                                  ? 'bg-zinc-950 text-white'
                                  : 'bg-white border border-zinc-200 text-zinc-700 hover:border-zinc-400'
                              }`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bundle Footer */}
              <div className="px-6 py-5 border-t border-zinc-200/80 bg-zinc-50/60">
                <div className="flex items-end justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950">
                      Complete the look
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Bundle all 3 and save 10%
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-xs text-zinc-400 line-through mr-2">
                      ${rawLookTotal.toFixed(2)}
                    </span>
                    <span className="text-base font-semibold text-zinc-950">
                      ${bundledLookTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBundleLook}
                  className="w-full py-3.5 px-5 rounded-full bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2"
                >
                  {justBundledLookId === activeLook.id ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Full look added to bag</span>
                    </>
                  ) : (
                    <>
                      <span>Add full look to bag</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
};
