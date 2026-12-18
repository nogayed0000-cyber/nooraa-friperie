import { FormEvent, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { CartItem, OrderRecord, formatFCFA } from '../data/catalog';
import { CustomerAccount } from './AccountPage';

export type DeliveryZone = 'Dakar' | 'Hors Dakar';
export type PaymentMethod = 'Wave' | 'Orange Money' | 'Paiement à la livraison';

interface PaymentPageProps {
  items: CartItem[];
  customerAccount: CustomerAccount | null;
  nextOrderNumber: string;
  onBack: () => void;
  onGoHome: () => void;
  onGoAccount: () => void;
  onGoCatalogue: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
  onNotify: (message: string) => void;
}

const DELIVERY_OPTIONS: {
  zone: DeliveryZone;
  eta: string;
  shortEta: string;
  fee: number;
}[] = [
  { zone: 'Dakar', eta: 'Livraison sous 24 à 48 h', shortEta: '24 à 48 h', fee: 1500 },
  { zone: 'Hors Dakar', eta: 'Livraison sous 3 à 5 jours', shortEta: '3 à 5 jours', fee: 3000 },
];

function WaveLogo() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="9" fill="#1DC4FF" />
      {/* Waving penguin silhouette */}
      <path
        d="M20.6 9.5c-2.6 0-4.4 2-4.6 4.8l-.2 3.1-2.1-2c-.7-.7-1.8-.6-2.4.1-.6.7-.5 1.8.2 2.4l3.5 3.3c.1 2.2.7 5.2 1.8 6.8.9 1.3 2.3 2 3.8 2s2.9-.7 3.8-2c1.2-1.7 1.7-5 1.8-7.4l-.1-6.3c-.2-2.8-2-4.8-5.5-4.8Z"
        fill="#0A0D12"
      />
      <ellipse cx="20.7" cy="23.5" rx="3.4" ry="5.1" fill="#FFFFFF" />
      <circle cx="19.1" cy="14.2" r="0.95" fill="#FFFFFF" />
      <circle cx="22.1" cy="14.2" r="0.95" fill="#FFFFFF" />
      <path d="M18.9 15.8L20.7 17.3L22.5 15.8H18.9Z" fill="#FF7A00" />
      <ellipse cx="18.3" cy="29.9" rx="2" ry="1.1" fill="#FF7A00" />
      <ellipse cx="23.1" cy="29.9" rx="2" ry="1.1" fill="#FF7A00" />
    </svg>
  );
}

function OrangeMoneyLogo() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="6" fill="#0B1117" />
      {/* White up-right arrow */}
      <path
        d="M11.2 11.4H18.6V18.8"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 21.5L18.4 11.6"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Orange down-left arrow */}
      <path
        d="M28.8 21.6H21.4V14.2"
        stroke="#FF6B00"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31.5 11.5L21.6 21.4"
        stroke="#FF6B00"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <text
        x="20"
        y="31.5"
        textAnchor="middle"
        fill="#FF6B00"
        fontSize="5.2"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.1"
      >
        Orange Money
      </text>
    </svg>
  );
}

