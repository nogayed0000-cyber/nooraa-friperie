import { useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import {
  CATEGORIES,
  CartItem,
  Category,
  FEATURED_PRODUCTS,
  InfoSectionKey,
  OrderRecord,
  PRODUCTS,
  Product,
  formatFCFA,
} from './data/catalog';
import { BrandMark } from './components/BrandMark';
import { HeroSlideshow } from './components/HeroSlideshow';
import { BoxVideoSection } from './components/BoxVideoSection';
import { CataloguePage } from './components/CataloguePage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { AccountPage, CustomerAccount } from './components/AccountPage';
import { PaymentPage } from './components/PaymentPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { FaqPage } from './components/FaqPage';
import { CartDrawer } from './components/CartDrawer';
import { InfoModal } from './components/InfoModal';
import { AdminLoginPage } from './components/AdminLoginPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { auth } from './lib/firebase';
import {
  checkIsAdmin,
  createOrderInFirestore,
  fetchFirestoreProducts,
} from './lib/adminService';

type AppPage =
  | 'home'
  | 'catalogue'
  | 'product'
  | 'account'
  | 'payment'
  | 'about'
  | 'contact'
  | 'faq'
  | 'admin';

const CART_STORAGE_KEY = 'noor_friperie_cart_v1';
const ORDERS_STORAGE_KEY = 'noor_friperie_orders_v1';
const FAVORITES_STORAGE_KEY = 'noor_friperie_favorites_v1';
const ACCOUNT_STORAGE_KEY = 'noor_friperie_account_v1';

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item): CartItem | null => {
        const product = PRODUCTS.find((p) => p.id === item?.product?.id);
        return product
          ? {
              product,
              quantity: 1,
              selectedSize:
                typeof item?.selectedSize === 'string'
                  ? item.selectedSize
                  : product.size,
            }
          : null;
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function loadStoredOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function loadStoredAccount(): CustomerAccount | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.fullName === 'string' &&
      typeof parsed.phone === 'string'
    ) {
      return {
        fullName: parsed.fullName,
        phone: parsed.phone,
        address: typeof parsed.address === 'string' ? parsed.address : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function InstagramIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4v11.5a3.5 3.5 0 1 1-3-3.46" />
      <path d="M14 4c.4 2.4 2.2 4.1 5 4.4" />
    </svg>
  );
}

function SnapchatIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.2c-2.6 0-4.4 1.9-4.4 4.7 0 .8.1 1.6.1 2.2 0 .5-.3.8-.8.9-.6.1-1.3-.1-1.6.2-.3.3 0 .9.8 1.2.9.3 1.2.6 1 1.3-.4 1.3-1.6 2.2-3 2.5-.5.1-.6.6-.2.9.8.5 2 .7 2.8.8.4.1.6.4.7.9.1.4.4.7.9.6.8-.1 1.7-.4 2.5-.2.5.1.8.4 1.2.4s.7-.3 1.2-.4c.8-.2 1.7.1 2.5.2.5.1.8-.2.9-.6.1-.5.3-.8.7-.9.8-.1 2-.3 2.8-.8.4-.3.3-.8-.2-.9-1.4-.3-2.6-1.2-3-2.5-.2-.7.1-1 1-1.3.8-.3 1.1-.9.8-1.2-.3-.3-1-.1-1.6-.2-.5-.1-.8-.4-.8-.9 0-.6.1-1.4.1-2.2 0-2.8-1.8-4.7-4.4-4.7Z" />
    </svg>
  );
}

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/\/+$/, '').toLowerCase();
  return path === '/admis' || path === '/admin' || hash === '#admis' || hash === '#admin';
}

