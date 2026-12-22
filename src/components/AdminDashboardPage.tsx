import { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  Product,
  formatFCFA,
} from '../data/catalog';
import {
  AdminProductFormView,
  AdminProductsListView,
  ProductDraft,
} from './AdminProductsView';
import {
  AdminOrderDetailView,
  AdminOrdersListView,
  getOrderItemCount,
  orderStatusBadgeClass,
  shortPaymentLabel,
} from './AdminOrdersView';
import {
  AdminClientsView,
  AdminSettingsView,
  DerivedCustomer,
} from './AdminClientsSettingsView';
import {
  AdminOrder,
  ContactMessageRecord,
  MessageStatus,
  OrderStatus,
  deleteMessageFromFirestore,
  deleteOrderFromFirestore,
  deleteProductFromFirestore,
  fetchMessagesForAdmin,
  fetchOrdersForAdmin,
  saveProductToFirestore,
  seedCatalogToFirestore,
  updateMessageStatusInFirestore,
  updateOrderStatusInFirestore,
} from '../lib/adminService';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'clients' | 'settings';

interface AdminDashboardPageProps {
  adminEmail: string;
  products: Product[];
  onProductsChanged: (products: Product[]) => void;
  onBackToStore: () => void;
  onSignOut: () => void;
  onNotify: (message: string) => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutGrid },
  { id: 'products', label: 'Produits', icon: Package },
  { id: 'orders', label: 'Commandes', icon: ShoppingBag },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'settings', label: 'Paramètres', icon: Settings },
];

const WEEK_DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const;

function getCurrentMonthLabel(): string {
  const raw = new Date().toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function getWeekStartMs(now: Date): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=Dim..6=Sam
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return d.getTime();
}

