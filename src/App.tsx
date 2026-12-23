import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LocomotiveScroll from 'locomotive-scroll';
import 'locomotive-scroll/locomotive-scroll.css';
import { BagDrawer } from './components/BagDrawer';
import { CollectionSection } from './components/CollectionSection';
import { RunwayStage } from './components/RunwayStage';
import { SizingSection } from './components/SizingSection';
import { StudioLoader } from './components/StudioLoader';
import { TopBar } from './components/TopBar';
import { RUNWAY_LOOKS } from './data/looks';
import {
  CartItem,
  GarmentPiece,
  PreviewDevice,
  RunwayLook,
  RunwayMode,
  RunwaySettings,
} from './types/runway';

gsap.registerPlugin(ScrollTrigger);

const BAG_STORAGE_KEY = 'kinetic_runway_bag_v1';

export default function App() {
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [settings, setSettings] = useState<RunwaySettings>({
    desktopStyle: 'ring',
    mobileStyle: 'cinema',
    mobileCardRadius: 20,
    heightPreset: 'full',
    customHeightVh: 100,
  });
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [isBagOpen, setIsBagOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<
    'runway' | 'collection' | 'sizing'
  >('runway');

  const locoRef = useRef<LocomotiveScroll | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(BAG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors
    }
  }, [cartItems]);

  // Unified Locomotive Scroll + Lenis + GSAP ScrollTrigger engine
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let tickerFn: (() => void) | null = null;

    const loco = new LocomotiveScroll({
      lenisOptions: {
        lerp: prefersReduced ? 1 : 0.085,
        smoothWheel: !prefersReduced,
      },
      scrollCallback: () => {
        ScrollTrigger.update();
      },
      initCustomTicker: (render) => {
        tickerFn = render;
        gsap.ticker.add(render);
      },
      destroyCustomTicker: (render) => {
        gsap.ticker.remove(render);
        tickerFn = null;
      },
    });

    gsap.ticker.lagSmoothing(0);
    locoRef.current = loco;

    return () => {
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
      }
      loco.destroy();
      locoRef.current = null;
    };
  }, []);

  // Pause background smooth scroll when Bag Drawer is open
  useEffect(() => {
    if (!locoRef.current) return;
    if (isBagOpen) {
      locoRef.current.stop();
    } else {
      locoRef.current.start();
    }
  }, [isBagOpen]);

  useEffect(() => {
    const sections: { id: string; key: 'runway' | 'collection' | 'sizing' }[] = [
      { id: 'runway', key: 'runway' },
      { id: 'collection', key: 'collection' },
      { id: 'sizing', key: 'sizing' },
    ];
    const onScroll = () => {
      const y = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (el && el.offsetTop <= y) {
          setActiveSection(sections[i].key);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const refreshScrollEngine = useCallback(() => {
    window.requestAnimationFrame(() => {
      locoRef.current?.resize();
      ScrollTrigger.refresh();
    });
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (locoRef.current) {
      locoRef.current.scrollTo(el, { offset: -64, duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const bagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleChangeIndex = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    setSelectedPieceId(null);
  };

  const handleAddPiece = (piece: GarmentPiece, look: RunwayLook, size: string) => {
    const key = `${piece.id}::${size}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          key,
          piece,
          lookId: look.id,
          lookTitle: look.title,
          size,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddFullLook = (
    look: RunwayLook,
    sizesByPiece: Record<string, string>
  ) => {
    setCartItems((prev) => {
      const next = [...prev];
      look.pieces.forEach((piece) => {
        const size = sizesByPiece[piece.id] ?? piece.defaultSize;
        const key = `${piece.id}::${size}`;
        const existingIdx = next.findIndex((i) => i.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + 1,
          };
        } else {
          next.push({
            key,
            piece,
            lookId: look.id,
            lookTitle: look.title,
            size,
            quantity: 1,
          });
        }
      });
      return next;
    });
    setIsBagOpen(true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleInspectOnModel = (lookIndex: number, pieceId: string) => {
    setActiveIndex(lookIndex);
    setSelectedPieceId(pieceId);
    setIsPanelOpen(true);
    scrollToSection('runway');
  };

  const handleSelectModeFromNav = (nextMode: RunwayMode) => {
    setSettings((prev) => ({ ...prev, desktopStyle: nextMode }));
  };

  const handleLoaderComplete = useCallback(() => {
    setIsLoaded(true);
    refreshScrollEngine();
  }, [refreshScrollEngine]);

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <StudioLoader onComplete={handleLoaderComplete} />

      <TopBar
        bagCount={bagCount}
        onOpenBag={() => setIsBagOpen(true)}
        onSelectMode={handleSelectModeFromNav}
        onNavigate={scrollToSection}
        activeSection={activeSection}
      />

      <main>
        <RunwayStage
          looks={RUNWAY_LOOKS}
          activeIndex={activeIndex}
          onChangeIndex={handleChangeIndex}
          settings={settings}
          onChangeSettings={setSettings}
          previewDevice={previewDevice}
          onChangePreviewDevice={setPreviewDevice}
          isPanelOpen={isPanelOpen}
          onTogglePanel={setIsPanelOpen}
          selectedPieceId={selectedPieceId}
          onSelectPiece={setSelectedPieceId}
          onAddPiece={handleAddPiece}
          onAddFullLook={handleAddFullLook}
          isLoaded={isLoaded}
        />

        <CollectionSection
          looks={RUNWAY_LOOKS}
          onAddPiece={handleAddPiece}
          onAddFullLook={handleAddFullLook}
          onInspectOnModel={handleInspectOnModel}
          onLayoutChange={refreshScrollEngine}
        />

        <SizingSection />
      </main>

      <BagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={cartItems}
        looks={RUNWAY_LOOKS}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCartItems([])}
      />
    </div>
  );
}
