import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Heart, Search, X } from 'lucide-react';
import {
  ALL_CONDITIONS,
  ALL_SIZES,
  CATEGORIES,
  Category,
  PRODUCTS,
  Product,
  ProductCondition,
  formatFCFA,
} from '../data/catalog';

export type PriceFilter = 'all' | 'under-2500' | '2500-3500' | '3500-plus';

interface CataloguePageProps {
  products?: Product[];
  activeCategory: Category | null;
  onCategoryChange: (category: Category | null) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  favorites: string[];
  onToggleFavorite: (product: Product) => void;
  onlyFavorites: boolean;
  onToggleOnlyFavorites: (value: boolean) => void;
  onSelectProduct: (product: Product) => void;
}

const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
  { value: 'all', label: 'Tous les prix' },
  { value: 'under-2500', label: 'Jusqu’à 2 500 FCFA' },
  { value: '2500-3500', label: '2 500 – 3 500 FCFA' },
  { value: '3500-plus', label: '3 500 FCFA et +' },
];

type OpenDropdown = 'size' | 'price' | 'condition' | null;

export function CataloguePage({
  products = PRODUCTS,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  favorites,
  onToggleFavorite,
  onlyFavorites,
  onToggleOnlyFavorites,
  onSelectProduct,
}: CataloguePageProps) {
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [conditionFilter, setConditionFilter] = useState<ProductCondition | 'all'>('all');
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);

  const dropdownAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownAreaRef.current &&
        !dropdownAreaRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (onlyFavorites && !favorites.includes(product.id)) return false;
      if (activeCategory && product.category !== activeCategory) return false;
      if (sizeFilter !== 'all' && product.size !== sizeFilter) return false;
      if (conditionFilter !== 'all' && product.condition !== conditionFilter) {
        return false;
      }
      if (priceFilter === 'under-2500' && product.price > 2500) return false;
      if (
        priceFilter === '2500-3500' &&
        (product.price < 2500 || product.price > 3500)
      ) {
        return false;
      }
      if (priceFilter === '3500-plus' && product.price < 3500) return false;

      if (query) {
        const haystack =
          `${product.name} ${product.category} ${product.size} ${product.condition} ${product.fabric}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [
    products,
    activeCategory,
    conditionFilter,
    favorites,
    onlyFavorites,
    priceFilter,
    searchQuery,
    sizeFilter,
  ]);

  const hasActiveFilters =
    activeCategory !== null ||
    sizeFilter !== 'all' ||
    priceFilter !== 'all' ||
    conditionFilter !== 'all' ||
    searchQuery.trim().length > 0 ||
    onlyFavorites;

  const resetAllFilters = () => {
    onCategoryChange(null);
    onSearchChange('');
    onToggleOnlyFavorites(false);
    setSizeFilter('all');
    setPriceFilter('all');
    setConditionFilter('all');
    setOpenDropdown(null);
  };

  const priceLabel =
    priceFilter === 'all'
      ? 'Prix'
      : PRICE_OPTIONS.find((opt) => opt.value === priceFilter)?.label ?? 'Prix';

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-14 sm:pt-4 sm:pb-20">
      {/* Page Title */}
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-serif text-[28px] sm:text-[36px] font-bold leading-tight text-[#3B2118]">
          {onlyFavorites ? 'Mes favoris' : 'Catalogue'}
        </h1>
        {onlyFavorites && (
          <button
            type="button"
            onClick={() => onToggleOnlyFavorites(false)}
            className="text-xs sm:text-sm font-semibold text-[#C49A55] hover:text-[#9E7638] transition-colors whitespace-nowrap"
          >
            Voir tout le catalogue
          </button>
        )}
      </div>

      {/* Search bar matching reference */}
      <div className="mt-3.5 sm:mt-4 relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 h-[19px] w-[19px] text-[#3B2118]/80"
          strokeWidth={1.85}
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher une pièce"
          aria-label="Rechercher une pièce dans le catalogue"
          className="w-full rounded-full border border-[#DECBB5] bg-[#FCF8F3] py-2.5 sm:py-3 pl-11 pr-10 text-[14.5px] sm:text-[15px] text-[#3B2118] placeholder:text-[#5A3A2E]/65 focus:border-[#C49A55] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Effacer la recherche"
            className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-[#5A3A2E] hover:bg-[#E8D5C0]/60 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category chips row */}
      <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          aria-pressed={activeCategory === null && !onlyFavorites}
          onClick={() => {
            onCategoryChange(null);
            onToggleOnlyFavorites(false);
          }}
          className={`min-h-[38px] rounded-full border px-4 sm:px-5 py-1.5 text-[13.5px] sm:text-[14px] font-medium leading-none transition-colors whitespace-nowrap shrink-0 ${
            activeCategory === null && !onlyFavorites
              ? 'border-[#C49A55] bg-[#C49A55] text-[#3B2118] font-semibold'
              : 'border-[#DECBB5] bg-[#FCF8F3] text-[#3B2118] hover:border-[#C49A55]'
          }`}
        >
          Tout
        </button>

        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                onToggleOnlyFavorites(false);
                onCategoryChange(isActive ? null : category);
              }}
              className={`min-h-[38px] rounded-full border px-4 sm:px-5 py-1.5 text-[13.5px] sm:text-[14px] font-medium leading-none transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-[#C49A55] bg-[#C49A55] text-[#3B2118] font-semibold'
                  : 'border-[#DECBB5] bg-[#FCF8F3] text-[#3B2118] hover:border-[#C49A55]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Filter dropdowns row: Taille / Prix / État */}
      <div
        ref={dropdownAreaRef}
        className="mt-2.5 sm:mt-3 flex flex-wrap items-center gap-2 sm:gap-2.5"
      >
        {/* Taille */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'size'}
            onClick={() => setOpenDropdown((cur) => (cur === 'size' ? null : 'size'))}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium leading-none transition-colors whitespace-nowrap ${
              sizeFilter !== 'all'
                ? 'border-[#3B2118] bg-[#3B2118] text-[#F8F1E8]'
                : 'border-[#DECBB5] bg-[#F3E9DC] text-[#3B2118] hover:border-[#C49A55]'
            }`}
          >
            <span>{sizeFilter === 'all' ? 'Taille' : sizeFilter}</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
          </button>

          {openDropdown === 'size' && (
            <div
              role="menu"
              className="absolute left-0 top-[calc(100%+6px)] z-20 min-w-[160px] rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] p-1.5 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setSizeFilter('all');
                  setOpenDropdown(null);
                }}
                className={`w-full rounded-[10px] px-3 py-2 text-left text-xs font-medium transition-colors ${
                  sizeFilter === 'all'
                    ? 'bg-[#E8D5C0] text-[#3B2118] font-semibold'
                    : 'text-[#5A3A2E] hover:bg-[#F3E9DC]'
                }`}
              >
                Toutes les tailles
              </button>
              <div className="mt-1 grid grid-cols-2 gap-1">
                {ALL_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSizeFilter(size);
                      setOpenDropdown(null);
                    }}
                    className={`rounded-[10px] px-2.5 py-1.5 text-center text-xs font-medium transition-colors ${
                      sizeFilter === size
                        ? 'bg-[#3B2118] text-[#F8F1E8] font-semibold'
                        : 'text-[#3B2118] hover:bg-[#F3E9DC]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Prix */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'price'}
            onClick={() => setOpenDropdown((cur) => (cur === 'price' ? null : 'price'))}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium leading-none transition-colors whitespace-nowrap ${
              priceFilter !== 'all'
                ? 'border-[#3B2118] bg-[#3B2118] text-[#F8F1E8]'
                : 'border-[#DECBB5] bg-[#F3E9DC] text-[#3B2118] hover:border-[#C49A55]'
            }`}
          >
            <span>{priceLabel}</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
          </button>

          {openDropdown === 'price' && (
            <div
              role="menu"
              className="absolute left-0 top-[calc(100%+6px)] z-20 min-w-[185px] rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] p-1.5 shadow-lg"
            >
              {PRICE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPriceFilter(option.value);
                    setOpenDropdown(null);
                  }}
                  className={`w-full rounded-[10px] px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                    priceFilter === option.value
                      ? 'bg-[#E8D5C0] text-[#3B2118] font-semibold'
                      : 'text-[#5A3A2E] hover:bg-[#F3E9DC]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* État */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'condition'}
            onClick={() =>
              setOpenDropdown((cur) => (cur === 'condition' ? null : 'condition'))
            }
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium leading-none transition-colors whitespace-nowrap ${
              conditionFilter !== 'all'
                ? 'border-[#3B2118] bg-[#3B2118] text-[#F8F1E8]'
                : 'border-[#DECBB5] bg-[#F3E9DC] text-[#3B2118] hover:border-[#C49A55]'
            }`}
          >
            <span>{conditionFilter === 'all' ? 'État' : conditionFilter}</span>
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
          </button>

          {openDropdown === 'condition' && (
            <div
              role="menu"
              className="absolute left-0 top-[calc(100%+6px)] z-20 min-w-[165px] rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] p-1.5 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setConditionFilter('all');
                  setOpenDropdown(null);
                }}
                className={`w-full rounded-[10px] px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  conditionFilter === 'all'
                    ? 'bg-[#E8D5C0] text-[#3B2118] font-semibold'
                    : 'text-[#5A3A2E] hover:bg-[#F3E9DC]'
                }`}
              >
                Tous les états
              </button>
              {ALL_CONDITIONS.map((condition) => (
                <button
                  key={condition}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setConditionFilter(condition);
                    setOpenDropdown(null);
                  }}
                  className={`w-full rounded-[10px] px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                    conditionFilter === condition
                      ? 'bg-[#E8D5C0] text-[#3B2118] font-semibold'
                      : 'text-[#5A3A2E] hover:bg-[#F3E9DC]'
                  }`}
                >
                  {condition}
                </button>
              ))}
            </div>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs font-semibold text-[#C49A55] hover:text-[#9E7638] px-1.5 py-1 transition-colors whitespace-nowrap"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {/* Article count */}
      <p className="mt-4 text-[12px] sm:text-[13px] font-medium text-[#5A3A2E] tabular-nums">
        {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''}
      </p>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="mt-2.5 sm:mt-3.5 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 sm:gap-x-5 sm:gap-y-8">
          {filteredProducts.map((product) => {
            const isFav = favorites.includes(product.id);
            return (
              <article key={product.id} className="group flex h-full flex-col">
                <div className="relative aspect-[177/222] w-full overflow-hidden rounded-[16px] sm:rounded-[18px] bg-[#EFE4D6]">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`Voir ${product.name}`}
                    className="block h-full w-full text-left focus-visible:outline-none"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Interactive favorite heart button aligned precisely over the top-right slot */}
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product)}
                    aria-label={
                      isFav
                        ? `Retirer ${product.name} des favoris`
                        : `Ajouter ${product.name} aux favoris`
                    }
                    aria-pressed={isFav}
                    className="absolute right-[4.4%] top-[3.3%] flex w-[18.8%] aspect-square items-center justify-center rounded-full bg-[#FCF8F3] text-[#3B2118] shadow-sm transition-transform hover:scale-105 active:scale-95"
                  >
                    <Heart
                      className={`h-[50%] w-[50%] transition-colors ${
                        isFav ? 'fill-[#9A2A1E] text-[#9A2A1E]' : 'text-[#3B2118]'
                      }`}
                      strokeWidth={1.9}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="mt-2.5 flex flex-1 flex-col text-left focus-visible:outline-none"
                >
                  <h2 className="font-sans text-[13px] sm:text-[14px] font-bold leading-[1.3] text-[#3B2118] group-hover:text-[#9E7638] transition-colors truncate">
                    {product.name}
                  </h2>
                  <p className="mt-0.5 text-[11px] sm:text-[12px] leading-snug text-[#5A3A2E]/90 truncate">
                    Taille {product.size}
                    <span className="mx-1" aria-hidden="true">
                      ·
                    </span>
                    {product.condition}
                  </p>
                  <p className="mt-auto pt-1 text-[13px] sm:text-[14px] font-bold tabular-nums leading-tight text-[#3B2118]">
                    {formatFCFA(product.price)}
                  </p>
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-6 py-12 text-center">
          <p className="font-serif text-xl font-bold text-[#3B2118]">
            {onlyFavorites
              ? 'Aucun favori pour le moment'
              : 'Aucune pièce ne correspond à vos filtres'}
          </p>
          <p className="mt-2 text-sm text-[#5A3A2E]">
            {onlyFavorites
              ? 'Touchez le cœur sur une pièce pour la retrouver facilement ici.'
              : 'Modifiez la taille, le prix, l’état ou votre recherche pour voir plus d’articles.'}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 rounded-[12px] bg-[#C49A55] px-5 py-2.5 text-sm font-bold text-[#3B2118] hover:bg-[#B38945] transition-colors"
          >
            Voir tout le catalogue
          </button>
        </div>
      )}
    </div>
  );
}
