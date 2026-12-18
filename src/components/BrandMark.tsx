interface BrandMarkProps {
  variant?: 'header' | 'footer';
}

export function BrandMark({ variant = 'header' }: BrandMarkProps) {
  if (variant === 'footer') {
    return (
      <span className="inline-flex flex-col items-start gap-1.5 whitespace-nowrap shrink-0 select-none">
        <img
          src="/assets/images/brand/nf-monogram.png"
          alt=""
          width={447}
          height={335}
          draggable={false}
          className="h-[50px] sm:h-[58px] w-auto object-contain"
        />
        <img
          src="/assets/images/brand/noor-wordmark-light.png"
          alt="Noor Friperie"
          width={371}
          height={62}
          draggable={false}
          className="h-[19px] sm:h-[21px] w-auto object-contain"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 select-none">
      <img
        src="/assets/images/brand/nf-monogram.png"
        alt=""
        width={447}
        height={335}
        draggable={false}
        className="h-[28px] sm:h-[32px] w-auto object-contain"
      />
      <img
        src="/assets/images/brand/noor-wordmark-dark.png"
        alt="Noor Friperie"
        width={371}
        height={62}
        draggable={false}
        className="h-[17px] sm:h-[19px] w-auto translate-y-[1px] object-contain"
      />
    </span>
  );
}
