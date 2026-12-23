import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { RunwayMode } from '../types/runway';

interface TopBarProps {
  bagCount: number;
  onOpenBag: () => void;
  onSelectMode: (mode: RunwayMode) => void;
  onNavigate: (id: string) => void;
  activeSection: 'runway' | 'collection' | 'sizing';
}

export const TopBar: React.FC<TopBarProps> = ({
  bagCount,
  onOpenBag,
  onSelectMode,
  onNavigate,
  activeSection,
}) => {
  return (
    <header className="sticky top-0 z-40 h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-zinc-200/80">
      <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand mark */}
        <a
          href="#runway"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('runway');
          }}
          className="inline-flex items-center gap-2.5 text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 rounded"
        >
          <svg
            viewBox="0 0 36 16"
            className="w-7 h-3.5 text-zinc-950 shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M35.2 0.8C24.8 4.9 14.5 9.1 8.4 9.1C5.2 9.1 3.7 7.4 4.8 4.5C5.5 2.7 7.2 1.0 8.5 0C4.2 1.9 0.4 5.7 0.1 9.5C-0.3 13.8 3.2 15.9 8.2 15.5C15.1 14.9 25.5 8.1 35.2 0.8Z" />
          </svg>
          <span className="font-display text-base font-bold tracking-tight whitespace-nowrap shrink-0">
            KINETIC
          </span>
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
          <a
            href="#runway"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('runway');
            }}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'runway'
                ? 'text-zinc-950 border-zinc-950'
                : 'border-transparent hover:text-zinc-950'
            }`}
          >
            Runway
          </a>
          <a
            href="#runway"
            onClick={(e) => {
              e.preventDefault();
              onSelectMode('ring');
              onNavigate('runway');
            }}
            className="py-1 whitespace-nowrap shrink-0 border-b border-transparent hover:text-zinc-950 transition-colors"
          >
            3D Orbit
          </a>
          <a
            href="#collection"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('collection');
            }}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'collection'
                ? 'text-zinc-950 border-zinc-950'
                : 'border-transparent hover:text-zinc-950'
            }`}
          >
            Collection
          </a>
          <a
            href="#sizing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('sizing');
            }}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
              activeSection === 'sizing'
                ? 'text-zinc-950 border-zinc-950'
                : 'border-transparent hover:text-zinc-950'
            }`}
          >
            Fit Guide
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums text-zinc-300">({bagCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
