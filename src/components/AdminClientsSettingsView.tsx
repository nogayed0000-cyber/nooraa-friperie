import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Mail,
  Search,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { formatFCFA } from '../data/catalog';
import {
  ContactMessageRecord,
  MESSAGE_STATUSES,
  MessageStatus,
} from '../lib/adminService';

export interface DerivedCustomer {
  key: string;
  name: string;
  phone: string;
  zone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
  lastOrderMs: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface AdminClientsViewProps {
  customers: DerivedCustomer[];
  messages: ContactMessageRecord[];
  busy: boolean;
  onUpdateMessageStatus: (messageId: string, status: MessageStatus) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
}

export function AdminClientsView({
  customers,
  messages,
  busy,
  onUpdateMessageStatus,
  onDeleteMessage,
}: AdminClientsViewProps) {
  const [subTab, setSubTab] = useState<'clients' | 'messages'>('clients');
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === 'Nouveau').length,
    [messages]
  );

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.zone.toLowerCase().includes(q)
    );
  }, [customers, query]);

  return (
    <div className="space-y-5">
      {/* Search bar matching image_50e8bc11.png + subtle messages toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {subTab === 'clients' ? (
          <div className="relative w-full sm:max-w-[340px]">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7766]"
              strokeWidth={1.9}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un client"
              className="h-[46px] w-full rounded-full border border-[#DECBB5] bg-[#FFFDF9] pl-11 pr-4 text-[13.5px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
        ) : (
          <div className="text-[13.5px] font-semibold text-[#5A3A2E]">
            Messages reçus depuis la page Contact ({messages.length})
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('clients')}
            className={`inline-flex h-[40px] items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
              subTab === 'clients'
                ? 'border-[#C49A55] bg-[#C49A55] text-[#3B2118]'
                : 'border-[#DECBB5] bg-[#FFFDF9] text-[#5A3A2E] hover:border-[#C49A55]'
            }`}
          >
            <Users className="h-4 w-4" strokeWidth={1.85} />
            Clients
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('messages');
              setConfirmDeleteId(null);
            }}
            className={`inline-flex h-[40px] items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
              subTab === 'messages'
                ? 'border-[#C49A55] bg-[#C49A55] text-[#3B2118]'
                : 'border-[#DECBB5] bg-[#FFFDF9] text-[#5A3A2E] hover:border-[#C49A55]'
            }`}
          >
            <Mail className="h-4 w-4" strokeWidth={1.85} />
            Messages
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#3B2118] px-1.5 py-0.5 text-[10.5px] font-bold leading-none text-[#F8F1E8]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {subTab === 'clients' ? (
        <section className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] overflow-hidden">
          {filteredCustomers.length === 0 ? (
            <div className="px-6 py-14 text-center text-[14px] text-[#8E7766]">
              {customers.length === 0
                ? 'Aucun client enregistré pour le moment. Les clients apparaîtront automatiquement après leur première commande.'
                : 'Aucun client ne correspond à votre recherche.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                {/* Sand header bar matching image_50e8bc11.png */}
                <div className="grid grid-cols-[minmax(220px,1.7fr)_1.2fr_115px_150px_155px] items-center gap-4 bg-[#E8D5C0] px-6 py-3.5 text-[12.5px] font-bold text-[#3B2118]">
                  <span>Client</span>
                  <span>Téléphone</span>
                  <span>Commandes</span>
                  <span>Total dépensé</span>
                  <span>Dernière commande</span>
                </div>

                <div className="divide-y divide-[#EFE4D6]">
                  {filteredCustomers.map((customer) => (
                    <div
                      key={customer.key}
                      className="grid grid-cols-[minmax(220px,1.7fr)_1.2fr_115px_150px_155px] items-center gap-4 px-6 py-4 text-[13.5px] transition-colors hover:bg-[#FCF8F3]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#C49A55] font-serif text-[13px] font-bold text-[#3B2118]">
                          {getInitials(customer.name)}
                        </div>
                        <span className="truncate font-bold text-[#3B2118]">
                          {customer.name}
                        </span>
                      </div>

                      <span className="tabular-nums text-[#5A3A2E] truncate">
                        {customer.phone}
                      </span>
                      <span className="tabular-nums text-[#3B2118] font-medium">
                        {customer.orderCount}
                      </span>
                      <span className="tabular-nums font-bold text-[#3B2118] whitespace-nowrap">
                        {formatFCFA(customer.totalSpent)}
                      </span>
                      <span className="tabular-nums text-[#8E7766]">
                        {customer.lastOrderDate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-3.5">
          {messages.length === 0 ? (
            <div className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] px-6 py-12 text-center text-[14px] text-[#8E7766]">
              Aucun message reçu pour le moment.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-[20px] border border-[#DECBB5] bg-[#FFFDF9] p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-bold text-[#3B2118]">
                        {msg.name}
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          msg.status === 'Nouveau'
                            ? 'bg-[#C49A55]/25 text-[#3B2118]'
                            : 'bg-[#EFE4D6] text-[#5A3A2E]'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-[#8E7766]">
                      {msg.phone} · {msg.createdAtLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Statut du message de ${msg.name}`}
                      value={msg.status}
                      disabled={busy}
                      onChange={(e) =>
                        onUpdateMessageStatus(
                          msg.id,
                          e.target.value as MessageStatus
                        )
                      }
                      className="h-9 rounded-[10px] border border-[#DECBB5] bg-[#FCF8F3] px-2.5 text-[12.5px] font-semibold text-[#3B2118]"
                    >
                      {MESSAGE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {confirmDeleteId === msg.id ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteMessage(msg.id);
                          setConfirmDeleteId(null);
                        }}
                        disabled={busy}
                        className="inline-flex h-9 items-center gap-1 rounded-[10px] bg-[#7D2F27] px-3 text-[12px] font-bold text-[#FFFDF9]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Confirmer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(msg.id)}
                        aria-label="Supprimer le message"
                        className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#DECBB5] text-[#8E7766] hover:border-[#7D2F27] hover:text-[#7D2F27]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 rounded-[12px] bg-[#FCF8F3] px-4 py-3 text-[13.5px] leading-relaxed text-[#3B2118]">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const SETTINGS_STORAGE_KEY = 'noor_store_settings_v1';

interface StoreSettings {
  dakarFee: string;
  horsDakarFee: string;
  dakarDelay: string;
  horsDakarDelay: string;
  waveEnabled: boolean;
  orangeMoneyEnabled: boolean;
  codEnabled: boolean;
  storeName: string;
  phone: string;
  address: string;
  contactEmail: string;
}

const DEFAULT_SETTINGS: StoreSettings = {
  dakarFee: '1 500',
  horsDakarFee: '3 000',
  dakarDelay: '24 à 48 h',
  horsDakarDelay: '3 à 5 jours',
  waveEnabled: true,
  orangeMoneyEnabled: true,
  codEnabled: true,
  storeName: 'Noor Friperie',
  phone: '+221 77 000 00 00',
  address: 'Dakar, Sénégal',
  contactEmail: '',
};

function loadSavedSettings(fallbackEmail: string): StoreSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_SETTINGS, contactEmail: fallbackEmail };
    }
    const parsed = JSON.parse(raw) as Partial<StoreSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      contactEmail: parsed.contactEmail ?? fallbackEmail,
    };
  } catch {
    return { ...DEFAULT_SETTINGS, contactEmail: fallbackEmail };
  }
}

interface AdminSettingsViewProps {
  adminEmail: string;
  busy: boolean;
  onSeedCatalog: () => Promise<void>;
  onBackToStore: () => void;
  onNotify: (message: string) => void;
}

export function AdminSettingsView({
  adminEmail,
  busy,
  onSeedCatalog,
  onBackToStore,
  onNotify,
}: AdminSettingsViewProps) {
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadSavedSettings(adminEmail)
  );

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      onNotify('Paramètres enregistrés');
    } catch {
      onNotify('Impossible d’enregistrer les paramètres.');
    }
  };

  const renderToggle = (
    label: string,
    checked: boolean,
    onChange: (next: boolean) => void
  ) => (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-2 last:pb-1">
      <span className="text-[14.5px] font-bold text-[#3B2118]">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-[28px] w-[50px] shrink-0 items-center rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-[#C49A55]' : 'bg-[#DECBB5]'
        }`}
      >
        <span
          className={`inline-block h-[22px] w-[22px] rounded-full bg-[#FFFDF9] shadow-sm transition-transform ${
            checked ? 'translate-x-[25px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top 2-column row matching image_7601848e.png */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Livraison */}
        <section className="lg:col-span-6 rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6 sm:p-7">
          <h2 className="font-serif text-[21px] font-bold text-[#3B2118]">
            Livraison
          </h2>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-dakar-fee"
                className="block text-[13px] font-bold text-[#3B2118] mb-2"
              >
                Dakar (FCFA)
              </label>
              <input
                id="set-dakar-fee"
                type="text"
                value={settings.dakarFee}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, dakarFee: e.target.value }))
                }
                placeholder="1 500"
                className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] tabular-nums text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-hors-dakar-fee"
                className="block text-[13px] font-bold text-[#3B2118] mb-2"
              >
                Hors Dakar (FCFA)
              </label>
              <input
                id="set-hors-dakar-fee"
                type="text"
                value={settings.horsDakarFee}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, horsDakarFee: e.target.value }))
                }
                placeholder="3 000"
                className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] tabular-nums text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-dakar-delay"
                className="block text-[13px] font-bold text-[#3B2118] mb-2"
              >
                Délai Dakar
              </label>
              <input
                id="set-dakar-delay"
                type="text"
                value={settings.dakarDelay}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, dakarDelay: e.target.value }))
                }
                placeholder="24 à 48 h"
                className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-hors-dakar-delay"
                className="block text-[13px] font-bold text-[#3B2118] mb-2"
              >
                Délai hors Dakar
              </label>
              <input
                id="set-hors-dakar-delay"
                type="text"
                value={settings.horsDakarDelay}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, horsDakarDelay: e.target.value }))
                }
                placeholder="3 à 5 jours"
                className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Modes de paiement */}
        <section className="lg:col-span-6 rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6 sm:p-7">
          <h2 className="font-serif text-[21px] font-bold text-[#3B2118]">
            Modes de paiement
          </h2>

          <div className="mt-4 divide-y divide-[#EFE4D6]">
            {renderToggle('Wave', settings.waveEnabled, (next) =>
              setSettings((s) => ({ ...s, waveEnabled: next }))
            )}
            {renderToggle('Orange Money', settings.orangeMoneyEnabled, (next) =>
              setSettings((s) => ({ ...s, orangeMoneyEnabled: next }))
            )}
            {renderToggle('Paiement à la livraison', settings.codEnabled, (next) =>
              setSettings((s) => ({ ...s, codEnabled: next }))
            )}
          </div>
        </section>
      </div>

      {/* Informations de la boutique full-width card matching image_7601848e.png */}
      <section className="rounded-[22px] border border-[#DECBB5] bg-[#FFFDF9] p-6 sm:p-7">
        <h2 className="font-serif text-[21px] font-bold text-[#3B2118]">
          Informations de la boutique
        </h2>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="set-store-name"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Nom de la boutique
            </label>
            <input
              id="set-store-name"
              type="text"
              value={settings.storeName}
              onChange={(e) =>
                setSettings((s) => ({ ...s, storeName: e.target.value }))
              }
              placeholder="Noor Friperie"
              className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-phone"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Téléphone
            </label>
            <input
              id="set-phone"
              type="tel"
              value={settings.phone}
              onChange={(e) =>
                setSettings((s) => ({ ...s, phone: e.target.value }))
              }
              placeholder="+221 77 000 00 00"
              className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] tabular-nums text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-address"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              Adresse
            </label>
            <input
              id="set-address"
              type="text"
              value={settings.address}
              onChange={(e) =>
                setSettings((s) => ({ ...s, address: e.target.value }))
              }
              placeholder="Dakar, Sénégal"
              className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="set-email"
              className="block text-[13px] font-bold text-[#3B2118] mb-2"
            >
              E-mail de contact
            </label>
            <input
              id="set-email"
              type="email"
              value={settings.contactEmail}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contactEmail: e.target.value }))
              }
              placeholder="contact@exemple.com"
              className="h-[46px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] text-[#3B2118] placeholder:text-[#8E7766] focus:border-[#C49A55] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Bottom action bar: secondary admin tools left + primary gold CTA right */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex h-[44px] items-center gap-2 rounded-[12px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[13px] font-semibold text-[#3B2118] transition-colors hover:border-[#C49A55]"
          >
            <ExternalLink className="h-4 w-4 text-[#C49A55]" />
            Voir la boutique
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onSeedCatalog}
            className="inline-flex h-[44px] items-center gap-2 rounded-[12px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[13px] font-semibold text-[#5A3A2E] transition-colors hover:border-[#C49A55] disabled:opacity-60"
          >
            <Upload className="h-4 w-4 text-[#C49A55]" />
            Importer les 24 articles
          </button>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="h-[50px] rounded-[14px] bg-[#C49A55] px-8 text-[14.5px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945] whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          Enregistrer les modifications
        </button>
      </div>
    </form>
  );
}
