import { FormEvent, useEffect, useState } from 'react';
import { X, Trash2, CheckCircle2, ArrowLeft, ShoppingBag } from 'lucide-react';
import {
  CartItem,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  OrderRecord,
  formatFCFA,
} from '../data/catalog';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  initialStep?: 'cart' | 'checkout';
  customerAccount?: { fullName: string; phone: string } | null;
  onRequireAccount?: () => void;
  onProceedToPayment?: () => void;
  onClose: () => void;
  onRemoveItem: (productId: string) => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

type PaymentMethod = 'Paiement à la livraison' | 'Wave' | 'Orange Money';

export function CartDrawer({
  open,
  items,
  initialStep = 'cart',
  customerAccount = null,
  onRequireAccount,
  onProceedToPayment,
  onClose,
  onRemoveItem,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>(initialStep);
  const [customerName, setCustomerName] = useState(customerAccount?.fullName ?? '');
  const [phone, setPhone] = useState(customerAccount?.phone ?? '');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Paiement à la livraison');
  const [error, setError] = useState('');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setError('');
      if (customerAccount) {
        setCustomerName(customerAccount.fullName);
        setPhone(customerAccount.phone);
      }
    }
  }, [open, initialStep, customerAccount]);

  if (!open) return null;

  const currentStep =
    step === 'confirmed'
      ? 'confirmed'
      : items.length === 0
        ? 'cart'
        : step;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const handleClose = () => {
    setStep('cart');
    setError('');
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('Veuillez renseigner votre nom, téléphone et adresse de livraison.');
      return;
    }

    const orderNumber = `NF-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: OrderRecord = {
      id: orderNumber,
      date: new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
      items: items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
      subtotal,
      deliveryFee,
      total,
    };

    setError('');
    setLastOrder(newOrder);
    setStep('confirmed');
    setCustomerName('');
    setPhone('');
    setAddress('');
    onOrderConfirmed(newOrder);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3B2118]/50"
      role="dialog"
      aria-modal="true"
      aria-label="Panier et commande"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#F8F1E8] text-[#3B2118] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DECBB5] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {currentStep === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Retour au panier"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#E8D5C0] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-serif text-xl font-bold text-[#3B2118]">
              {currentStep === 'cart'
                ? 'Votre panier'
                : currentStep === 'checkout'
                  ? 'Finaliser la commande'
                  : 'Commande confirmée'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer le panier"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#E8D5C0] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {currentStep === 'confirmed' && lastOrder ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#C49A55]" />
              <h3 className="mt-4 font-serif text-2xl font-bold text-[#3B2118]">
                Merci {lastOrder.customerName}
              </h3>
              <p className="mt-2 text-sm text-[#5A3A2E]">
                Votre commande <strong className="text-[#3B2118]">{lastOrder.id}</strong> est
                enregistrée. Notre livreur vous appellera au{' '}
                <strong className="text-[#3B2118]">{lastOrder.phone}</strong>.
              </p>

              <div className="mt-6 rounded-[18px] bg-[#E8D5C0]/60 p-4 text-left text-sm">
                <p className="font-semibold text-[#3B2118]">Récapitulatif</p>
                <ul className="mt-2.5 space-y-1.5 border-b border-[#DECBB5] pb-3">
                  {lastOrder.items.map((item) => (
                    <li key={item.name} className="flex justify-between gap-4">
                      <span>{item.name}</span>
                      <span className="font-medium tabular-nums shrink-0">
                        {formatFCFA(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[#5A3A2E]">
                    <span>Livraison</span>
                    <span className="tabular-nums">
                      {lastOrder.deliveryFee === 0
                        ? 'Offerte'
                        : formatFCFA(lastOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-[#3B2118] pt-1">
                    <span>Total ({lastOrder.paymentMethod})</span>
                    <span className="tabular-nums">{formatFCFA(lastOrder.total)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="mt-6 w-full rounded-[14px] bg-[#C49A55] px-5 py-3.5 text-sm font-bold text-[#3B2118] hover:bg-[#B38945] transition-colors"
              >
                Continuer mes achats
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-10 w-10 text-[#C49A55]" strokeWidth={1.6} />
              <p className="mt-4 font-serif text-xl font-bold text-[#3B2118]">
                Votre panier est vide
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#5A3A2E]">
                Découvrez nos pièces uniques sélectionnées avec soin.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 rounded-[14px] bg-[#C49A55] px-6 py-3 text-sm font-bold text-[#3B2118] hover:bg-[#B38945] transition-colors"
              >
                Voir la collection
              </button>
            </div>
          ) : currentStep === 'cart' ? (
            <div className="space-y-4">
              {items.map(({ product, selectedSize }) => (
                <div
                  key={product.id}
                  className="flex gap-4 border-b border-[#DECBB5] pb-4"
                >
                  <div className="h-24 w-[68px] shrink-0 overflow-hidden rounded-[12px] bg-[#E8D5C0]/60">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold leading-snug text-[#3B2118]">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Retirer ${product.name}`}
                          className="text-[#5A3A2E]/70 hover:text-[#3B2118] p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A3A2E]">
                        Taille {selectedSize ?? product.size}
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        Pièce unique
                      </p>
                    </div>
                    <p className="text-sm font-bold tabular-nums text-[#3B2118]">
                      {formatFCFA(product.price)}
                    </p>
                  </div>
                </div>
              ))}

              <p className="text-xs text-[#5A3A2E] pt-1">
                {deliveryFee === 0
                  ? 'Bonne nouvelle : la livraison vous est offerte.'
                  : `Livraison offerte dès ${formatFCFA(FREE_DELIVERY_THRESHOLD)} (il manque ${formatFCFA(FREE_DELIVERY_THRESHOLD - subtotal)}).`}
              </p>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#3B2118] mb-1.5"
                >
                  Nom complet
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Aminata Diallo"
                  className="w-full rounded-[12px] border border-[#DECBB5] bg-[#FCF8F3] px-3.5 py-2.5 text-sm text-[#3B2118] placeholder:text-[#5A3A2E]/50 focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-[#3B2118] mb-1.5"
                >
                  Téléphone (WhatsApp)
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex. 77 123 45 67"
                  className="w-full rounded-[12px] border border-[#DECBB5] bg-[#FCF8F3] px-3.5 py-2.5 text-sm text-[#3B2118] placeholder:text-[#5A3A2E]/50 focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#3B2118] mb-1.5"
                >
                  Adresse / Quartier
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex. Mermoz, près de la pharmacie"
                  className="w-full rounded-[12px] border border-[#DECBB5] bg-[#FCF8F3] px-3.5 py-2.5 text-sm text-[#3B2118] placeholder:text-[#5A3A2E]/50 focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              <fieldset>
                <legend className="block text-xs font-semibold text-[#3B2118] mb-2">
                  Mode de paiement
                </legend>
                <div className="space-y-2">
                  {(['Paiement à la livraison', 'Wave', 'Orange Money'] as PaymentMethod[]).map(
                    (method) => (
                      <label
                        key={method}
                        className={`flex items-center justify-between rounded-[12px] border px-3.5 py-2.5 text-sm transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-[#C49A55] bg-[#E8D5C0]/60 font-semibold text-[#3B2118]'
                            : 'border-[#DECBB5] bg-[#FCF8F3] text-[#5A3A2E]'
                        }`}
                      >
                        <span>{method}</span>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="accent-[#3B2118]"
                        />
                      </label>
                    )
                  )}
                </div>
              </fieldset>

              {error && (
                <p className="text-xs font-medium text-[#9A2A1E]" role="alert">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {currentStep !== 'confirmed' && items.length > 0 && (
          <div className="border-t border-[#DECBB5] bg-[#FCF8F3] px-6 py-4 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5A3A2E]">
                <span>Sous-total</span>
                <span className="tabular-nums">{formatFCFA(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5A3A2E]">
                <span>Livraison</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Offerte' : formatFCFA(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#3B2118] pt-1">
                <span>Total</span>
                <span className="tabular-nums">{formatFCFA(total)}</span>
              </div>
            </div>

            {currentStep === 'cart' ? (
              <button
                type="button"
                onClick={() => {
                  if (!customerAccount && onRequireAccount) {
                    onRequireAccount();
                    return;
                  }
                  if (onProceedToPayment) {
                    onProceedToPayment();
                    return;
                  }
                  setStep('checkout');
                }}
                className="w-full rounded-[14px] bg-[#C49A55] px-5 py-3.5 text-sm font-bold text-[#3B2118] hover:bg-[#B38945] transition-colors"
              >
                Commander maintenant
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full rounded-[14px] bg-[#C49A55] px-5 py-3.5 text-sm font-bold text-[#3B2118] hover:bg-[#B38945] transition-colors"
              >
                Confirmer · {formatFCFA(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