export default function App() {
  const [page, setPage] = useState<AppPage>(() => (isAdminRoute() ? 'admin' : 'home'));
  const [previousPage, setPreviousPage] = useState<'home' | 'catalogue'>('catalogue');
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');
  const [infoSection, setInfoSection] = useState<InfoSectionKey | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadStoredCart);
  const [orders, setOrders] = useState<OrderRecord[]>(loadStoredOrders);
  const [favorites, setFavorites] = useState<string[]>(loadStoredFavorites);
  const [account, setAccount] = useState<CustomerAccount | null>(loadStoredAccount);
  const [accountFromCheckout, setAccountFromCheckout] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  const showToast = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const admin = await checkIsAdmin(user);
        setIsAdminUser(admin);
      } else {
        setIsAdminUser(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      const remoteProducts = await fetchFirestoreProducts();
      if (active && remoteProducts.length > 0) {
        setCatalogProducts(remoteProducts);
      }
    };
    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const featuredProducts = useMemo(() => {
    const marked = catalogProducts.filter((p) => p.featured);
    if (marked.length >= 3) return marked.slice(0, 3);
    if (catalogProducts === PRODUCTS) return FEATURED_PRODUCTS;
    return catalogProducts.slice(0, 3);
  }, [catalogProducts]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      if (account) {
        localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
      } else {
        localStorage.removeItem(ACCOUNT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [account]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncRoute = () => {
      if (isAdminRoute()) {
        setPage('admin');
      } else {
        setPage((prev) => (prev === 'admin' ? 'home' : prev));
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const leaveAdminToStore = () => {
    setPage('home');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminSignOut = async () => {
    await signOut(auth);
    showToast('Déconnecté de l’administration');
  };

  const goHome = () => {
    setPage('home');
    setMenuOpen(false);
    setOnlyFavorites(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCatalogue = (
    category: Category | null = null,
    options?: { favoritesOnly?: boolean; focusSearch?: boolean }
  ) => {
    setActiveCategory(category);
    setOnlyFavorites(Boolean(options?.favoritesOnly));
    if (!options?.focusSearch) {
      setSearchQuery('');
    }
    setPage('catalogue');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (options?.focusSearch) {
      window.setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>(
          'input[type="search"]'
        );
        input?.focus();
      }, 60);
    }
  };

  const openProductDetail = (product: Product) => {
    setPreviousPage(page === 'home' ? 'home' : 'catalogue');
    setSelectedProduct(product);
    setPage('product');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromProduct = () => {
    setPage(previousPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (product: Product) => {
    setFavorites((prev) => {
      const exists = prev.includes(product.id);
      const next = exists
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id];
      showToast(
        exists
          ? `${product.name} retiré des favoris`
          : `${product.name} ajouté aux favoris`
      );
      return next;
    });
  };

  const handleAddToCart = (product: Product, selectedSize?: string) => {
    const size = selectedSize ?? product.size;
    setCart((prev) => {
      if (prev.some((item) => item.product.id === product.id)) {
        return prev;
      }
      return [...prev, { product, quantity: 1, selectedSize: size }];
    });
    showToast(`${product.name} (taille ${size}) ajouté au panier`);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    void createOrderInFirestore(order).catch(() => {
      // Order remains stored locally for the customer confirmation screen
    });
  };

  const openAccountPage = (fromCheckout = false) => {
    setAccountFromCheckout(fromCheckout);
    setPage('account');
    setMenuOpen(false);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPaymentPage = () => {
    setCartOpen(false);
    setMenuOpen(false);
    setPage('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveAccount = (saved: CustomerAccount) => {
    setAccount(saved);
    showToast('Compte enregistré');
    if (accountFromCheckout && cart.length > 0) {
      setAccountFromCheckout(false);
      openPaymentPage();
    }
  };

  const handleLogout = () => {
    setAccount(null);
    setAccountFromCheckout(false);
    showToast('Vous êtes déconnecté');
  };

  const openInfo = (section: InfoSectionKey) => {
    if (section === 'account') {
      openAccountPage(false);
      return;
    }
    if (section === 'about') {
      setMenuOpen(false);
      setCartOpen(false);
      setPage('about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (section === 'contact') {
      setMenuOpen(false);
      setCartOpen(false);
      setPage('contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (section === 'faq') {
      setMenuOpen(false);
      setCartOpen(false);
      setPage('faq');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setMenuOpen(false);
    setInfoSection(section);
  };

  const handleSocialClick = (network: string) => {
    showToast(`Retrouvez Noor Friperie sur ${network} : @noorfriperie`);
  };

  // Standalone Admin Experience (matches image_6abc3bf6.png login screen + full dashboard)
  if (page === 'admin') {
    if (!authReady) {
      return (
        <div className="min-h-screen w-full bg-[#F8F1E8] flex items-center justify-center text-[14px] text-[#8E7766]">
          Chargement…
        </div>
      );
    }

    if (!firebaseUser || !isAdminUser) {
      return (
        <>
          <AdminLoginPage
            onBackToStore={leaveAdminToStore}
            accessDeniedEmail={firebaseUser && !isAdminUser ? firebaseUser.email : null}
            onSignOutDenied={handleAdminSignOut}
          />
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#3B2118] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#F8F1E8] shadow-lg whitespace-nowrap"
            >
              {toast}
            </div>
          )}
        </>
      );
    }

    return (
      <>
        <AdminDashboardPage
          adminEmail={firebaseUser.email ?? 'Admin'}
          products={catalogProducts}
          onProductsChanged={setCatalogProducts}
          onBackToStore={leaveAdminToStore}
          onSignOut={handleAdminSignOut}
          onNotify={showToast}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#3B2118] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#F8F1E8] shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F1E8] text-[#3B2118]">
      {/* Header */}
      <header className="w-full sticky top-0 z-30 bg-[#F8F1E8]/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[1040px] items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 md:px-8 h-[68px] sm:h-[78px]">
          <a
            href="#accueil"
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            aria-label="Noor Friperie - Accueil"
            className="whitespace-nowrap shrink-0"
          >
            <BrandMark variant="header" />
          </a>

          {/* Desktop concise single-line navigation */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#3B2118]/85"
          >
            <button
              type="button"
              onClick={goHome}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                page === 'home'
                  ? 'text-[#3B2118] font-semibold underline decoration-[#C49A55] decoration-2 underline-offset-4'
                  : 'hover:text-[#3B2118]'
              }`}
            >
              Accueil
            </button>
            <button
              type="button"
              onClick={() => openCatalogue(null)}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                page === 'catalogue' || page === 'product'
                  ? 'text-[#3B2118] font-semibold underline decoration-[#C49A55] decoration-2 underline-offset-4'
                  : 'hover:text-[#3B2118]'
              }`}
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => openInfo('about')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                page === 'about'
                  ? 'text-[#3B2118] font-semibold underline decoration-[#C49A55] decoration-2 underline-offset-4'
                  : 'hover:text-[#3B2118]'
              }`}
            >
              À propos
            </button>
            <button
              type="button"
              onClick={() => openInfo('contact')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                page === 'contact'
                  ? 'text-[#3B2118] font-semibold underline decoration-[#C49A55] decoration-2 underline-offset-4'
                  : 'hover:text-[#3B2118]'
              }`}
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => openAccountPage(false)}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                page === 'account'
                  ? 'text-[#3B2118] font-semibold underline decoration-[#C49A55] decoration-2 underline-offset-4'
                  : 'hover:text-[#3B2118]'
              }`}
            >
              Mon compte
            </button>
          </nav>

          {/* Header actions matching reference icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openCatalogue(page === 'catalogue' ? activeCategory : null, { focusSearch: true })}
              aria-label="Rechercher une pièce"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#3B2118] hover:bg-[#E8D5C0]/60 transition-colors"
            >
              <Search className="h-[22px] w-[22px]" strokeWidth={1.85} />
            </button>

            <button
              type="button"
              onClick={() => {
                setCartInitialStep('cart');
                setCartOpen(true);
              }}
              aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#3B2118] hover:bg-[#E8D5C0]/60 transition-colors"
            >
              <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.85} />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#C49A55] px-1 text-[10px] font-bold leading-none text-[#3B2118] tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="flex md:hidden h-10 w-10 items-center justify-center rounded-full text-[#3B2118] hover:bg-[#E8D5C0]/60 transition-colors"
            >
              <Menu className="h-[24px] w-[24px]" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {page === 'faq' ? (
          <FaqPage />
        ) : page === 'contact' ? (
          <ContactPage customerAccount={account} onNotify={showToast} />
        ) : page === 'about' ? (
          <AboutPage onGoCatalogue={() => openCatalogue(null)} />
        ) : page === 'payment' ? (
          <PaymentPage
            items={cart}
            customerAccount={account}
            nextOrderNumber={`NF-${String(orders.length + 1).padStart(4, '0')}`}
            onBack={() => {
              setPage('catalogue');
              setCartInitialStep('cart');
              setCartOpen(true);
            }}
            onGoHome={goHome}
            onGoAccount={() => openAccountPage(false)}
            onGoCatalogue={() => openCatalogue(null)}
            onOrderConfirmed={handleOrderConfirmed}
            onNotify={showToast}
          />
        ) : page === 'account' ? (
          <AccountPage
            account={account}
            orders={orders}
            fromCheckout={accountFromCheckout}
            onSaveAccount={handleSaveAccount}
            onLogout={handleLogout}
            onGoFavorites={() => openCatalogue(null, { favoritesOnly: true })}
            onGoCatalogue={() => openCatalogue(null)}
          />
        ) : page === 'product' && selectedProduct ? (
          <ProductDetailPage
            product={selectedProduct}
            isFavorite={favorites.includes(selectedProduct.id)}
            inCart={cart.some((item) => item.product.id === selectedProduct.id)}
            onBack={handleBackFromProduct}
            onGoHome={goHome}
            onGoCatalogue={() => openCatalogue(null)}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
            onOpenCart={() => {
              setCartInitialStep('cart');
              setCartOpen(true);
            }}
          />
        ) : page === 'catalogue' ? (
          <CataloguePage
            products={catalogProducts}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onlyFavorites={onlyFavorites}
            onToggleOnlyFavorites={setOnlyFavorites}
            onSelectProduct={openProductDetail}
          />
        ) : (
          <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-12 sm:pt-4 sm:pb-16 md:pb-20">
            {/* Hero Sand Card */}
            <section
              aria-label="Présentation Noor Friperie"
              className="rounded-[24px] sm:rounded-[30px] bg-[#E8D5C0] px-6 py-8 sm:px-9 sm:py-10 md:px-12 md:py-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 md:gap-10">
                <div className="md:col-span-6 lg:col-span-6">
                  <h1 className="font-serif text-[29px] sm:text-[38px] md:text-[44px] font-bold leading-[1.15] tracking-[-0.01em] text-[#3B2118]">
                    Votre friperie en ligne, simple et sûre
                  </h1>
                  <p className="mt-3 sm:mt-4 text-[14px] sm:text-[16px] leading-relaxed text-[#3B2118]/90">
                    Trouvez votre pièce, commandez en un clic
                  </p>
                  <button
                    type="button"
                    onClick={() => openCatalogue(null)}
                    className="mt-7 sm:mt-9 w-full sm:w-auto sm:min-w-[240px] rounded-[14px] sm:rounded-[16px] bg-[#C49A55] px-7 py-4 text-[15px] font-bold leading-none text-[#3B2118] transition-colors hover:bg-[#B38945] whitespace-nowrap"
                  >
                    Découvrir la collection
                  </button>
                </div>

                <div className="md:col-span-6 lg:col-span-6">
                  <HeroSlideshow
                    products={catalogProducts}
                    onSelectProduct={openProductDetail}
                  />
                </div>
              </div>
            </section>

            {/* Vidéo Box Cadeau */}
            <BoxVideoSection />

            {/* Catégories */}
            <section aria-labelledby="categories-heading" className="mt-8 sm:mt-10">
              <h2
                id="categories-heading"
                className="font-serif text-[23px] sm:text-[26px] font-bold leading-tight text-[#3B2118]"
              >
                Catégories
              </h2>
              <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => openCatalogue(category)}
                    className="min-h-[42px] rounded-full border border-[#DECBB5] bg-[#FCF8F3] px-5 sm:px-6 py-2 text-[14px] font-medium leading-none text-[#3B2118] transition-colors hover:border-[#C49A55] hover:bg-[#EFE4D6]/60 whitespace-nowrap shrink-0"
                  >
                    {category}
                  </button>
                ))}
              </div>
            </section>

            {/* Nouveautés */}
            <section aria-labelledby="nouveautes-heading" className="mt-8 sm:mt-10">
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="nouveautes-heading"
                  className="font-serif text-[23px] sm:text-[26px] font-bold leading-tight text-[#3B2118]"
                >
                  Nouveautés
                </h2>
                <button
                  type="button"
                  onClick={() => openCatalogue(null)}
                  className="text-[13.5px] sm:text-[14px] font-bold text-[#C49A55] hover:text-[#9E7638] transition-colors whitespace-nowrap shrink-0"
                >
                  Voir tout
                </button>
              </div>

              <div className="mt-4 sm:mt-5 grid grid-cols-3 gap-3 sm:gap-5 md:gap-7">
                {featuredProducts.map((product) => (
                  <article key={product.id} className="group flex h-full flex-col">
                    <button
                      type="button"
                      onClick={() => openProductDetail(product)}
                      className="flex h-full flex-col text-left focus-visible:outline-none"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[16px] sm:rounded-[22px] bg-[#EFE4D6]">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                      <h3 className="mt-2.5 sm:mt-3.5 font-sans text-[12.5px] sm:text-[15px] md:text-[16px] font-bold leading-[1.3] text-[#3B2118] group-hover:text-[#9E7638] transition-colors">
                        {product.name}
                      </h3>
                      <p className="mt-auto pt-1.5 sm:pt-2 text-[12px] sm:text-[14.5px] md:text-[15px] font-bold tabular-nums leading-tight text-[#3B2118]">
                        {formatFCFA(product.price)}
                      </p>
                    </button>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer matching reference */}
      <footer className="w-full bg-[#3B2118] text-[#F8F1E8]">
        <div className="mx-auto w-full max-w-[1040px] px-5 sm:px-6 md:px-8 pt-10 pb-8 sm:pt-12 sm:pb-10">
          <div className="grid grid-cols-12 gap-y-8 gap-x-4 sm:gap-x-8 items-start">
            {/* Brand column */}
            <div className="col-span-6 sm:col-span-6 md:col-span-5">
              <BrandMark variant="footer" />
              <p className="mt-3 max-w-[200px] text-[13px] sm:text-[14px] leading-[1.45] text-[#F8F1E8]/90">
                Votre friperie en ligne, simple et sûre.
              </p>

              <div className="mt-5 flex items-center gap-4 text-[#C49A55]">
                <button
                  type="button"
                  onClick={() => handleSocialClick('Instagram')}
                  aria-label="Instagram Noor Friperie"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F8F1E8]/10 transition-colors"
                >
                  <InstagramIcon />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialClick('TikTok')}
                  aria-label="TikTok Noor Friperie"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F8F1E8]/10 transition-colors"
                >
                  <TikTokIcon />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialClick('Snapchat')}
                  aria-label="Snapchat Noor Friperie"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F8F1E8]/10 transition-colors"
                >
                  <SnapchatIcon />
                </button>
              </div>
            </div>

            {/* Footer links column */}
            <div className="col-span-6 sm:col-span-6 md:col-span-7 md:flex md:justify-end">
              <div className="grid grid-cols-2 gap-x-5 sm:gap-x-12 md:gap-x-16 gap-y-4 sm:gap-y-5 text-[14px] sm:text-[15px] pt-1">
                <button
                  type="button"
                  onClick={() => openInfo('about')}
                  className="text-left text-[#F8F1E8]/95 hover:text-[#C49A55] transition-colors whitespace-nowrap"
                >
                  À propos
                </button>
                <button
                  type="button"
                  onClick={() => openInfo('delivery')}
                  className="text-left text-[#F8F1E8]/95 hover:text-[#C49A55] transition-colors whitespace-nowrap"
                >
                  Livraison
                </button>
                <button
                  type="button"
                  onClick={() => openInfo('contact')}
                  className="text-left text-[#F8F1E8]/95 hover:text-[#C49A55] transition-colors whitespace-nowrap"
                >
                  Contact
                </button>
                <button
                  type="button"
                  onClick={() => openInfo('returns')}
                  className="text-left text-[#F8F1E8]/95 hover:text-[#C49A55] transition-colors whitespace-nowrap"
                >
                  Retours
                </button>
                <button
                  type="button"
                  onClick={() => openInfo('faq')}
                  className="text-left text-[#F8F1E8]/95 hover:text-[#C49A55] transition-colors whitespace-nowrap"
                >
                  FAQ
                </button>
                <button
                  type="button"
                  onClick={() => openInfo('account')}
                  className="text-left text-[#F8F1E8]/95 hover:text-[#C49A55] transition-colors whitespace-nowrap"
                >
                  Mon compte
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 sm:mt-10 border-t border-[#C49A55]/35 pt-5">
            <p className="text-[12.5px] sm:text-[13px] text-[#F8F1E8]/85">
              © 2026 Noor Friperie
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#3B2118]/50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="flex h-full w-72 max-w-[85vw] flex-col bg-[#F8F1E8] p-6 text-[#3B2118] shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DECBB5] pb-4">
              <BrandMark variant="header" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Fermer le menu"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#E8D5C0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-5 flex flex-col gap-1 text-[15px] font-medium">
              <button
                type="button"
                onClick={goHome}
                className={`rounded-xl px-3 py-3 text-left transition-colors ${
                  page === 'home' ? 'bg-[#E8D5C0] font-semibold' : 'hover:bg-[#E8D5C0]/60'
                }`}
              >
                Accueil
              </button>
              <button
                type="button"
                onClick={() => openCatalogue(null)}
                className={`rounded-xl px-3 py-3 text-left transition-colors ${
                  page === 'catalogue' || page === 'product'
                    ? 'bg-[#E8D5C0] font-semibold'
                    : 'hover:bg-[#E8D5C0]/60'
                }`}
              >
                Catalogue
              </button>
              <button
                type="button"
                onClick={() => openInfo('about')}
                className={`rounded-xl px-3 py-3 text-left transition-colors ${
                  page === 'about' ? 'bg-[#E8D5C0] font-semibold' : 'hover:bg-[#E8D5C0]/60'
                }`}
              >
                À propos
              </button>
              <button
                type="button"
                onClick={() => openInfo('contact')}
                className={`rounded-xl px-3 py-3 text-left transition-colors ${
                  page === 'contact' ? 'bg-[#E8D5C0] font-semibold' : 'hover:bg-[#E8D5C0]/60'
                }`}
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => openAccountPage(false)}
                className={`rounded-xl px-3 py-3 text-left transition-colors ${
                  page === 'account' ? 'bg-[#E8D5C0] font-semibold' : 'hover:bg-[#E8D5C0]/60'
                }`}
              >
                Mon compte
              </button>
            </nav>

            <div className="mt-6 border-t border-[#DECBB5] pt-5 flex flex-col gap-2.5 text-sm text-[#5A3A2E]">
              <button
                type="button"
                onClick={() => openCatalogue(null, { favoritesOnly: true })}
                className="inline-flex items-center justify-between px-3 py-1 text-left hover:text-[#3B2118]"
              >
                <span className="inline-flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[#C49A55]" />
                  Mes favoris
                </span>
                <span className="text-xs font-semibold tabular-nums text-[#5A3A2E]">
                  {favorites.length}
                </span>
              </button>
              <button type="button" onClick={() => openInfo('delivery')} className="text-left px-3 py-1 hover:text-[#3B2118]">
                Livraison
              </button>
              <button type="button" onClick={() => openInfo('returns')} className="text-left px-3 py-1 hover:text-[#3B2118]">
                Retours
              </button>
              <button type="button" onClick={() => openInfo('faq')} className="text-left px-3 py-1 hover:text-[#3B2118]">
                FAQ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        initialStep={cartInitialStep}
        customerAccount={account}
        onRequireAccount={() => openAccountPage(true)}
        onProceedToPayment={openPaymentPage}
        onClose={() => setCartOpen(false)}
        onRemoveItem={handleRemoveFromCart}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {/* Footer Info & Account Modal */}
      <InfoModal
        section={infoSection}
        orders={orders}
        onClose={() => setInfoSection(null)}
      />

      {/* Subtle feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#3B2118] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#F8F1E8] shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
