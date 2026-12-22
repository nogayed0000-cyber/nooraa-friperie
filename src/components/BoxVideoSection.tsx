import { useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';

export function BoxVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !muted;
    el.muted = nextMuted;
    setMuted(nextMuted);
    if (el.paused) {
      void el.play();
      setPaused(false);
    }
  };

  return (
    <section
      aria-label="Box cadeau Noor Friperie"
      className="mt-7 sm:mt-10 border-b border-[#DECBB5]/80 pb-8 sm:pb-10"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-5 sm:gap-7 md:gap-10">
        <div className="md:col-span-7">
          <div
            onClick={togglePlay}
            className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[20px] sm:rounded-[24px] bg-[#EFE4D6] shadow-[0_8px_28px_rgba(59,33,24,0.08)]"
          >
            <video
              ref={videoRef}
              src="/assets/aistudio/noor_box_logo_net_613f1b19.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Présentation de la box cadeau Noor Friperie"
              className="h-full w-full object-cover"
            />

            {paused && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#3B2118]/15">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#3B2118] shadow-md">
                  <Play className="h-5 w-5 translate-x-[1px]" fill="currentColor" />
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/90 text-[#3B2118] shadow-sm transition-colors hover:bg-[#FFFDF9]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" strokeWidth={2} />
              ) : (
                <Volume2 className="h-4 w-4" strokeWidth={2} />
              )}
            </button>
          </div>
        </div>

        <div className="md:col-span-5">
          <p className="text-[16px] sm:text-[18px] leading-[1.5] text-[#3B2118] font-medium">
            <span className="block font-semibold">
              🎁 Décembre, c’est le moment de faire plaisir !
            </span>
            <span className="mt-2.5 block">
              Un jean, une chemise, une robe, une jupe : compose une jolie box
              pour ta meilleure amie ou ta petite sœur.
            </span>
            <span className="mt-2 block">
              De la seconde main choisie avec soin, pour un cadeau qui a du
              style.
            </span>
            <span className="mt-2.5 block font-semibold">
              ✨ Noor Friperie : commande ta box dès maintenant.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