function RadioIndicator({ selected }: { selected: boolean }) {
  return (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.7px] transition-colors ${
        selected ? 'border-[#8D6830]' : 'border-[#3B2118]/75'
      }`}
      aria-hidden="true"
    >
      {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#8D6830]" />}
    </span>
  );
}

export function PaymentPage({
  items,
  customerAccount,
  nextOrderNumber,
  onBack,
  onGoHome,
  onGoAccount,
  onGoCatalogue,
  onOrderConfirmed,
  onNotify,
}: PaymentPageProps) {
  const [zone, setZone] = useState<DeliveryZone>('Dakar');
  const [address, setAddress] = useState(customerAccount?.address ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Wave');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [confirmedZone, setConfirmedZone] = useState<DeliveryZone>('Dakar');

  const selectedDelivery =
    DELIVERY_OPTIONS.find((opt) => opt.zone === zone) ?? DELIVERY_OPTIONS[0];
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const total = subtotal + selectedDelivery.fee;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Veuillez renseigner votre adresse de livraison (quartier, rue, point de repère).');
      return;
    }

    const order: OrderRecord = {
      id: nextOrderNumber,
      date: new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      customerName: customerAccount?.fullName ?? 'Client Noor Friperie',
      phone: customerAccount?.phone ?? '+221 77 000 00 00',
      address: `${address.trim()} (${zone})`,
      paymentMethod,
      items: items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      })),
      subtotal,
      deliveryFee: selectedDelivery.fee,
      total,
    };

    setError('');
    setConfirmedZone(zone);
    setConfirmedOrder(order);
    onOrderConfirmed(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShareWhatsApp = async (order: OrderRecord) => {
    const lines = [
      `Ma commande Noor Friperie n° ${order.id}`,
      ...order.items.map((item) => `- ${item.name} : ${formatFCFA(item.price * item.quantity)}`),
      `- Livraison (${confirmedZone}) : ${formatFCFA(order.deliveryFee)}`,
      `Total : ${formatFCFA(order.total)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      onNotify('Récapitulatif copié — prêt à coller sur WhatsApp');
    } catch {
      onNotify(`Commande ${order.id} prête à partager sur WhatsApp`);
    }
  };

  if (confirmedOrder) {
    const deliveryMeta =
      DELIVERY_OPTIONS.find((opt) => opt.zone === confirmedZone) ?? DELIVERY_OPTIONS[0];
    const totalLabel =
      confirmedOrder.paymentMethod === 'Paiement à la livraison'
        ? 'Total à payer'
        : 'Total payé';

    return (
      <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-6 pb-16 sm:pt-12 sm:pb-24">
        <div className="mx-auto max-w-[440px] flex flex-col items-center">
          {/* Gold check circle matching reference */}
          <div
            className="flex h-[84px] w-[84px] sm:h-[92px] sm:w-[92px] items-center justify-center rounded-full bg-[#C49A55]"
            aria-hidden="true"
          >
            <Check className="h-10 w-10 sm:h-11 sm:w-11 text-[#3B2118]" strokeWidth={3} />
          </div>

          <h1 className="mt-5 font-serif text-[30px] sm:text-[34px] font-bold leading-tight text-[#3B2118] text-center">
            Commande confirmée
          </h1>
          <p className="mt-1.5 text-[14px] text-[#8E7766] text-center">
            Merci pour votre achat !
          </p>

          {/* Receipt summary card */}
          <div className="mt-6 w-full rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-5 sm:px-6 sm:py-6">
            <h2 className="font-sans text-[15.5px] font-bold text-[#3B2118]">
              Commande n° {confirmedOrder.id}
            </h2>

            <ul className="mt-4 space-y-2.5 text-[14px]">
              {confirmedOrder.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-4 text-[#3B2118]"
                >
                  <span className="truncate">{item.name}</span>
                  <span className="tabular-nums font-medium shrink-0">
                    {formatFCFA(item.price * item.quantity)}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 text-[#3B2118]">
                <span>Livraison ({confirmedZone})</span>
                <span className="tabular-nums font-medium shrink-0">
                  {formatFCFA(confirmedOrder.deliveryFee)}
                </span>
              </li>
            </ul>

            <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#DECBB5] pt-3.5">
              <span className="text-[15.5px] font-bold text-[#3B2118]">
                {totalLabel}
              </span>
              <span className="text-[16.5px] font-bold tabular-nums text-[#3B2118]">
                {formatFCFA(confirmedOrder.total)}
              </span>
            </div>

            <p className="mt-2.5 text-[11.5px] text-[#8E7766]">
              Livraison estimée : {deliveryMeta.shortEta}
            </p>
          </div>

          {/* 3 stacked action buttons matching reference */}
          <div className="mt-6 w-full flex flex-col gap-3">
            <button
              type="button"
              onClick={onGoAccount}
              className="w-full rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold leading-none text-[#3B2118] transition-colors hover:bg-[#B38945]"
            >
              Suivre ma commande
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="w-full rounded-[14px] border border-[#3B2118]/75 bg-[#FCF8F3] px-6 py-4 text-[15px] font-medium leading-none text-[#3B2118] transition-colors hover:bg-[#EFE4D6]/60"
            >
              Retour à l’accueil
            </button>
            <button
              type="button"
              onClick={() => handleShareWhatsApp(confirmedOrder)}
              className="w-full rounded-[14px] border border-[#3B2118]/75 bg-[#FCF8F3] px-6 py-4 text-[15px] font-medium leading-none text-[#3B2118] transition-colors hover:bg-[#EFE4D6]/60"
            >
              Partager sur WhatsApp
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-6 pb-16 sm:pt-10 sm:pb-24">
        <div className="mx-auto max-w-[460px] rounded-[24px] border border-[#DECBB5] bg-[#FCF8F3] px-6 py-12 text-center">
          <h1 className="font-serif text-2xl font-bold text-[#3B2118]">
            Votre panier est vide
          </h1>
          <p className="mt-2 text-sm text-[#5A3A2E]">
            Ajoutez une pièce depuis le catalogue avant de passer au paiement.
          </p>
          <button
            type="button"
            onClick={onGoCatalogue}
            className="mt-6 rounded-[14px] bg-[#C49A55] px-6 py-3.5 text-sm font-bold text-[#3B2118] transition-colors hover:bg-[#B38945]"
          >
            Découvrir le catalogue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-14 sm:pt-4 sm:pb-20">
      <button
        type="button"
        onClick={onBack}
        aria-label="Retour"
        className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#5A3A2E] hover:text-[#3B2118] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
        Retour
      </button>

      <h1 className="font-serif text-[30px] sm:text-[36px] font-bold leading-tight text-[#3B2118]">
        Paiement
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_380px] lg:gap-10 items-start"
        noValidate
      >
        {/* Left column: Livraison, Adresse, Mode de paiement */}
        <div className="space-y-6">
          {/* Livraison */}
          <section aria-labelledby="delivery-heading">
            <h2
              id="delivery-heading"
              className="font-serif text-[20px] sm:text-[22px] font-bold text-[#3B2118]"
            >
              Livraison
            </h2>
            <div className="mt-3 space-y-3">
              {DELIVERY_OPTIONS.map((option) => {
                const isSelected = zone === option.zone;
                return (
                  <button
                    key={option.zone}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setZone(option.zone)}
                    className={`flex w-full items-center justify-between gap-4 rounded-[16px] border px-4 sm:px-5 py-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[1.8px] border-[#C49A55] bg-[#FFFDF9]'
                        : 'border-[#DECBB5] bg-[#FCF8F3] hover:border-[#C49A55]/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <RadioIndicator selected={isSelected} />
                      <div>
                        <p className="text-[14.5px] font-bold leading-snug text-[#3B2118]">
                          {option.zone}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#8E7766]">
                          {option.eta}
                        </p>
                      </div>
                    </div>
                    <span className="text-[14px] sm:text-[14.5px] font-bold tabular-nums text-[#3B2118] whitespace-nowrap shrink-0">
                      {formatFCFA(option.fee)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Adresse de livraison */}
          <div>
            <label
              htmlFor="payment-address"
              className="block text-[14px] font-bold text-[#3B2118] mb-2"
            >
              Adresse de livraison
            </label>
            <input
              id="payment-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Quartier, rue, point de repère"
              autoComplete="street-address"
              className="h-[52px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/85 focus:border-[#C49A55] focus:outline-none"
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-[#9A2A1E]" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Mode de paiement */}
          <section aria-labelledby="payment-method-heading">
            <h2
              id="payment-method-heading"
              className="font-serif text-[20px] sm:text-[22px] font-bold text-[#3B2118]"
            >
              Mode de paiement
            </h2>

            <div className="mt-3 space-y-3">
              {/* Wave */}
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'Wave'}
                onClick={() => setPaymentMethod('Wave')}
                className={`flex w-full items-center justify-between gap-4 rounded-[16px] border px-4 sm:px-5 py-3.5 text-left transition-colors ${
                  paymentMethod === 'Wave'
                    ? 'border-[1.8px] border-[#C49A55] bg-[#FFFDF9]'
                    : 'border-[#DECBB5] bg-[#FCF8F3] hover:border-[#C49A55]/70'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <RadioIndicator selected={paymentMethod === 'Wave'} />
                  <span className="text-[14.5px] font-bold text-[#3B2118]">
                    Wave
                  </span>
                </div>
                <WaveLogo />
              </button>

              {/* Orange Money */}
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'Orange Money'}
                onClick={() => setPaymentMethod('Orange Money')}
                className={`flex w-full items-center justify-between gap-4 rounded-[16px] border px-4 sm:px-5 py-3.5 text-left transition-colors ${
                  paymentMethod === 'Orange Money'
                    ? 'border-[1.8px] border-[#C49A55] bg-[#FFFDF9]'
                    : 'border-[#DECBB5] bg-[#FCF8F3] hover:border-[#C49A55]/70'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <RadioIndicator selected={paymentMethod === 'Orange Money'} />
                  <span className="text-[14.5px] font-bold text-[#3B2118]">
                    Orange Money
                  </span>
                </div>
                <OrangeMoneyLogo />
              </button>

              {/* Paiement à la livraison */}
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'Paiement à la livraison'}
                onClick={() => setPaymentMethod('Paiement à la livraison')}
                className={`flex w-full items-center justify-between gap-4 rounded-[16px] border px-4 sm:px-5 py-4 text-left transition-colors ${
                  paymentMethod === 'Paiement à la livraison'
                    ? 'border-[1.8px] border-[#C49A55] bg-[#FFFDF9]'
                    : 'border-[#DECBB5] bg-[#FCF8F3] hover:border-[#C49A55]/70'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <RadioIndicator
                    selected={paymentMethod === 'Paiement à la livraison'}
                  />
                  <span className="text-[14.5px] font-bold text-[#3B2118]">
                    Paiement à la livraison
                  </span>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Right column: Votre commande summary */}
        <aside className="mt-7 lg:mt-0 lg:sticky lg:top-24 rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-6 sm:px-6">
          <h2 className="font-serif text-[20px] font-bold text-[#3B2118]">
            Votre commande
          </h2>

          <ul className="mt-4 space-y-2.5 text-[14px]">
            {items.map(({ product, quantity }) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-4 text-[#3B2118]"
              >
                <span className="truncate">{product.name}</span>
                <span className="tabular-nums font-medium shrink-0">
                  {formatFCFA(product.price * quantity)}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-4 text-[#5A3A2E]">
              <span>Livraison ({zone})</span>
              <span className="tabular-nums font-medium shrink-0">
                {formatFCFA(selectedDelivery.fee)}
              </span>
            </li>
          </ul>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#DECBB5] pt-4">
            <span className="text-[15.5px] font-bold text-[#3B2118]">
              Total à payer
            </span>
            <span className="text-[17px] font-bold tabular-nums text-[#3B2118]">
              {formatFCFA(total)}
            </span>
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold leading-none text-[#3B2118] transition-colors hover:bg-[#B38945]"
          >
            {paymentMethod === 'Paiement à la livraison'
              ? `Confirmer ${formatFCFA(total)}`
              : `Payer ${formatFCFA(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
