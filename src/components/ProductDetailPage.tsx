import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Heart } from 'lucide-react';
import {
  DELIVERY_FEE,
  Product,
  formatFCFA,
} from '../data/catalog';

interface ProductDetailPageProps {
  product: Product;
  isFavorite: boolean;
  inCart: boolean;
  onBack: () => void;
  onGoHome: () => void;
  onGoCatalogue: () => void;
  onToggleFavorite: (product: Product) => void;
  onAddToCart: (product: Product, selectedSize: string) => void;
  onOpenCart: () => void;
}

const GALLERY_VIEWS = [
  { id: 'full', label: 'Vue complète', zoomClass: 'scale-100 object-center origin-center' },
  { id: 'upper', label: 'Détail haut', zoomClass: 'scale-[1.75] object-top origin-[50%_18%]' },
  { id: 'lower', label: 'Détail bas', zoomClass: 'scale-[1.75] object-bottom origin-[50%_88%]' },
] as const;

function getSizeOptions(product: Product): string[] {
  if (product.category === 'Enfants') {
    const kids = ['3 ans', '4 ans', '5 ans', '6 ans', '8 ans'];
    return kids.includes(product.size) ? kids : [product.size, ...kids].slice(0, 4);
  }
  if (product.subCategory === 'Jeans' && /^\d+$/.test(product.size)) {
    return ['36', '38', '40', '42'];
  }
  return ['S', 'M', 'L', 'XL'];
}

function singularCategory(category: Product['category']): string {
  if (category === 'Femmes') return 'Femme';
  if (category === 'Hommes') return 'Homme';
  return 'Enfant';
}

