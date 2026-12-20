import Image from "next/image";

type BrandLogoProps = {
  inverse?: boolean;
};

export function BrandLogo({ inverse = false }: BrandLogoProps) {
  return (
    <span className={`brand-logo${inverse ? " brand-logo--inverse" : ""}`}>
      <span className="brand-logo__mark">
        <Image
          src="/brand/riyos-mavak-mark.png"
          alt=""
          width={76}
          height={66}
          sizes="46px"
          priority
        />
      </span>
      <span className="brand-logo__copy">
        <strong>RIYOS MAVAK</strong>
        <small>LIMITED</small>
      </span>
    </span>
  );
}
