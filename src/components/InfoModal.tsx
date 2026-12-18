import { X } from 'lucide-react';
import {
  INFO_SECTIONS,
  InfoSectionKey,
  OrderRecord,
  formatFCFA,
} from '../data/catalog';

interface InfoModalProps {
  section: InfoSectionKey | null;
  orders: OrderRecord[];
  onClose: () => void;
}

export function InfoModal({ section, orders, onClose }: InfoModalProps) {
  if (!section) return null;

  const isAccount = section === 'account';
  const info = isAccount ? null : INFO_SECTIONS[section];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3B2118]/50 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-[#F8F1E8] p-6 sm:p-7 text-[#3B2118] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="info-modal-title"
              className="font-serif text-2xl font-bold text-[#3B2118]"
            >
              {isAccount ? 'Mon compte' : info?.title}
            </h2>
            <p className="mt-1 text-sm text-[#5A3A2E]">
              {isAccount
                ? 'Vos dernières commandes enregistrées sur cet appareil.'
                : info?.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DECBB5] bg-[#FCF8F3] text-[#3B2118] hover:bg-[#E8D5C0] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 border-t border-[#DECBB5] pt-5 text-sm leading-relaxed text-[#5A3A2E]">
          {isAccount ? (
            orders.length === 0 ? (
              <p>
                Vous n’avez pas encore passé de commande. Trouvez votre pièce et
                commandez en un clic.
              </p>
            ) : (
              <ul className="space-y-3">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="rounded-[14px] border border-[#DECBB5] bg-[#FCF8F3] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#3B2118]">{order.id}</span>
                      <span className="text-xs text-[#5A3A2E]">{order.date}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#5A3A2E]">
                      {order.items.map((item) => item.name).join(', ')}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[#3B2118]">
                      <span>{order.paymentMethod}</span>
                      <span className="tabular-nums">{formatFCFA(order.total)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="space-y-4">
              {info?.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}

              {info?.highlights && (
                <dl className="mt-4 divide-y divide-[#DECBB5] rounded-[14px] border border-[#DECBB5] bg-[#FCF8F3] px-4">
                  {info.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <dt className="text-[#5A3A2E]">{item.label}</dt>
                      <dd className="font-semibold text-[#3B2118] text-right">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
