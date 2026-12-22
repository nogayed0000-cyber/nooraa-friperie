import { FormEvent, useState } from 'react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';

interface AdminLoginPageProps {
  onBackToStore: () => void;
  accessDeniedEmail?: string | null;
  onSignOutDenied?: () => void;
}

function getFriendlyAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Adresse e-mail ou mot de passe incorrect.';
    case 'auth/invalid-email':
      return 'Veuillez saisir une adresse e-mail valide.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez réessayer dans quelques minutes.';
    case 'auth/operation-not-allowed':
      return 'La connexion par e-mail/mot de passe doit être activée dans la console Firebase. Vous pouvez utiliser Google ci-dessous.';
    case 'auth/popup-closed-by-user':
      return 'Connexion annulée.';
    default:
      return 'Impossible de vous connecter pour le moment. Veuillez réessayer.';
  }
}

export function AdminLoginPage({
  onBackToStore,
  accessDeniedEmail,
  onSignOutDenied,
}: AdminLoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim()) {
      setError('Veuillez saisir votre adresse e-mail.');
      return;
    }
    if (!password) {
      setError('Veuillez saisir votre mot de passe.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      setError(getFriendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      setError(getFriendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Saisissez d’abord votre adresse e-mail pour réinitialiser le mot de passe.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice('Un e-mail de réinitialisation a été envoyé si ce compte existe.');
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      setError(getFriendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8F1E8] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px] rounded-[24px] border border-[#DECBB5] bg-[#FFFDF9] px-7 py-10 sm:px-10 sm:py-12 shadow-[0_6px_30px_rgba(59,33,24,0.04)]">
        {/* Brand Header matching image_6abc3bf6.png */}
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/images/brand/nf-monogram.png"
            alt=""
            width={447}
            height={335}
            draggable={false}
            className="h-[46px] sm:h-[52px] w-auto object-contain"
          />
          <h1 className="mt-3 font-serif text-[26px] sm:text-[28px] font-bold leading-tight text-[#3B2118]">
            Noor Friperie
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#8E7766]">
            Espace administrateur
          </p>
        </div>

        {accessDeniedEmail ? (
          <div className="mt-8 space-y-4 text-center">
            <p className="rounded-[14px] border border-[#E5B8B2] bg-[#FCF2F0] px-4 py-3 text-[13.5px] leading-relaxed text-[#7D2F27]">
              Le compte <strong>{accessDeniedEmail}</strong> n’est pas autorisé à
              accéder à l’espace administrateur.
            </p>
            <button
              type="button"
              onClick={onSignOutDenied}
              className="w-full rounded-[14px] bg-[#C49A55] px-6 py-3.5 text-[14.5px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945]"
            >
              Changer de compte
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
              >
                Adresse e-mail
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@exemple.com"
                autoComplete="email"
                className="h-[52px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/80 focus:border-[#C49A55] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[13.5px] font-bold text-[#3B2118] mb-2"
              >
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="h-[52px] w-full rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] pl-4 pr-11 text-[14.5px] text-[#3B2118] placeholder:text-[#8E7766]/80 focus:border-[#C49A55] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#8E7766] hover:text-[#3B2118] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.9} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.9} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end -mt-1">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading}
                className="text-[12.5px] font-semibold text-[#C49A55] hover:text-[#9E7638] transition-colors disabled:opacity-60"
              >
                Mot de passe oublié ?
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[12px] border border-[#E5B8B2] bg-[#FCF2F0] px-3.5 py-2.5 text-[12.5px] font-medium text-[#7D2F27]"
              >
                {error}
              </p>
            )}

            {notice && (
              <p
                role="status"
                className="rounded-[12px] border border-[#C49A55]/40 bg-[#F8F1E8] px-3.5 py-2.5 text-[12.5px] font-medium text-[#3B2118]"
              >
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[52px] rounded-[14px] bg-[#C49A55] px-6 text-[15px] font-bold text-[#3B2118] transition-colors hover:bg-[#B38945] disabled:opacity-60"
            >
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>

            <div className="flex items-center gap-3 pt-1">
              <span className="h-px flex-1 bg-[#DECBB5]" aria-hidden="true" />
              <span className="text-[12px] text-[#8E7766]">ou</span>
              <span className="h-px flex-1 bg-[#DECBB5]" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex w-full h-[48px] items-center justify-center gap-2.5 rounded-[14px] border border-[#DECBB5] bg-[#FFFDF9] px-4 text-[14px] font-semibold text-[#3B2118] transition-colors hover:border-[#C49A55] hover:bg-[#F8F1E8] disabled:opacity-60"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
                />
              </svg>
              Continuer avec Google
            </button>
          </form>
        )}
      </div>

      <button
        type="button"
        onClick={onBackToStore}
        className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#5A3A2E] hover:text-[#3B2118] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
        Retour à la boutique
      </button>
    </div>
  );
}
