import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'account',
    question: 'Faut-il un compte pour commander ?',
    answer:
      'Non. Vous parcourez sans compte. On vous demande prénom, nom et téléphone seulement au moment de commander.',
  },
  {
    id: 'payment',
    question: 'Comment payer ma commande ?',
    answer:
      'Vous pouvez payer simplement par Wave, Orange Money ou en espèces à la livraison.',
  },
  {
    id: 'delivery',
    question: 'Quels sont les délais de livraison ?',
    answer:
      'À Dakar, comptez 24 à 48 h (1 500 FCFA). Hors Dakar, la livraison est effectuée sous 3 à 5 jours (3 000 FCFA).',
  },
  {
    id: 'condition',
    question: 'Les articles sont-ils en bon état ?',
    answer:
      'Oui, chaque vêtement est trié, lavé, vérifié à la main et son état exact (Bon état ou Très bon état) est indiqué sur sa fiche.',
  },
  {
    id: 'unique',
    question: 'Chaque pièce est-elle unique ?',
    answer:
      'La grande majorité de nos trouvailles sont des pièces uniques. Lorsqu’un article vous plaît, nous vous conseillons de le commander rapidement.',
  },
  {
    id: 'returns',
    question: 'Puis-je retourner un article ?',
    answer:
      'Oui, vous disposez de 48 heures après réception pour demander un échange ou un avoir si l’article présente un défaut non signalé ou ne correspond pas à la taille indiquée.',
  },
];

export function FaqPage() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-14 sm:pt-4 sm:pb-20">
      <div className="mx-auto max-w-[680px]">
        <h1 className="font-serif text-[30px] sm:text-[36px] font-bold leading-tight text-[#3B2118]">
          Questions fréquentes
        </h1>
        <p className="mt-2 text-[13.5px] sm:text-[14.5px] leading-relaxed text-[#8E7766]">
          Les réponses aux questions les plus posées.
        </p>

        <div className="mt-5 sm:mt-6 space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-[16px] border transition-colors ${
                  isOpen
                    ? 'border-[1.8px] border-[#C49A55] bg-[#FFFDF9]'
                    : 'border-[#DECBB5] bg-[#FCF8F3] hover:border-[#C49A55]/70'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-sans text-[14.5px] sm:text-[15.5px] font-bold leading-snug text-[#3B2118]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#3B2118] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.9}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="px-5 pb-4.5 pt-0 text-[13.5px] sm:text-[14px] leading-[1.6] text-[#3B2118]/90"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
