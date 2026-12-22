import { useMemo, useState } from 'react';
import { Check, Package, Search, Trash2 } from 'lucide-react';
import { Product, formatFCFA } from '../data/catalog';
import { AdminOrder, OrderStatus } from '../lib/adminService';

const ORDER_FILTER_OPTIONS: { label: string; value: OrderStatus | 'Toutes' }[] = [
  { label: 'Toutes', value: 'Toutes' },
  { label: 'En attente', value: 'En attente' },
  { label: 'Payées', value: 'Payée' },
  { label: 'En livraison', value: 'En livraison' },
  { label: 'Livrées', value: 'Livrée' },
  { label: 'Annulées', value: 'Annulée' },
];

const TIMELINE_STEPS: OrderStatus[] = [
  'En attente',
  'Payée',
  'En livraison',
  'Livrée',
];

export function orderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'En livraison':
      return 'bg-[#DCE7F5] text-[#284B7A]';
    case 'Payée':
      return 'bg-[#DFF0DC] text-[#285E2A]';
    case 'Livrée':
      return 'bg-[#E1F0DF] text-[#24592B]';
    case 'En préparation':
      return 'bg-[#F5EBD6] text-[#7D5B26]';
    case 'Annulée':
      return 'bg-[#F4DFDC] text-[#7D2F27]';
    default:
      return 'bg-[#F2E7D3] text-[#7D5B26]';
  }
}

export function shortPaymentLabel(method: AdminOrder['paymentMethod']): string {
  if (method === 'Paiement à la livraison') return 'À la livraison';
  return method;
}

export function getOrderItemCount(order: AdminOrder): number {
  return order.items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getTimelineIndex(status: OrderStatus): number {
  switch (status) {
    case 'En attente':
      return 0;
    case 'En préparation':
    case 'Payée':
      return 1;
    case 'En livraison':
      return 2;
    case 'Livrée':
      return 3;
    case 'Annulée':
      return -1;
  }
}

interface AdminOrdersListViewProps {
  orders: AdminOrder[];
  onViewOrder: (orderId: string) => void;
}

export function AdminOrdersListView({
  orders,
  onViewOrder,
}: AdminOrdersListViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Toutes'>(
    'Toutes'
  );

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'Toutes' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.address.toLowerCase().includes(q) ||
        order.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Search + filter pills matching image_141b52f6.png */}
      <div className="flex flex-col xl:flex-row xl:items-center gap-3">
        <div className="relative w-full xl:max-w-[330px] shrink-0">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7766]"
            strokeWidth={1.9}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une commande"
            className="h-[46px] w-full rounded-full border border-[#DECBB5] bg-[#FFFDF9] pl-11 pr-4 text-[13.5px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {ORDER_FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`h-[40px] rounded-full border px-4 text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-[#C49A55] bg-[#C49A55] font-bold text-[#3B2118]'
                    : 'border-[#DECBB5] bg-[#FFFDF9] font-medium text-[#3B2118] hover:border-[#C49A55]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rounded ivory table card matching image_141b52f6.png */}
      <section className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="px-6 py-14 text-center text-[14px] text-[#8E7766]">
            {orders.length === 0
              ? 'Aucune commande enregistrée pour le moment.'
              : 'Aucune commande ne correspond à votre recherche.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[780px]">
              <div className="grid grid-cols-[110px_1.35fr_115px_80px_125px_135px_140px_76px] items-center gap-3 bg-[#E8D5C0] px-6 py-3.5 text-[12.5px] font-bold text-[#3B2118]">
                <span>N°</span>
                <span>Client</span>
                <span>Date</span>
                <span>Articles</span>
                <span>Total</span>
                <span>Paiement</span>
                <span>Statut</span>
                <span className="text-right">Actions</span>
              </div>

              <div className="divide-y divide-[#EFE4D6]">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="grid grid-cols-[110px_1.35fr_115px_80px_125px_135px_140px_76px] items-center gap-3 px-6 py-4 text-[13.5px] transition-colors hover:bg-[#FCF8F3]"
                  >
                    <span className="font-bold text-[#3B2118] tabular-nums truncate">
                      {order.orderNumber}
                    </span>
                    <span className="text-[#3B2118] truncate">
                      {order.customerName}
                    </span>
                    <span className="text-[#8E7766] tabular-nums">
                      {order.createdAtShortDate}
                    </span>
                    <span className="text-[#5A3A2E] tabular-nums">
                      {getOrderItemCount(order)}
                    </span>
                    <span className="font-bold text-[#3B2118] tabular-nums whitespace-nowrap">
                      {formatFCFA(order.total)}
                    </span>
                    <span className="text-[#5A3A2E] truncate">
                      {shortPaymentLabel(order.paymentMethod)}
                    </span>
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-3.5 py-1 text-[11.5px] font-bold whitespace-nowrap ${orderStatusBadgeClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => onViewOrder(order.id)}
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
        )}
      </section>
    </div>
  );
}

