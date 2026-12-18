interface AboutPageProps {
  onGoCatalogue: () => void;
}

const COMMITMENTS = [
  {
    number: '1',
    title: 'Pièces sélectionnées',
    description: 'Chaque article est vérifié et son état est indiqué.',
  },
  {
    number: '2',
    title: 'Prix accessibles',
    description: 'De 2 000 à 3 500 FCFA la pièce.',
  },
  {
    number: '3',
    title: 'Paiement simple',
    description: 'Wave, Orange Money ou à la livraison.',
  },
];

export function AboutPage({ onGoCatalogue }: AboutPageProps) {
  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-14 sm:pt-4 sm:pb-20">
      <h1 className="font-serif text-[30px] sm:text-[36px] font-bold leading-tight text-[#3B2118]">
        À propos
      </h1>

      <div className="mt-4 sm:mt-6 grid grid-cols-1 md:grid-cols-2 md:gap-10 lg:gap-12 items-start">
        {/* Banner image & Notre histoire */}
        <div>
          <div className="aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#EFE4D6]">
            <img
              src="/src/assets/images/robe_fleurie_rouge_1797613734699.jpg"
              alt="Robe fleurie rouge sélectionnée par Noor Friperie"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-[50%_54%]"
            />
          </div>

          <section aria-labelledby="story-heading" className="mt-6 sm:mt-7">
            <h2
              id="story-heading"
              className="font-serif text-[22px] sm:text-[26px] font-bold leading-tight text-[#3B2118]"
            >
              Notre histoire
            </h2>
            <p className="mt-2.5 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#3B2118]/90">
              Noor Friperie est une plateforme de vente de friperie en ligne.
              Nous sélectionnons des pièces de seconde main en bon état, à prix
              accessibles, pour que chacun s’habille bien sans se ruiner.
            </p>
          </section>
        </div>

        {/* Nos engagements & CTA */}
        <section
          aria-labelledby="commitments-heading"
          className="mt-7 md:mt-0 flex flex-col"
        >
          <h2
            id="commitments-heading"
            className="font-serif text-[22px] sm:text-[26px] font-bold leading-tight text-[#3B2118]"
          >
            Nos engagements
          </h2>

          <ol className="mt-3.5 sm:mt-4 space-y-3">
            {COMMITMENTS.map((item) => (
              <li
                key={item.number}
                className="flex items-center gap-4 rounded-[16px] border border-[#DECBB5] bg-[#FCF8F3] px-4 py-4 sm:px-5"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C49A55] text-[15px] font-bold tabular-nums text-[#3B2118]"
                  aria-hidden="true"
                >
                  {item.number}
                </span>
                <div>
                  <h3 className="font-sans text-[15px] font-bold leading-snug text-[#3B2118]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[12.5px] sm:text-[13px] leading-snug text-[#8E7766]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={onGoCatalogue}
            className="mt-6 w-full rounded-[14px] bg-[#C49A55] px-6 py-4 text-[15px] font-bold leading-none text-[#3B2118] transition-colors hover:bg-[#B38945]"
          >
            Découvrir la collection
          </button>
        </section>
      </div>
    </div>
  );
}