export function ProductDetailPage({
  product,
  isFavorite,
  inCart,
  onBack,
  onGoHome,
  onGoCatalogue,
  onToggleFavorite,
  onAddToCart,
  onOpenCart,
}: ProductDetailPageProps) {
  const [selectedView, setSelectedView] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.size);

  useEffect(() => {
    setSelectedView(0);
    setSelectedSize(product.size);
  }, [product.id, product.size]);

  const sizeOptions = getSizeOptions(product);
  const activeView = GALLERY_VIEWS[selectedView] ?? GALLERY_VIEWS[0];
  const totalWithDelivery = product.price + DELIVERY_FEE;

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-1 pb-14 sm:pt-3 sm:pb-20">
      {/* Back arrow & Breadcrumb */}
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Retour à la page précédente"
          className="inline-flex w-fit items-center gap-1.5 rounded-full py-1 pr-3 text-[#3B2118] hover:text-[#C49A55] transition-colors"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.9} />
          <span className="hidden sm:inline text-sm font-medium">Retour</span>
        </button>

        <nav
          aria-label="Fil d’Ariane"
          className="flex flex-wrap items-center gap-1.5 text-[12px] sm:text-[13px] text-[#8E7766]"
        >
          <button
            type="button"
            onClick={onGoHome}
            className="hover:text-[#3B2118] transition-colors"
          >
            Accueil
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onGoCatalogue}
            className="hover:text-[#3B2118] transition-colors"
          >
            Catalogue
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#5A3A2E] font-medium">{product.name}</span>
        </nav>
      </div>

      {/* Main layout: stacked on mobile matching mockup, 2-column on desktop */}
      <div className="mt-3 sm:mt-5 grid grid-cols-1 lg:grid-cols-2 lg:gap-12 items-start">
        {/* Gallery column */}
        <div className="lg:sticky lg:top-24">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] bg-[#EFE4D6]">
            <img
              src={product.image}
              alt={`${product.name} — ${activeView.label}`}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition-transform duration-300 ease-out ${activeView.zoomClass}`}
            />

            {/* Favorite heart button positioned cleanly over top-right corner */}
            <button
              type="button"
              onClick={() => onToggleFavorite(product)}
              aria-label={
                isFavorite
                  ? `Retirer ${product.name} des favoris`
                  : `Ajouter ${product.name} aux favoris`
              }
              aria-pressed={isFavorite}
              className="absolute right-[4%] top-[3.2%] flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-[#FCF8F3] text-[#3B2118] shadow-sm transition-transform hover:scale-105 active:scale-95"
            >
              <Heart
                className={`h-5 w-5 sm:h-[22px] sm:w-[22px] transition-colors ${
                  isFavorite ? 'fill-[#9A2A1E] text-[#9A2A1E]' : 'text-[#3B2118]'
                }`}
                strokeWidth={1.9}
              />
            </button>
          </div>

          {/* 3 Thumbnail views */}
          <div className="mt-3.5 grid grid-cols-3 gap-3">
            {GALLERY_VIEWS.map((view, index) => {
              const isSelected = selectedView === index;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setSelectedView(index)}
                  aria-label={`Afficher : ${view.label}`}
                  aria-pressed={isSelected}
                  className={`relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[#EFE4D6] transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#C49A55] ring-offset-2 ring-offset-[#F8F1E8]'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <img
                    src={product.image}
                    alt={`${product.name} ${view.label.toLowerCase()}`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${view.zoomClass}`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Purchase details column */}
        <div className="mt-6 lg:mt-0 flex flex-col">
          {/* Pièce unique tag */}
          <div>
            <span className="inline-block rounded-full bg-[#C49A55] px-4 py-1.5 text-[12px] font-bold leading-none text-[#3B2118]">
              Pièce unique
            </span>
          </div>

          {/* Title & gold price */}
          <h1 className="mt-3.5 font-serif text-[28px] sm:text-[34px] font-bold leading-[1.15] text-[#3B2118]">
            {product.name}
          </h1>

          <p className="mt-1.5 font-sans text-[26px] sm:text-[28px] font-bold tabular-nums leading-tight text-[#C49A55]">
            {formatFCFA(product.price)}
          </p>

          {/* Quiet sand tags row matching mockup */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#EFE2D2] px-3.5 py-1.5 text-[12px] font-medium leading-none text-[#3B2118]">
              {product.subCategory}
            </span>
            <span className="rounded-full bg-[#EFE2D2] px-3.5 py-1.5 text-[12px] font-medium leading-none text-[#3B2118]">
              {product.condition}
            </span>
            <span className="rounded-full bg-[#EFE2D2] px-3.5 py-1.5 text-[12px] font-medium leading-none text-[#3B2118]">
              {singularCategory(product.category)}
            </span>
          </div>

          {/* Size selector */}
          <div className="mt-6">
            <h2 className="font-sans text-[14.5px] font-bold text-[#3B2118]">
              Taille
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              {sizeOptions.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[54px] h-[46px] px-3 rounded-[12px] border text-[14px] transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-[#C49A55] bg-[#C49A55] text-[#3B2118] font-bold'
                        : 'border-[#3B2118]/45 bg-[#FCF8F3] text-[#3B2118] font-medium hover:border-[#C49A55]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="font-sans text-[14.5px] font-bold text-[#3B2118]">
              Description
            </h2>
            <p className="mt-2 text-[14px] sm:text-[14.5px] leading-[1.6] text-[#3B2118]/90">
              {product.description}
            </p>
            <div className="mt-3 space-y-0.5 text-[13.5px] text-[#3B2118]/90">
              <p>Matière : {product.fabric}</p>
              <p>Couleur : {product.color}</p>
            </div>
          </div>

          {/* Détail du prix card */}
          <div className="mt-6 rounded-[18px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-5">
            <h2 className="font-serif text-[18px] font-bold text-[#3B2118]">
              Détail du prix
            </h2>

            <div className="mt-3.5 space-y-2.5 text-[14px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#5A3A2E]">Prix Noor Friperie</span>
                <span className="font-bold tabular-nums text-[#C49A55]">
                  {formatFCFA(product.price)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#5A3A2E]">Livraison (Dakar)</span>
                <span className="font-medium tabular-nums text-[#3B2118]">
                  {formatFCFA(DELIVERY_FEE)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#DECBB5] pt-3.5">
              <span className="text-[15.5px] font-bold text-[#3B2118]">
                Total à payer
              </span>
              <span className="text-[17px] font-bold tabular-nums text-[#3B2118]">
                {formatFCFA(totalWithDelivery)}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-5 flex flex-col gap-3">
            {inCart ? (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945]"
              >
                <Check className="h-4.5 w-4.5" strokeWidth={2.2} />
                Voir mon panier
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAddToCart(product, selectedSize)}
                className="w-full rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945]"
              >
                Ajouter au panier
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleFavorite(product)}
              className={`w-full rounded-[14px] border px-6 py-4 text-[15px] font-medium transition-colors ${
                isFavorite
                  ? 'border-[#9A2A1E]/40 bg-[#FCF8F3] text-[#9A2A1E] hover:bg-[#EFE4D6]/50'
                  : 'border-[#3B2118]/75 bg-[#FCF8F3] text-[#3B2118] hover:bg-[#EFE4D6]/60'
              }`}
            >
              {isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            </button>
          </div>

          {/* Payment note */}
          <p className="mt-3 text-center text-[11.5px] sm:text-[12px] text-[#8E7766]">
            Paiement : Wave · Orange Money · Paiement à la livraison
          </p>
        </div>
      </div>
    </div>
  );
}
