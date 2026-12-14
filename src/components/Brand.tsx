/** Hand-drawn vector identity for Beldi Store: a wheat ear inside a zellige khatem star. */

export function Logo({
  size = 44,
  className = "",
  title = "Beldi Store",
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        {/* one wheat kernel, reused along the ear */}
        <path
          id="bs-kernel"
          d="M0 -7.2 C4.2 -4.2 5.2 1.8 0 7.4 C-5.2 1.8 -4.2 -4.2 0 -7.2 Z"
        />
      </defs>

      {/* zellige star (khatem) — two overlapping squares, 8 points */}
      <path
        d="M32 2 L38.2 16.9 L53.2 10.8 L47.1 25.8 L62 32 L47.1 38.2 L53.2 53.2 L38.2 47.1 L32 62 L25.8 47.1 L10.8 53.2 L16.9 38.2 L2 32 L16.9 25.8 L10.8 10.8 L25.8 16.9 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* wheat ear */}
      <g transform="translate(32 33)">
        <path
          d="M0 -18 L0 19"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <use href="#bs-kernel" transform="translate(0 -17)" fill="currentColor" />
        <use href="#bs-kernel" transform="translate(-7.2 -10.5) rotate(-30)" fill="currentColor" />
        <use href="#bs-kernel" transform="translate(7.2 -10.5) rotate(30)" fill="currentColor" />
        <use href="#bs-kernel" transform="translate(-7.8 -2.5) rotate(-30)" fill="currentColor" />
        <use href="#bs-kernel" transform="translate(7.8 -2.5) rotate(30)" fill="currentColor" />
        <use href="#bs-kernel" transform="translate(-7.2 5.5) rotate(-30)" fill="currentColor" />
        <use href="#bs-kernel" transform="translate(7.2 5.5) rotate(30)" fill="currentColor" />
      </g>
    </svg>
  );
}

export function LogoLockup({
  className = "",
  tone = "dark",
  sub,
}: {
  className?: string;
  tone?: "dark" | "light";
  sub?: string;
}) {
  const color = tone === "light" ? "text-cream" : "text-green";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Logo size={42} className={color} />
      <span className="leading-none">
        <span className={`latin-display block text-[1.32rem] font-semibold tracking-tight ${color}`}>
          Beldi&nbsp;Store
        </span>
        <span
          className={`block text-[0.66rem] tracking-[0.22em] uppercase ${
            tone === "light" ? "text-gold-2" : "text-muted"
          }`}
        >
          {sub ?? "Céréales beldi · Maroc"}
        </span>
      </span>
    </span>
  );
}

/** Repeating zellige lattice used as a paper texture. */
export function ZelligePattern({
  className = "",
  opacity = 0.12,
  color = "#5e6e3c",
}: {
  className?: string;
  opacity?: number;
  color?: string;
}) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id="bs-zellige" width="72" height="72" patternUnits="userSpaceOnUse">
          <path
            d="M36 6 L40.6 17.1 L51.7 12.5 L47.1 23.6 L58 28.2 L47.1 32.9 L51.7 44 L40.6 39.4 L36 50.5 L31.4 39.4 L20.3 44 L24.9 32.9 L14 28.2 L24.9 23.6 L20.3 12.5 L31.4 17.1 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.1"
            opacity={opacity}
          />
          <path d="M0 36 L36 72 L72 36" fill="none" stroke={color} strokeWidth="0.8" opacity={opacity * 0.7} />
          <path d="M0 36 L36 0 L72 36" fill="none" stroke={color} strokeWidth="0.8" opacity={opacity * 0.7} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bs-zellige)" />
    </svg>
  );
}

/**
 * Product photograph. Contact-sheet images are cropped to their quadrant via
 * background-position, so every product keeps its own distinct photograph.
 */
export function ProductImage({
  src,
  pos = "50% 50%",
  alt,
  className = "",
  imgClassName = "",
}: {
  src: string;
  pos?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const quadrant = pos !== "50% 50%";
  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden bg-sand ${className}`}
      style={{
        backgroundImage: `url(${src})`,
        backgroundSize: quadrant ? "200% 200%" : "cover",
        backgroundPosition: pos,
      }}
    >
      <div className={`absolute inset-0 ${imgClassName}`} />
    </div>
  );
}
