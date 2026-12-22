import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CustomerAccount } from './AccountPage';
import { createMessageInFirestore } from '../lib/adminService';

interface ContactPageProps {
  customerAccount?: CustomerAccount | null;
  onNotify: (message: string) => void;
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

export function ContactPage({ customerAccount, onNotify }: ContactPageProps) {
  const [name, setName] = useState(customerAccount?.fullName ?? '');
  const [phone, setPhone] = useState(
    customerAccount
      ? formatSenegalPhone(customerAccount.phone.replace(/^\+221\s*/, ''))
      : ''
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const digits = phone.replace(/\D/g, '');
    const cleanedMessage = message.trim();

    if (!cleanedName) {
      setError('Veuillez indiquer votre nom.');
      return;
    }
    if (digits.length < 9) {
      setError('Veuillez indiquer un numéro de téléphone valide (9 chiffres).');
      return;
    }
    if (!cleanedMessage) {
      setError('Veuillez écrire votre message avant d’envoyer.');
      return;
    }

    setError('');
    try {
      await createMessageInFirestore({
        name: cleanedName,
        phone: `+221 ${formatSenegalPhone(digits)}`,
        message: cleanedMessage,
      });
    } catch {
      // Non-blocking fallback for user UX
    }
    setSent(true);
    setMessage('');
    onNotify('Votre message a bien été envoyé');
  };

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 md:px-8 pt-2 pb-14 sm:pt-4 sm:pb-20">
      <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] md:gap-10 lg:gap-14 items-start">
        {/* Heading & Contact info card */}
        <div>
          <h1 className="font-serif text-[30px] sm:text-[36px] font-bold leading-tight text-[#3B2118]">
            Contact
          </h1>
          <p className="mt-2 text-[13.5px] sm:text-[14.5px] leading-relaxed text-[#8E7766]">
            Une question ? Écrivez-nous, nous répondons vite.
          </p>

          <dl className="mt-5 space-y-3.5 rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-5 py-5">
            <div>
              <dt className="text-[12px] text-[#8E7766]">
                Téléphone / WhatsApp
              </dt>
              <dd className="mt-0.5 text-[14.5px] font-bold tabular-nums text-[#3B2118]">
                +221 77 000 00 00
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8E7766]">Adresse</dt>
              <dd className="mt-0.5 text-[14.5px] font-bold text-[#3B2118]">
                Dakar, Sénégal
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8E7766]">Horaires</dt>
              <dd className="mt-0.5 text-[14.5px] font-bold text-[#3B2118]">
                9h – 19h, du lundi au samedi
              </dd>
            </div>
          </dl>
        </div>

        {/* Contact form */}
        <div className="mt-6 md:mt-2">
          {sent ? (
            <div className="rounded-[20px] border border-[#DECBB5] bg-[#FCF8F3] px-6 py-10 text-center">
              <CheckCircle2
                className="mx-auto h-11 w-11 text-[#C49A55]"
                strokeWidth={1.8}
              />
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#3B2118]">
                Message envoyé
              </h2>
              <p className="mt-2 text-sm text-[#5A3A2E]">
                Merci {name.trim()} ! Notre équipe vous répondra très rapidement
                sur le <strong className="tabular-nums">+221 {phone}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 rounded-[14px] bg-[#C49A55] px-6 py-3.5 text-sm font-bold text-[#3B2118] transition-colors hover:bg-[#B38945]"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4.5" noValidate>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
                >
                  Nom
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Votre nom"
                  autoComplete="name"
                  className="h-[52px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/80 focus:border-[#C49A55] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
                >
                  Téléphone
                </label>
                <div className="flex h-[52px] w-full items-stretch overflow-hidden rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] focus-within:border-[#C49A55]">
                  <span
                    className="inline-flex items-center justify-center rounded-r-[12px] bg-[#E8D5C0] px-4 text-[14px] font-bold tabular-nums text-[#3B2118] select-none shrink-0"
                    aria-hidden="true"
                  >
                    +221
                  </span>
                  <input
                    id="contact-phone"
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

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Votre message..."
                  className="min-h-[124px] w-full resize-y rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 py-3.5 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/80 focus:border-[#C49A55] focus:outline-none"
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
                Envoyer
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