export function AdminDashboardPage({
  adminEmail,
  products,
  onProductsChanged,
  onBackToStore,
  onSignOut,
  onNotify,
}: AdminDashboardPageProps) {
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [productView, setProductView] = useState<'list' | 'form'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      setLoading(true);
      try {
        const [loadedOrders, loadedMessages] = await Promise.all([
          fetchOrdersForAdmin(),
          fetchMessagesForAdmin(),
        ]);
        if (!active) return;
        setOrders(loadedOrders);
        setMessages(loadedMessages);
      } catch {
        if (active) {
          onNotify('Erreur de chargement des données administrateur.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadAll();
    return () => {
      active = false;
    };
  }, [onNotify]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  // Dashboard metrics computed live from Firestore records
  const dashboardStats = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayStartMs = todayStart.getTime();

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const weekStartMs = getWeekStartMs(now);
    const weekEndMs = weekStartMs + 7 * 24 * 60 * 60 * 1000;

    let ordersToday = 0;
    let pendingOrders = 0;
    let monthlyRevenue = 0;
    const weekBuckets = [0, 0, 0, 0, 0, 0, 0];
    const seenClientsThisWeek = new Set<string>();

    for (const order of orders) {
      if (order.status === 'En attente') {
        pendingOrders += 1;
      }
      if (order.createdAtMs >= todayStartMs) {
        ordersToday += 1;
      }
      if (order.status !== 'Annulée' && order.createdAtMs >= monthStart) {
        monthlyRevenue += order.total;
      }
      if (order.createdAtMs >= weekStartMs && order.createdAtMs < weekEndMs) {
        const d = new Date(order.createdAtMs);
        const idx = d.getDay() === 0 ? 6 : d.getDay() - 1; // Lun=0..Dim=6
        weekBuckets[idx] += 1;
        const clientKey = (order.phone || order.customerName).trim().toLowerCase();
        if (clientKey) seenClientsThisWeek.add(clientKey);
      }
    }

    const maxWeekCount = Math.max(0, ...weekBuckets);
    const featuredCount = products.filter((p) => p.featured).length;
    const totalStock = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);

    const byAudience: { label: string; count: number }[] = [
      {
        label: 'Femmes',
        count: products.filter((p) => p.category === 'Femmes').length,
      },
      {
        label: 'Hommes',
        count: products.filter((p) => p.category === 'Hommes').length,
      },
      {
        label: 'Enfants',
        count: products.filter((p) => p.category === 'Enfants').length,
      },
      {
        label: 'Mixte',
        count: products.filter((p) => (p.category as string) === 'Mixte').length,
      },
    ];

    return {
      ordersToday,
      pendingOrders,
      monthlyRevenue,
      monthLabel: getCurrentMonthLabel(),
      weekBuckets,
      maxWeekCount,
      newClientsThisWeek: seenClientsThisWeek.size,
      featuredCount,
      totalStock,
      byAudience,
    };
  }, [orders, products]);

  const customers = useMemo<DerivedCustomer[]>(() => {
    const map = new Map<string, DerivedCustomer>();
    for (const order of orders) {
      const key = (order.phone || order.customerName).trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      const isCounted = order.status !== 'Annulée';
      if (!existing) {
        map.set(key, {
          key,
          name: order.customerName || 'Client',
          phone: order.phone || '—',
          zone: order.zone,
          orderCount: isCounted ? 1 : 0,
          totalSpent: isCounted ? order.total : 0,
          lastOrderDate: order.createdAtShortDate,
          lastOrderMs: order.createdAtMs,
        });
      } else {
        if (isCounted) {
          existing.orderCount += 1;
          existing.totalSpent += order.total;
        }
        if (order.createdAtMs > existing.lastOrderMs) {
          existing.lastOrderMs = order.createdAtMs;
          existing.lastOrderDate = order.createdAtShortDate;
          existing.name = order.customerName || existing.name;
          existing.zone = order.zone;
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.lastOrderMs - a.lastOrderMs);
  }, [orders]);

  const activeTitle =
    tab === 'products' && productView === 'form'
      ? editingProduct
        ? 'Modifier le produit'
        : 'Ajouter un produit'
      : tab === 'orders' && selectedOrder
      ? `Commande n° ${selectedOrder.orderNumber}`
      : NAV_ITEMS.find((item) => item.id === tab)?.label ?? 'Tableau de bord';

  const handleSelectTab = (nextTab: AdminTab) => {
    setTab(nextTab);
    setProductView('list');
    setEditingProduct(null);
    setSelectedOrderId(null);
    setMobileMenuOpen(false);
  };

  const handleOpenOrderDetail = (orderId: string) => {
    setTab('orders');
    setSelectedOrderId(orderId);
  };

  const handleSeedProducts = async () => {
    setBusy(true);
    try {
      const count = await seedCatalogToFirestore(DEFAULT_PRODUCTS);
      onProductsChanged(DEFAULT_PRODUCTS);
      onNotify(`${count} articles importés dans la boutique`);
    } catch {
      onNotify('Échec de l’importation du catalogue.');
    } finally {
      setBusy(false);
    }
  };

  const openCreateForm = () => {
    setEditingProduct(null);
    setProductView('form');
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setProductView('form');
  };

  const handleSaveProductDraft = async (draft: ProductDraft, isNew: boolean) => {
    setBusy(true);
    try {
      const saved = await saveProductToFirestore(
        {
          id: draft.id,
          name: draft.name,
          price: draft.price,
          category: draft.category,
          subCategory: draft.subCategory,
          image: draft.image,
          size: draft.size,
          condition: draft.condition,
          fabric: draft.fabric,
          color: draft.color,
          description: draft.description,
          stock: draft.stock,
          featured: draft.featured,
        },
        isNew
      );
      if (isNew) {
        onProductsChanged([saved, ...products]);
        onNotify('Produit ajouté au catalogue');
      } else {
        onProductsChanged(products.map((p) => (p.id === saved.id ? saved : p)));
        onNotify('Produit mis à jour');
      }
      setProductView('list');
      setEditingProduct(null);
    } catch {
      onNotify('Erreur lors de l’enregistrement. Vérifiez vos droits.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setBusy(true);
    try {
      await deleteProductFromFirestore(productId);
      onProductsChanged(products.filter((p) => p.id !== productId));
      setProductView('list');
      setEditingProduct(null);
      onNotify('Produit supprimé');
    } catch {
      onNotify('Impossible de supprimer ce produit.');
    } finally {
      setBusy(false);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    setBusy(true);
    try {
      await updateOrderStatusInFirestore(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      onNotify(`Statut mis à jour : ${status}`);
    } catch {
      onNotify('Impossible de mettre à jour le statut.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setBusy(true);
    try {
      await deleteOrderFromFirestore(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      if (selectedOrderId === orderId) setSelectedOrderId(null);
      onNotify('Commande supprimée');
    } catch {
      onNotify('Impossible de supprimer la commande.');
    } finally {
      setBusy(false);
    }
  };

  const handleMessageStatusChange = async (
    messageId: string,
    status: MessageStatus
  ) => {
    setBusy(true);
    try {
      await updateMessageStatusInFirestore(messageId, status);
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, status } : m))
      );
      onNotify(`Message marqué : ${status}`);
    } catch {
      onNotify('Impossible de mettre à jour le message.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setBusy(true);
    try {
      await deleteMessageFromFirestore(messageId);
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      onNotify('Message supprimé');
    } catch {
      onNotify('Impossible de supprimer le message.');
    } finally {
      setBusy(false);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between px-4 py-6">
      <div>
        {/* Brand header matching image_b9dd023a.png */}
        <div className="px-2 pb-8">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/images/brand/nf-monogram.png"
              alt="NF"
              width={447}
              height={335}
              draggable={false}
              className="h-[24px] w-auto shrink-0 object-contain"
            />
            <span className="font-serif text-[20px] font-bold leading-none text-[#F8F1E8] tracking-[-0.01em] whitespace-nowrap">
              Noor Friperie
            </span>
          </div>
          <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DECBB5]/80">
            Administration
          </p>
        </div>

        {/* Navigation links */}
        <nav aria-label="Menu administration" className="space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`flex w-full items-center gap-3 rounded-[14px] px-4 py-3 text-[14px] transition-colors ${
                  active
                    ? 'bg-[#C49A55] font-bold text-[#3B2118]'
                    : 'font-medium text-[#E8D5C0]/90 hover:bg-[#4A2B20] hover:text-[#FFFDF9]'
                }`}
              >
                <Icon
                  className="h-[18px] w-[18px] shrink-0"
                  strokeWidth={active ? 2 : 1.75}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Pinned Sign Out */}
      <div className="pt-6">
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2.5 rounded-[12px] px-4 py-2.5 text-[13.5px] font-medium text-[#DECBB5] transition-colors hover:bg-[#4A2B20] hover:text-[#FFFDF9]"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          <span>Se déconnecter</span>
        </button>
      </div>
    </div>
  );

  const renderOrdersTable = (items: AdminOrder[]) => (
    <div className="overflow-x-auto px-4 sm:px-6 pb-4">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-[105px_1.3fr_110px_76px_120px_130px_128px_56px] items-center gap-3 rounded-[12px] bg-[#E8D5C0] px-4 py-3 text-[12.5px] font-bold text-[#3B2118]">
          <span>N°</span>
          <span>Client</span>
          <span>Date</span>
          <span>Articles</span>
          <span>Total</span>
          <span>Paiement</span>
          <span>Statut</span>
          <span className="text-right sr-only">Actions</span>
        </div>

        <div className="divide-y divide-[#EFE4D6]">
          {items.map((order) => (
            <div
              key={order.id}
              className="grid grid-cols-[105px_1.3fr_110px_76px_120px_130px_128px_56px] items-center gap-3 px-4 py-4 text-[13.5px]"
            >
              <span className="font-bold text-[#3B2118] tabular-nums truncate">
                {order.orderNumber}
              </span>
              <span className="text-[#3B2118] truncate">{order.customerName}</span>
              <span className="text-[#8E7766] tabular-nums">
                {order.createdAtShortDate}
              </span>
              <span className="text-[#5A3A2E] tabular-nums">
                {getOrderItemCount(order)}
              </span>
              <span className="font-bold text-[#3B2118] tabular-nums">
                {formatFCFA(order.total)}
              </span>
              <span className="text-[#5A3A2E] truncate">
                {shortPaymentLabel(order.paymentMethod)}
              </span>
              <div>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-bold whitespace-nowrap ${orderStatusBadgeClass(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => handleOpenOrderDetail(order.id)}
                  className="text-[13px] font-bold text-[#C49A55] transition-colors hover:text-[#9E7638]"
                >
                  Voir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F8F1E8] text-[#3B2118] lg:flex">
      {/* Desktop fixed espresso sidebar */}
      <aside className="hidden lg:flex lg:w-[252px] lg:shrink-0 lg:flex-col bg-[#3B2118] lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation administration"
        >
          <div
            className="fixed inset-0 bg-[#3B2118]/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[264px] flex-col bg-[#3B2118] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fermer le menu"
              className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#DECBB5] hover:bg-[#4A2B20]"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main cream workspace */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-10 pt-6 pb-5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu administration"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#DECBB5] bg-[#FFFDF9] text-[#3B2118] lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" strokeWidth={1.9} />
            </button>
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <h1 className="font-serif text-[26px] sm:text-[32px] font-bold leading-tight text-[#3B2118] tracking-[-0.015em] truncate">
                {activeTitle}
              </h1>
              {tab === 'orders' && selectedOrder && (
                <span
                  className={`inline-flex items-center rounded-full px-4 py-1 text-[12px] font-bold whitespace-nowrap ${orderStatusBadgeClass(
                    selectedOrder.status
                  )}`}
                >
                  {selectedOrder.status}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-[13.5px] font-bold text-[#3B2118]">
              Admin Noor
            </span>
            <div
              title={adminEmail}
              className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#C49A55] text-[13px] font-bold text-[#3B2118]"
            >
              AN
            </div>
          </div>
        </header>

        <main className="flex-1 px-5 sm:px-8 lg:px-10 pb-10">
          {loading ? (
            <div className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-6 py-14 text-center text-[14px] text-[#8E7766]">
              Chargement des données…
            </div>
          ) : tab === 'dashboard' ? (
            <div className="space-y-6">
              {/* 4 KPI cards matching image_b9dd023a.png */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
                <div className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-6 py-5">
                  <p className="text-[12.5px] text-[#8E7766]">Commandes du jour</p>
                  <p className="mt-2.5 font-serif text-[28px] font-bold leading-none tabular-nums text-[#3B2118]">
                    {dashboardStats.ordersToday}
                  </p>
                  <p className="mt-2 text-[12px] text-[#8E7766]">
                    {dashboardStats.pendingOrders} en attente
                  </p>
                </div>

                <div className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-6 py-5">
                  <p className="text-[12.5px] text-[#8E7766]">
                    Chiffre d’affaires du mois
                  </p>
                  <p className="mt-2.5 font-serif text-[25px] xl:text-[23px] 2xl:text-[26px] font-bold leading-none tabular-nums text-[#3B2118] whitespace-nowrap">
                    {formatFCFA(dashboardStats.monthlyRevenue)}
                  </p>
                  <p className="mt-2 text-[12px] text-[#8E7766]">
                    {dashboardStats.monthLabel}
                  </p>
                </div>

                <div className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-6 py-5">
                  <p className="text-[12.5px] text-[#8E7766]">
                    Articles au catalogue
                  </p>
                  <p className="mt-2.5 font-serif text-[28px] font-bold leading-none tabular-nums text-[#3B2118]">
                    {products.length}
                  </p>
                  <p className="mt-2 text-[12px] text-[#8E7766]">
                    {dashboardStats.featuredCount} nouveautés ·{' '}
                    {dashboardStats.totalStock} en stock
                  </p>
                </div>

                <div className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-6 py-5">
                  <p className="text-[12.5px] text-[#8E7766]">Nouveaux clients</p>
                  <p className="mt-2.5 font-serif text-[28px] font-bold leading-none tabular-nums text-[#3B2118]">
                    {dashboardStats.newClientsThisWeek}
                  </p>
                  <p className="mt-2 text-[12px] text-[#8E7766]">cette semaine</p>
                </div>
              </div>

              {/* Charts row: Commandes de la semaine + Articles par public */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <section className="lg:col-span-8 rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
                      Commandes de la semaine
                    </h2>
                    {dashboardStats.maxWeekCount === 0 && (
                      <span className="text-[12px] text-[#8E7766]">
                        Aucune commande cette semaine
                      </span>
                    )}
                  </div>

                  <div className="mt-8 flex h-[210px] items-end justify-between gap-2 sm:gap-5 px-1 sm:px-3">
                    {WEEK_DAYS.map((day, idx) => {
                      const count = dashboardStats.weekBuckets[idx];
                      const isPeak =
                        dashboardStats.maxWeekCount > 0 &&
                        count === dashboardStats.maxWeekCount;
                      const heightPct =
                        dashboardStats.maxWeekCount > 0 && count > 0
                          ? Math.max(14, Math.round((count / dashboardStats.maxWeekCount) * 100))
                          : 0;

                      return (
                        <div
                          key={day}
                          className="flex flex-1 flex-col items-center justify-end h-full min-w-0"
                        >
                          <span className="mb-2 text-[12px] font-bold tabular-nums text-[#3B2118]">
                            {count}
                          </span>
                          <div className="flex w-full flex-1 items-end justify-center">
                            <div
                              style={
                                heightPct > 0
                                  ? { height: `${heightPct}%` }
                                  : { height: '8px' }
                              }
                              className={`w-full max-w-[54px] rounded-[8px] transition-all duration-300 ${
                                isPeak
                                  ? 'bg-[#C49A55]'
                                  : count > 0
                                  ? 'bg-[#E8D5C0]'
                                  : 'bg-[#EFE4D6]'
                              }`}
                            />
                          </div>
                          <span className="mt-3 text-[12px] text-[#8E7766]">
                            {day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="lg:col-span-4 rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] p-6">
                  <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
                    Articles par public
                  </h2>

                  <div className="mt-6 space-y-5">
                    {dashboardStats.byAudience.map((row) => {
                      const pct =
                        products.length > 0
                          ? Math.round((row.count / products.length) * 100)
                          : 0;
                      return (
                        <div key={row.label}>
                          <div className="mb-2 flex items-center justify-between text-[13.5px]">
                            <span className="font-semibold text-[#3B2118]">
                              {row.label}
                            </span>
                            <span className="font-bold tabular-nums text-[#3B2118]">
                              {row.count}
                            </span>
                          </div>
                          <div className="h-[10px] w-full overflow-hidden rounded-full bg-[#EFE4D6]">
                            <div
                              style={{ width: `${row.count > 0 ? Math.max(4, pct) : 0}%` }}
                              className="h-full rounded-full bg-[#C49A55] transition-all duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Latest orders table */}
              <section className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] overflow-hidden">
                <div className="flex items-center justify-between gap-4 px-6 py-5">
                  <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
                    Dernières commandes
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('orders')}
                    className="text-[13.5px] font-bold text-[#C49A55] transition-colors hover:text-[#9E7638]"
                  >
                    Voir tout
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="px-6 pb-8 pt-2 text-[13.5px] text-[#8E7766]">
                    Aucune commande enregistrée pour le moment.
                  </div>
                ) : (
                  renderOrdersTable(orders.slice(0, 5))
                )}
              </section>
            </div>
          ) : tab === 'products' ? (
            productView === 'form' ? (
              <AdminProductFormView
                key={editingProduct?.id ?? 'new'}
                initialProduct={editingProduct}
                busy={busy}
                onSave={handleSaveProductDraft}
                onDelete={handleDeleteProduct}
                onCancel={() => {
                  setProductView('list');
                  setEditingProduct(null);
                }}
              />
            ) : (
              <AdminProductsListView
                products={products}
                onAddProduct={openCreateForm}
                onEditProduct={openEditForm}
              />
            )
          ) : tab === 'orders' ? (
            selectedOrder ? (
              <AdminOrderDetailView
                key={selectedOrder.id}
                order={selectedOrder}
                products={products}
                busy={busy}
                onBack={() => setSelectedOrderId(null)}
                onUpdateStatus={handleOrderStatusChange}
                onDelete={handleDeleteOrder}
              />
            ) : (
              <AdminOrdersListView
                orders={orders}
                onViewOrder={(orderId) => setSelectedOrderId(orderId)}
              />
            )
          ) : tab === 'clients' ? (
            <AdminClientsView
              customers={customers}
              messages={messages}
              busy={busy}
              onUpdateMessageStatus={handleMessageStatusChange}
              onDeleteMessage={handleDeleteMessage}
            />
          ) : (
            <AdminSettingsView
              adminEmail={adminEmail}
              busy={busy}
              onSeedCatalog={handleSeedProducts}
              onBackToStore={onBackToStore}
              onNotify={onNotify}
            />
          )}
        </main>
      </div>

    </div>
  );
}
