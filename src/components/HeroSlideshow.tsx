import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product, formatFCFA } from '../data/catalog';

interface HeroSlideshowProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const FULL_BLEED_IDS = new Set([
  'robe-fleurie-rouge',
  'chemise-lin-beige',
  'ensemble-jean-cargo',
  'jean-evase-taille-croisee',
  'robe-fillette-perles',
  'salopette-jupe-jean',
  'veste-jean-capuche',
  'veste-jean-marine',
  'ensemble-jean-gris',
  'ensemble-short-croix',
  'ensemble-gilet-king',
]);

const SLIDE_INTERVAL_MS = 2800;

export function HeroSlideshow({ products, onSelectProduct }: HeroSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = products.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [count, paused]);

  // Preload the next image so transitions stay instantaneous
  useEffect(() => {
    if (count <= 1) return;
    const next = products[(index + 1) % count];
    if (!next) return;
    const img = new Image();
    img.src = next.image;
  }, [index, count, products]);

  if (count === 0) return null;

  const current = products[index];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      className="group relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative h-[240px] sm:h-[290px] md:h-auto md:aspect-[4/3] w-full overflow-hidden rounded-[20px] sm:rounded-[24px] bg-white shadow-[0_8px_28px_rgba(59,33,24,0.08)]">
        <button
          type="button"
          onClick={() => onSelectProduct(current)}
          aria-label={`Voir ${current.name} (${formatFCFA(current.price)})`}
          className="relative block h-full w-full focus-visible:outline-none"
        >
          {products.map((product, i) => {
            const isActive = i === index;
            const isFullBleed = FULL_BLEED_IDS.has(product.id);
            return (
              <img
                key={product.id}
                src={product.image}
                alt={isActive ? product.name : ''}
                aria-hidden={!isActive}
                loading={i === 0 ? 'eager' : 'lazy'}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full transition-all duration-700 ease-in-out ${
                  isFullBleed
                    ? 'object-cover object-top'
                    : 'object-contain bg-white p-2.5 sm:p-4'
                } ${
                  isActive
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-[1.03] pointer-events-none'
                }`}
              />
            );
          })}
        </button>

        {/* Subtle prev/next controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Article précédent"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#3B2118] shadow-sm transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#FFFDF9]"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Article suivant"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#3B2118] shadow-sm transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#FFFDF9]"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2} />
            </button>
          </>
        )}
      </div>

      {/* Minimal caption bar below the photo */}
      <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
        <button
          type="button"
          onClick={() => onSelectProduct(current)}
          className="min-w-0 truncate text-left text-[13px] sm:text-[13.5px] font-medium text-[#3B2118] hover:text-[#7D5B26] transition-colors"
        >
          {current.name}
          <span className="mx-1.5 text-[#3B2118]/40" aria-hidden="true">
            ·
          </span>
          <span className="font-bold tabular-nums">{formatFCFA(current.price)}</span>
        </button>
        <span className="shrink-0 text-[12px] font-medium tabular-nums text-[#3B2118]/65">
          {index + 1} / {count}
        </span>
      </div>
    </div>
  );
}
