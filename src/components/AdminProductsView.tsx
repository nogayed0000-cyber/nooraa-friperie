import { DragEvent, FormEvent, useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import {
  ALL_CONDITIONS,
  CATEGORIES,
  Category,
  Product,
  ProductCondition,
  formatFCFA,
} from '../data/catalog';

const SUB_CATEGORIES = [
  'Robes',
  'Jupes',
  'Chemises',
  'Jeans',
  'Pantalons',
  'Vestes',
  'Ensembles',
  'Salopettes',
  'Autres',
] as const;

const STANDARD_SIZES = ['S', 'M', 'L', 'XL', '2XL'] as const;

function audienceSingular(category: Category): string {
  switch (category) {
    case 'Femmes':
      return 'Femme';
    case 'Hommes':
      return 'Homme';
    case 'Enfants':
      return 'Enfant';
    default:
      return category;
  }
}

function productStatusBadge(stock: number): {
  label: string;
  className: string;
} {
  if (stock > 0) {
    return {
      label: 'En ligne',
      className: 'bg-[#DFF0DC] text-[#285E2A]',
    };
  }
  if (stock === 0) {
    return {
      label: 'Vendu',
      className: 'bg-[#F4E3E1] text-[#7D2F27]',
    };
  }
  return {
    label: 'À confirmer',
    className: 'bg-[#F2E7D3] text-[#7D5B26]',
  };
}

export interface ProductDraft {
  id?: string;
  name: string;
  price: number;
  category: Category;
  subCategory: string;
  image: string;
  size: string;
  condition: ProductCondition;
  fabric: string;
  color: string;
  description: string;
  stock: number;
  featured: boolean;
}

interface AdminProductsListViewProps {
  products: Product[];
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
}

export function AdminProductsListView({
  products,
  onAddProduct,
  onEditProduct,
}: AdminProductsListViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'Tous'>('Tous');

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'Tous' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
      );
    });
  }, [products, query, categoryFilter]);

  const unconfirmedCount = useMemo(
    () => products.filter((p) => p.stock < 0).length,
    [products]
  );

  return (
    <div className="space-y-4">
      {/* Controls bar matching image_6a23b61c.png */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full sm:max-w-[340px]">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7766]"
              strokeWidth={1.9}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit"
              className="h-[46px] w-full rounded-full border border-[#DECBB5] bg-[#FFFDF9] pl-11 pr-4 text-[13.5px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {(['Tous', ...CATEGORIES] as (Category | 'Tous')[]).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-[40px] rounded-full border px-4 text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[#C49A55] bg-[#C49A55] font-bold text-[#3B2118]'
                      : 'border-[#DECBB5] bg-[#FFFDF9] font-medium text-[#3B2118] hover:border-[#C49A55]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onAddProduct}
          className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[14px] bg-[#C49A55] px-6 text-[13.5px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" strokeWidth={2.3} />
          Ajouter un produit
        </button>
      </div>

      {/* Sub-info row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] font-semibold text-[#5A3A2E]">
        <p>
          {filteredProducts.length} article{filteredProducts.length > 1 ? 's' : ''} au
          catalogue
          {unconfirmedCount > 0 ? ` · ${unconfirmedCount} à confirmer` : ''}
        </p>
        <p className="text-[#8E7766] font-medium">
          Faire défiler pour voir tous les articles
        </p>
      </div>

      {/* Rounded ivory table card matching image_6a23b61c.png */}
      <section className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="px-6 py-14 text-center text-[14px] text-[#8E7766]">
            Aucun produit ne correspond à votre recherche.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[780px]">
              {/* Sand header bar */}
              <div className="grid grid-cols-[minmax(220px,1.8fr)_120px_130px_115px_72px_132px_90px] items-center gap-4 bg-[#E8D5C0] px-6 py-3.5 text-[12.5px] font-bold text-[#3B2118]">
                <span>Produit</span>
                <span>Catégorie</span>
                <span>État</span>
                <span>Prix</span>
                <span>Stock</span>
                <span>Statut</span>
                <span className="text-right">Actions</span>
              </div>

              <div className="divide-y divide-[#EFE4D6]">
                {filteredProducts.map((product) => {
                  const status = productStatusBadge(product.stock);
                  return (
                    <div
                      key={product.id}
                      className="grid grid-cols-[minmax(220px,1.8fr)_120px_130px_115px_72px_132px_90px] items-center gap-4 px-6 py-3.5 text-[13.5px] transition-colors hover:bg-[#FCF8F3]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="h-[54px] w-[48px] shrink-0 overflow-hidden rounded-[10px] border border-[#EFE4D6] bg-white">
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#3B2118]">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#5A3A2E]">
                            {audienceSingular(product.category)}
                          </p>
                        </div>
                      </div>

                      <span className="text-[#5A3A2E] truncate">
                        {product.subCategory}
                      </span>
                      <span className="text-[#5A3A2E] truncate">
                        {product.condition}
                      </span>
                      <span className="font-bold tabular-nums text-[#3B2118] whitespace-nowrap">
                        {formatFCFA(product.price)}
                      </span>
                      <span className="tabular-nums text-[#5A3A2E]">
                        {product.stock >= 0 ? product.stock : '—'}
                      </span>
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-bold whitespace-nowrap ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => onEditProduct(product)}
                          className="text-[13px] font-bold text-[#C49A55] transition-colors hover:text-[#9E7638]"
                        >
                          Modifier
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

interface AdminProductFormViewProps {
  initialProduct: Product | null;
  busy: boolean;
  onSave: (draft: ProductDraft, isNew: boolean) => Promise<void>;
  onDelete?: (productId: string) => Promise<void>;
  onCancel: () => void;
}

export function AdminProductFormView({
  initialProduct,
  busy,
  onSave,
  onDelete,
  onCancel,
}: AdminProductFormViewProps) {
  const isNew = !initialProduct;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialProduct?.name ?? '');
  const [subCategory, setSubCategory] = useState(
    initialProduct?.subCategory ?? 'Robes'
  );
  const [category, setCategory] = useState<Category>(
    initialProduct?.category ?? 'Femmes'
  );
  const [condition, setCondition] = useState<ProductCondition>(
    initialProduct?.condition ?? 'Très bon état'
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ''
  );
  const [fabric, setFabric] = useState(initialProduct?.fabric ?? '');
  const [color, setColor] = useState(initialProduct?.color ?? '');
  const [size, setSize] = useState(initialProduct?.size ?? 'M');
  const [description, setDescription] = useState(
    initialProduct?.description ?? ''
  );
  const [featured, setFeatured] = useState(Boolean(initialProduct?.featured));
  const [published, setPublished] = useState(
    initialProduct ? initialProduct.stock > 0 : true
  );
  const [stockQty, setStockQty] = useState(
    initialProduct && initialProduct.stock > 0 ? String(initialProduct.stock) : '1'
  );

  // Primary image URL stored in Firestore + optional local preview slots
  const [imageUrl, setImageUrl] = useState(initialProduct?.image ?? '');
  const [previewSlots, setPreviewSlots] = useState<string[]>(
    initialProduct?.image ? [initialProduct.image] : []
  );
  const [isDragging, setIsDragging] = useState(false);
  const [photoNotice, setPhotoNotice] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const availableSubCategories = useMemo(() => {
    const list: string[] = [...SUB_CATEGORIES];
    if (subCategory && !list.includes(subCategory)) {
      list.unshift(subCategory);
    }
    return list;
  }, [subCategory]);

  const isCustomSize = !STANDARD_SIZES.includes(
    size as (typeof STANDARD_SIZES)[number]
  );

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 3);
    if (imageFiles.length === 0) return;

    const urls = imageFiles.map((file) => URL.createObjectURL(file));
    setPreviewSlots((prev) => [...prev, ...urls].slice(0, 3));
    setPhotoNotice(
      'Aperçu ajouté. Pour enregistrer la photo dans la boutique, saisissez ci-dessous son lien public (https://…) ou son chemin (/assets/…).'
    );
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilesSelected(e.dataTransfer.files);
  };

  const handleRemoveSlot = (index: number) => {
    setPreviewSlots((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (index === 0 && !imageUrl.startsWith('http') && !imageUrl.startsWith('/')) {
        setImageUrl('');
      }
      return next;
    });
  };

  const handleImageUrlChange = (val: string) => {
    setImageUrl(val);
    setPhotoNotice('');
    setPreviewSlots((prev) => {
      const rest = prev.slice(1);
      return val.trim() ? [val.trim(), ...rest].slice(0, 3) : rest;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Veuillez saisir le nom du produit.');
      return;
    }
    const priceNum = Number(price.replace(/\s+/g, ''));
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setError('Veuillez saisir un prix valide en FCFA.');
      return;
    }
    const cleanImage = imageUrl.trim();
    if (!cleanImage) {
      setError('Veuillez renseigner le lien de la photo principale.');
      return;
    }
    if (cleanImage.length > 1000) {
      setError('Le lien de l’image est trop long (maximum 1000 caractères).');
      return;
    }

    const parsedStock = Math.max(1, Math.round(Number(stockQty) || 1));

    await onSave(
      {
        id: initialProduct?.id,
        name: name.trim(),
        price: Math.round(priceNum),
        category,
        subCategory: subCategory.trim() || 'Autres',
        image: cleanImage,
        size: size.trim() || 'M',
        condition,
        fabric: fabric.trim() || 'coton',
        color: color.trim() || 'naturel',
        description:
          description.trim() || 'Pièce unique vérifiée avec soin.',
        stock: published ? parsedStock : 0,
        featured,
      },
      isNew
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      noValidate
    >
      {/* Left main ivory card: Informations du produit */}
      <section className="lg:col-span-8 rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6 sm:p-8 space-y-5">
        <h2 className="font-serif text-[21px] sm:text-[22px] font-bold text-[#3B2118]">
          Informations du produit
        </h2>

        <div>
          <label
            htmlFor="prod-name"
            className="block text-[13px] font-bold text-[#3B2118] mb-2"
          >
            Nom du produit
          </label>
          <input
            id="prod-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex : Robe fleurie rouge"
            className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="prod-subcategory"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Catégorie
            </label>
            <select
              id="prod-subcategory"
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] focus:border-[#C49A55] focus:outline-none"
            >
              {availableSubCategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Public
            </label>
            <select
              id="prod-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] focus:border-[#C49A55] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {audienceSingular(cat)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="prod-condition"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              État
            </label>
            <select
              id="prod-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as ProductCondition)}
              className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] focus:border-[#C49A55] focus:outline-none"
            >
              {ALL_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-price"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Prix (FCFA)
            </label>
            <input
              id="prod-price"
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="2 500"
              className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] tabular-nums text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="prod-fabric"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Matière
            </label>
            <input
              id="prod-fabric"
              type="text"
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              placeholder="Ex : viscose"
              className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-color"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Couleur
            </label>
            <input
              id="prod-color"
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Ex : rouge et blanc"
              className="h-[48px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
        </div>

        {/* Tailles disponibles matching image_0eef57d8.png */}
        <div>
          <p className="text-[13px] font-bold text-[#3B2118] mb-2.5">
            Tailles disponibles
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {STANDARD_SIZES.map((s) => {
              const selected = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`h-[44px] min-w-[48px] rounded-[12px] border px-3.5 text-[13px] font-bold transition-colors ${
                    selected
                      ? 'border-[#C49A55] bg-[#C49A55] text-[#3B2118]'
                      : 'border-[#3B2118]/75 bg-[#FFFDF9] text-[#3B2118] hover:border-[#C49A55]'
                  }`}
                >
                  {s}
                </button>
              );
            })}
            <input
              type="text"
              aria-label="Autre taille"
              value={isCustomSize ? size : ''}
              onChange={(e) => setSize(e.target.value || 'M')}
              placeholder="Autre (ex : 6 ans)"
              className="h-[44px] w-[140px] rounded-[12px] border border-[#DECBB5] bg-[#FCF8F3] px-3 text-[12.5px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-desc"
            className="block text-[13px] font-bold text-[#3B2118] mb-2"
          >
            Description
          </label>
          <textarea
            id="prod-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez l’article : coupe, usage, particularités…"
            className="w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 py-3 text-[14px] leading-relaxed text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <label className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#5A3A2E] cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 accent-[#C49A55]"
          />
          Mettre en avant dans les Nouveautés (page d’accueil)
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-[12px] border border-[#E5B8B2] bg-[#FCF2F0] px-4 py-3 text-[13px] font-medium text-[#7D2F27]"
          >
            {error}
          </p>
        )}
      </section>

      {/* Right column: Photos + Publier en ligne + Actions */}
      <aside className="lg:col-span-4 space-y-5">
        <section className="rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6">
          <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
            Photos
          </h2>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`mt-4 flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed px-4 py-8 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#C49A55] bg-[#F8F1E8]'
                : 'border-[#C49A55]/75 bg-[#FFFDF9] hover:bg-[#FCF8F3]'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8D5C0] text-[#3B2118]">
              <Plus className="h-5 w-5" strokeWidth={2} />
            </div>
            <p className="mt-3 text-[13.5px] font-bold text-[#3B2118]">
              Glissez vos photos ici
            </p>
            <p className="mt-0.5 text-[12px] text-[#8E7766]">
              ou cliquez pour parcourir
            </p>
          </div>

          {/* 3 preview slots matching image_0eef57d8.png */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((slotIdx) => {
              const src = previewSlots[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className="relative flex aspect-[4/4.3] items-center justify-center overflow-hidden rounded-[12px] bg-[#E8D5C0] text-[11.5px] font-medium text-[#8E7766]"
                >
                  {src ? (
                    <>
                      <img
                        src={src}
                        alt={`Photo ${slotIdx + 1}`}
                        className="h-full w-full bg-white object-contain"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSlot(slotIdx);
                        }}
                        aria-label={`Retirer la photo ${slotIdx + 1}`}
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#3B2118]/80 text-[#FFFDF9]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <span>Photo {slotIdx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            <label
              htmlFor="prod-image-url"
              className="block text-[12px] font-bold text-[#5A3A2E] mb-1.5"
            >
              Lien de la photo principale
            </label>
            <input
              id="prod-image-url"
              type="text"
              value={imageUrl}
              onChange={(e) => handleImageUrlChange(e.target.value)}
              placeholder="https://… ou /src/assets/images/…"
              className="h-[42px] w-full rounded-[12px] border border-[#DECBB5] bg-[#FCF8F3] px-3 text-[12.5px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>

          {photoNotice && (
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#7D5B26]">
              {photoNotice}
            </p>
          )}
        </section>

        {/* Publier en ligne toggle card matching image_0eef57d8.png */}
        <section className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-5 py-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-bold text-[#3B2118]">
                Publier en ligne
              </p>
              <p className="mt-0.5 text-[12px] text-[#8E7766]">
                {published ? 'Visible dans le catalogue' : 'Masqué / Vendu'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={published}
              aria-label="Publier en ligne"
              onClick={() => setPublished((prev) => !prev)}
              className={`relative inline-flex h-[28px] w-[50px] shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                published ? 'bg-[#C49A55]' : 'bg-[#DECBB5]'
              }`}
            >
              <span
                className={`inline-block h-[22px] w-[22px] rounded-full bg-[#FFFDF9] shadow-sm transition-transform ${
                  published ? 'translate-x-[25px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </div>

          {published && (
            <div className="flex items-center justify-between border-t border-[#EFE4D6] pt-3">
              <label
                htmlFor="prod-stock"
                className="text-[12.5px] font-medium text-[#5A3A2E]"
              >
                Quantité en stock
              </label>
              <input
                id="prod-stock"
                type="number"
                min={1}
                max={1000}
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="h-[34px] w-[72px] rounded-[10px] border border-[#DECBB5] bg-[#FCF8F3] px-2 text-center text-[13px] font-bold tabular-nums text-[#3B2118] focus:border-[#C49A55] focus:outline-none"
              />
            </div>
          )}
        </section>

        {/* Action buttons matching image_0eef57d8.png */}
        <div className="space-y-3">
          <button
            type="submit"
            disabled={busy}
            className="h-[50px] w-full rounded-[14px] bg-[#C49A55] px-6 text-[14.5px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945] disabled:opacity-60"
          >
            {busy ? 'Enregistrement…' : 'Enregistrer le produit'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-[50px] w-full rounded-[14px] border border-[#3B2118]/75 bg-transparent px-6 text-[14.5px] font-semibold text-[#3B2118] transition-colors hover:bg-[#EFE4D6]/60 disabled:opacity-60"
          >
            Annuler
          </button>

          {!isNew && onDelete && initialProduct && (
            <div className="pt-1 text-center">
              {confirmDelete ? (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDelete(initialProduct.id)}
                    className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#7D2F27] px-4 text-[12.5px] font-bold text-[#FFFDF9]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Confirmer la suppression
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-[12.5px] font-medium text-[#8E7766] hover:text-[#3B2118]"
                  >
                    Non
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#7D2F27]/85 hover:text-[#7D2F27]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Supprimer ce produit
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </form>
  );
}
