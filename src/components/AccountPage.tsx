import { FormEvent, useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { OrderRecord, formatFCFA } from '../data/catalog';

export interface CustomerAccount {
  fullName: string;
  phone: string;
  address?: string;
}

type AccountSubView = 'dashboard' | 'orders' | 'info' | 'address';

interface AccountPageProps {
  account: CustomerAccount | null;
  orders: OrderRecord[];
  fromCheckout: boolean;
  onSaveAccount: (account: CustomerAccount) => void;
  onLogout: () => void;
  onGoFavorites: () => void;
  onGoCatalogue: () => void;
}

function formatSenegalPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 9);
  const parts = [
    digits.slice(0, 2),
    digits.slice(2, 5),
    digits.slice(5, 7),
    digits.slice(7, 9),
  ].filter(Boolean);
  return parts.join(' ');
}

function getInitials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'NF';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function AccountPage({
  account,
  orders,
  fromCheckout,
  onSaveAccount,
  onLogout,
  onGoFavorites,
  onGoCatalogue,
}: AccountPageProps) {
  const [subView, setSubView] = useState<AccountSubView>('dashboard');
  const [fullName, setFullName] = useState(account?.fullName ?? '');
  const [phone, setPhone] = useState(
    account ? formatSenegalPhone(account.phone.replace(/^\+221\s*/, '')) : ''
  );
  const [address, setAddress] = useState(account?.address ?? '');
  const [error, setError] = useState('');

  const handleInfoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim();
    const digits = phone.replace(/\D/g, '');

    if (!cleanedName) {
      setError('Veuillez indiquer votre nom et prénom.');
      return;
    }
    if (digits.length < 9) {
      setError('Veuillez indiquer un numéro de téléphone valide (9 chiffres).');
      return;
    }

    setError('');
    onSaveAccount({
      fullName: cleanedName,
      phone: `+221 ${formatSenegalPhone(digits)}`,
      address: account?.address,
    });
    setSubView('dashboard');
  };

  const handleAddressSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!account) return;
    const cleaned = address.trim();
    if (!cleaned) {
      setError('Veuillez renseigner votre adresse de livraison.');
      return;
    }
    setError('');
    onSaveAccount({
      ...account,
      address: cleaned,
    });
    setSubView('dashboard');
  };

  // Sign-up ("Presque terminé !") OR editing personal info
  if (!account || subView === 'info') {
    const isEditing = Boolean(account);
    return (
      <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-4 pb-16 sm:pt-8 sm:pb-24">
        {isEditing && (
          <div className="mx-auto max-w-[440px] mb-3">
            <button
              type="button"
              onClick={() => {
                setError('');
                setSubView('dashboard');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A3A2E] hover:text-[#3B2118] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
              Mon compte
            </button>
          </div>
        )}

        <div className="mx-auto w-full max-w-[440px] rounded-[24px] border border-[#DECBB5] bg-[#FCF8F3] px-6 py-9 sm:px-8 sm:py-10">
          <div className="text-center">
            <h1 className="font-serif text-[30px] sm:text-[34px] font-bold leading-[1.15] text-[#3B2118]">
              {isEditing ? 'Mes informations' : 'Presque terminé !'}
            </h1>
            <p className="mt-2.5 text-[13.5px] sm:text-[14px] leading-[1.5] text-[#5A3A2E]/90">
              {isEditing ? (
                'Mettez à jour votre nom ou votre numéro.'
              ) : (
                <>
                  Créez votre compte pour finaliser votre commande.
                  <br />
                  Seulement 2 informations.
                </>
              )}
            </p>
          </div>

          <form onSubmit={handleInfoSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label
                htmlFor="account-fullname"
                className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
              >
                Nom et prénom
              </label>
              <input
                id="account-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex : Awa Diop"
                autoComplete="name"
                className="h-[52px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/80 focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="account-phone"
                className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
              >
                Numéro de téléphone
              </label>
              <div className="flex h-[52px] w-full items-stretch overflow-hidden rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] focus-within:border-[#C49A55]">
                <span
                  className="inline-flex items-center justify-center rounded-r-[12px] bg-[#E8D5C0] px-4 text-[14px] font-bold tabular-nums text-[#3B2118] select-none shrink-0"
                  aria-hidden="true"
                >
                  +221
                </span>
                <input
                  id="account-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(formatSenegalPhone(e.target.value))}
                  placeholder="77 000 00 00"
                  autoComplete="tel-national"
                  className="flex-1 min-w-0 bg-transparent px-4 text-[14.5px] tabular-nums text-[#3B2118] placeholder:text-[#8E7766]/80 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-[#9A2A1E]" role="alert">
                {error}
              </p>
            )}

            <p className="text-[11.5px] leading-relaxed text-[#8E7766]">
              Nous utilisons votre numéro pour confirmer votre commande.
            </p>

            <button
              type="submit"
              className="w-full rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold leading-none text-[#3B2118] transition-colors hover:bg-[#B38945]"
            >
              {isEditing ? 'Enregistrer' : fromCheckout ? 'Continuer' : 'Continuer'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Orders history subview
  if (subView === 'orders') {
    return (
      <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-16 sm:pt-4 sm:pb-24">
        <div className="mx-auto max-w-[540px]">
          <button
            type="button"
            onClick={() => setSubView('dashboard')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A3A2E] hover:text-[#3B2118] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            Mon compte
          </button>

          <h1 className="mt-2 font-serif text-[28px] sm:text-[34px] font-bold leading-tight text-[#3B2118]">
            Mes commandes
          </h1>

          {orders.length === 0 ? (
            <div className="mt-5 rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-6 py-10 text-center">
              <p className="font-serif text-xl font-bold text-[#3B2118]">
                Aucune commande pour le moment
              </p>
              <p className="mt-1.5 text-sm text-[#8E7766]">
                Découvrez nos pièces uniques et commandez en un clic.
              </p>
              <button
                type="button"
                onClick={onGoCatalogue}
                className="mt-5 rounded-[14px] bg-[#C49A55] px-6 py-3.5 text-sm font-bold text-[#3B2118] transition-colors hover:bg-[#B38945]"
              >
                Voir le catalogue
              </button>
            </div>
          ) : (
            <ul className="mt-5 space-y-3.5">
              {orders.map((order) => {
                const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <li
                    key={order.id}
                    className="rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12px] text-[#8E7766]">{order.date}</span>
                      <span className="rounded-full bg-[#EFE2D2] px-3.5 py-1 text-[11.5px] font-bold text-[#3B2118]">
                        En livraison
                      </span>
                    </div>
                    <p className="mt-1.5 text-[15.5px] font-bold text-[#3B2118]">
                      Commande n° {order.id}
                    </p>
                    <p className="mt-1 text-[13px] text-[#5A3A2E]">
                      {order.items.map((item) => item.name).join(', ')}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#DECBB5] pt-3 text-[13.5px]">
                      <span className="text-[#8E7766]">
                        {count} article{count > 1 ? 's' : ''}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {order.paymentMethod}
                      </span>
                      <span className="font-bold tabular-nums text-[#3B2118]">
                        {formatFCFA(order.total)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // Delivery address subview
  if (subView === 'address') {
    return (
      <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-16 sm:pt-4 sm:pb-24">
        <div className="mx-auto max-w-[440px]">
          <button
            type="button"
            onClick={() => {
              setError('');
              setSubView('dashboard');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A3A2E] hover:text-[#3B2118] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            Mon compte
          </button>

          <div className="mt-3 rounded-[24px] border border-[#DECBB5] bg-[#FCF8F3] px-6 py-8 sm:px-8">
            <h1 className="font-serif text-[26px] sm:text-[30px] font-bold leading-tight text-[#3B2118]">
              Adresse de livraison
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#8E7766]">
              Elle sera pré-remplie lors de vos prochaines commandes.
            </p>

            <form onSubmit={handleAddressSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="saved-address"
                  className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
                >
                  Quartier, rue, point de repère
                </label>
                <textarea
                  id="saved-address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex : Mermoz, près de la pharmacie"
                  className="w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 py-3 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/80 focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#9A2A1E]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold leading-none text-[#3B2118] transition-colors hover:bg-[#B38945]"
              >
                Enregistrer l’adresse
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Signed-in Mon compte dashboard matching compte_client_35e52673.png
  const latestOrder = orders[0] ?? null;
  const latestItemCount = latestOrder
    ? latestOrder.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-16 sm:pt-4 sm:pb-24">
      <div className="mx-auto max-w-[540px]">
        <h1 className="font-serif text-[30px] sm:text-[36px] font-bold leading-tight text-[#3B2118]">
          Mon compte
        </h1>

        {/* Profile identity card */}
        <div className="mt-4 flex items-center gap-4 rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-5">
          <div
            className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full bg-[#C49A55] font-serif text-[21px] font-bold leading-none text-[#3B2118]"
            aria-hidden="true"
          >
            {getInitials(account.fullName)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-sans text-[17px] font-bold leading-snug text-[#3B2118]">
              {account.fullName}
            </p>
            <p className="mt-0.5 text-[13px] tabular-nums text-[#8E7766]">
              {account.phone}
            </p>
          </div>
        </div>

        {/* Dernière commande card */}
        <div className="mt-4 rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-5">
          {latestOrder ? (
            <button
              type="button"
              onClick={() => setSubView('orders')}
              className="w-full text-left focus-visible:outline-none"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-[12.5px] text-[#8E7766]">
                  Dernière commande
                </span>
                <span className="rounded-full bg-[#EFE2D2] px-3.5 py-1 text-[11.5px] font-bold leading-none text-[#3B2118] whitespace-nowrap shrink-0">
                  En livraison
                </span>
              </div>
              <p className="mt-1.5 text-[15.5px] font-bold text-[#3B2118]">
                Commande n° {latestOrder.id}
              </p>
              <p className="mt-1 text-[13px] tabular-nums text-[#3B2118]/90">
                {latestItemCount} article{latestItemCount > 1 ? 's' : ''}
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                {formatFCFA(latestOrder.total)}
              </p>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[12.5px] text-[#8E7766]">Dernière commande</p>
                <p className="mt-1 text-[14.5px] font-bold text-[#3B2118]">
                  Aucune commande pour le moment
                </p>
              </div>
              <button
                type="button"
                onClick={onGoCatalogue}
                className="rounded-full bg-[#EFE2D2] px-3.5 py-1.5 text-[12px] font-bold text-[#3B2118] hover:bg-[#E8D5C0] transition-colors whitespace-nowrap shrink-0"
              >
                Découvrir
              </button>
            </div>
          )}
        </div>

        {/* 5 navigation rows matching mockup */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() => setSubView('orders')}
            className="flex w-full items-center justify-between gap-4 rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-4 text-left text-[15px] font-medium text-[#3B2118] transition-colors hover:border-[#C49A55]"
          >
            <span>Mes commandes</span>
            <ChevronRight className="h-5 w-5 text-[#8E7766]" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={onGoFavorites}
            className="flex w-full items-center justify-between gap-4 rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-4 text-left text-[15px] font-medium text-[#3B2118] transition-colors hover:border-[#C49A55]"
          >
            <span>Mes favoris</span>
            <ChevronRight className="h-5 w-5 text-[#8E7766]" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => {
              setFullName(account.fullName);
              setPhone(formatSenegalPhone(account.phone.replace(/^\+221\s*/, '')));
              setError('');
              setSubView('info');
            }}
            className="flex w-full items-center justify-between gap-4 rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-4 text-left text-[15px] font-medium text-[#3B2118] transition-colors hover:border-[#C49A55]"
          >
            <span>Mes informations</span>
            <ChevronRight className="h-5 w-5 text-[#8E7766]" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => {
              setAddress(account.address ?? '');
              setError('');
              setSubView('address');
            }}
            className="flex w-full items-center justify-between gap-4 rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-4 text-left text-[15px] font-medium text-[#3B2118] transition-colors hover:border-[#C49A55]"
          >
            <span>Adresse de livraison</span>
            <ChevronRight className="h-5 w-5 text-[#8E7766]" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => {
              setFullName('');
              setPhone('');
              setAddress('');
              setError('');
              setSubView('dashboard');
              onLogout();
            }}
            className="flex w-full items-center justify-between gap-4 rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-4 text-left text-[15px] font-medium text-[#7D2F27] transition-colors hover:border-[#7D2F27]/50"
          >
            <span>Se déconnecter</span>
            <ChevronRight className="h-5 w-5 text-[#8E7766]" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