interface AdminOrderDetailViewProps {
  order: AdminOrder;
  products: Product[];
  busy: boolean;
  onBack: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onDelete: (orderId: string) => Promise<void>;
}

export function AdminOrderDetailView({
  order,
  products,
  busy,
  onBack,
  onUpdateStatus,
  onDelete,
}: AdminOrderDetailViewProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const productByName = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) {
      map.set(p.name.trim().toLowerCase(), p);
    }
    return map;
  }, [products]);

  const timelineIdx = getTimelineIndex(order.status);

  const primaryAction: { label: string; nextStatus: OrderStatus } | null = (() => {
    switch (order.status) {
      case 'En attente':
      case 'En préparation':
        return { label: 'Marquer comme payée', nextStatus: 'Payée' };
      case 'Payée':
        return { label: 'Passer en livraison', nextStatus: 'En livraison' };
      case 'En livraison':
        return { label: 'Marquer comme livrée', nextStatus: 'Livrée' };
      case 'Annulée':
        return { label: 'Réactiver la commande', nextStatus: 'En attente' };
      default:
        return null;
    }
  })();

  const paymentBadge = (() => {
    if (order.status === 'Annulée') {
      return { label: 'Annulée', className: 'bg-[#F4DFDC] text-[#7D2F27]' };
    }
    if (
      order.status === 'Payée' ||
      order.status === 'En livraison' ||
      order.status === 'Livrée'
    ) {
      return { label: 'Payée', className: 'bg-[#DFF0DC] text-[#285E2A]' };
    }
    return { label: 'À payer', className: 'bg-[#F2E7D3] text-[#7D5B26]' };
  })();

  return (
    <div className="space-y-5">
      {/* Breadcrumb matching image_7429b5d1.png */}
      <nav
        aria-label="Fil d’Ariane"
        className="flex items-center gap-2 text-[13px] text-[#8E7766]"
      >
        <button
          type="button"
          onClick={onBack}
          className="font-medium hover:text-[#3B2118] transition-colors"
        >
          Commandes
        </button>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#5A3A2E]">{order.orderNumber}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Articles + Suivi de la commande */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6 sm:p-8">
            <h2 className="font-serif text-[21px] sm:text-[22px] font-bold text-[#3B2118]">
              Articles
            </h2>

            <div className="mt-5 divide-y divide-[#EFE4D6]">
              {order.items.map((item, idx) => {
                const matched = productByName.get(item.name.trim().toLowerCase());
                return (
                  <div
                    key={`${item.name}-${idx}`}
                    className="flex items-center gap-4 py-4 first:pt-2"
                  >
                    <div className="flex h-[82px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-[#EFE4D6] bg-white">
                      {matched?.image ? (
                        <img
                          src={matched.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Package className="h-6 w-6 text-[#DECBB5]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold text-[#3B2118] leading-snug">
                        {item.name}
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#8E7766]">
                        {matched
                          ? `Taille ${matched.size} · ${matched.condition}`
                          : `Quantité : ${item.quantity}`}
                        {matched && item.quantity > 1
                          ? ` · Qté ${item.quantity}`
                          : ''}
                      </p>
                    </div>

                    <span className="text-[15px] font-bold tabular-nums text-[#3B2118] whitespace-nowrap shrink-0">
                      {formatFCFA(item.price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-2 border-t border-[#EFE4D6] pt-4 space-y-2.5 text-[14px]">
              <div className="flex items-center justify-between text-[#5A3A2E]">
                <span>Sous-total</span>
                <span className="font-medium tabular-nums">
                  {formatFCFA(order.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#5A3A2E]">
                <span>Livraison ({order.zone})</span>
                <span className="font-medium tabular-nums">
                  {formatFCFA(order.deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#EFE4D6] pt-3.5 text-[17px] font-bold text-[#3B2118]">
                <span>Total</span>
                <span className="tabular-nums">{formatFCFA(order.total)}</span>
              </div>
            </div>
          </section>

          {/* Suivi de la commande timeline matching image_7429b5d1.png */}
          <section className="rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6 sm:p-8">
            <h2 className="font-serif text-[21px] sm:text-[22px] font-bold text-[#3B2118]">
              Suivi de la commande
            </h2>

            {order.status === 'Annulée' && (
              <p className="mt-4 rounded-[12px] border border-[#E5B8B2] bg-[#FCF2F0] px-4 py-2.5 text-[13px] font-medium text-[#7D2F27]">
                Cette commande a été annulée.
              </p>
            )}

            <div className="mt-8 px-2 sm:px-6 pb-1">
              <div className="relative flex items-start justify-between">
                {/* Base connecting track */}
                <div
                  aria-hidden="true"
                  className="absolute left-[14px] right-[14px] top-[11px] h-[3px] rounded-full bg-[#E8D5C0]"
                />
                {/* Gold active progress fill */}
                {timelineIdx > 0 && (
                  <div
                    aria-hidden="true"
                    style={{
                      width: `calc(${(timelineIdx / (TIMELINE_STEPS.length - 1)) * 100}% - ${
                        timelineIdx === TIMELINE_STEPS.length - 1 ? 28 : 14
                      }px)`,
                    }}
                    className="absolute left-[14px] top-[11px] h-[3px] rounded-full bg-[#C49A55] transition-all duration-300"
                  />
                )}

                {TIMELINE_STEPS.map((stepStatus, idx) => {
                  const reached = timelineIdx >= idx;
                  return (
                    <button
                      key={stepStatus}
                      type="button"
                      disabled={busy}
                      onClick={() => onUpdateStatus(order.id, stepStatus)}
                      title={`Passer au statut : ${stepStatus}`}
                      className="relative z-10 flex flex-col items-center gap-3 group disabled:opacity-70"
                    >
                      <span
                        className={`h-[24px] w-[24px] rounded-full transition-all ${
                          reached
                            ? 'bg-[#C49A55] ring-4 ring-[#C49A55]/15'
                            : 'bg-[#E8D5C0] group-hover:bg-[#C49A55]/60'
                        }`}
                      />
                      <span
                        className={`text-[12.5px] whitespace-nowrap ${
                          reached
                            ? 'font-bold text-[#3B2118]'
                            : 'font-medium text-[#8E7766]'
                        }`}
                      >
                        {stepStatus}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right column: Client + Paiement + Actions */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6">
            <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
              Client
            </h2>

            <div className="mt-4 flex items-center gap-3.5">
              <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#C49A55] font-serif text-[15px] font-bold text-[#3B2118]">
                {getInitials(order.customerName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold text-[#3B2118]">
                  {order.customerName}
                </p>
                <p className="mt-0.5 text-[13px] tabular-nums text-[#8E7766]">
                  {order.phone}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#EFE4D6]">
              <p className="text-[12.5px] text-[#8E7766]">Adresse de livraison</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#3B2118]">
                {order.zone} — {order.address}
              </p>
            </div>
          </section>

          <section className="rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6">
            <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
              Paiement
            </h2>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-[14.5px] font-bold text-[#3B2118]">
                {order.paymentMethod}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[11.5px] font-bold whitespace-nowrap ${paymentBadge.className}`}
              >
                {paymentBadge.label}
              </span>
            </div>

            <p className="mt-2.5 text-[12.5px] text-[#8E7766]">
              Livraison estimée :{' '}
              {order.zone === 'Dakar' ? '24 à 48 h' : '48 à 72 h'}
            </p>
          </section>

          <div className="space-y-3">
            {primaryAction && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onUpdateStatus(order.id, primaryAction.nextStatus)}
                className="h-[50px] w-full rounded-[14px] bg-[#C49A55] px-6 text-[14.5px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945] disabled:opacity-60"
              >
                {primaryAction.label}
              </button>
            )}

            {order.status !== 'Annulée' && order.status !== 'Livrée' && (
              confirmCancel ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      await onUpdateStatus(order.id, 'Annulée');
                      setConfirmCancel(false);
                    }}
                    className="h-[48px] flex-1 rounded-[14px] bg-[#7D2F27] px-4 text-[13.5px] font-bold text-[#FFFDF9]"
                  >
                    Confirmer l’annulation
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(false)}
                    className="h-[48px] rounded-[14px] border border-[#DECBB5] px-4 text-[13px] font-medium text-[#5A3A2E]"
                  >
                    Non
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmCancel(true)}
                  className="h-[50px] w-full rounded-[14px] border border-[#3B2118]/75 bg-transparent px-6 text-[14.5px] font-semibold text-[#3B2118] transition-colors hover:bg-[#EFE4D6]/60 disabled:opacity-60"
                >
                  Annuler la commande
                </button>
              )
            )}

            <div className="pt-1 text-center">
              {confirmDelete ? (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDelete(order.id)}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-[10px] bg-[#7D2F27] px-3.5 text-[12px] font-bold text-[#FFFDF9]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Confirmer la suppression
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-[12px] font-medium text-[#8E7766] hover:text-[#3B2118]"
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
                  Supprimer la commande
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
