/**
 * Atoxen logo — flask with leaf + orbital swoosh, blue→green gradient
 * Matches the provided brand image exactly.
 */
export default function AtoxenLogo({ size = 40, showWordmark = true, light = false }) {
  const id = `atx-grad-${size}`;
  const textColor = light ? '#ffffff' : '#001624';
  const subColor  = light ? 'rgba(255,255,255,0.55)' : '#42474c';

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* ── Icon mark ── */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#1a6fd4" />
            <stop offset="50%"  stopColor="#0ea5a0" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
        </defs>

        {/* Orbital swoosh — bottom arc */}
        <ellipse
          cx="40" cy="56" rx="30" ry="10"
          stroke={`url(#${id})`} strokeWidth="3.5"
          fill="none" strokeLinecap="round"
          transform="rotate(-15 40 56)"
        />
        {/* Orbital swoosh — top arc */}
        <path
          d="M14 44 Q40 28 66 44"
          stroke={`url(#${id})`} strokeWidth="3"
          fill="none" strokeLinecap="round"
        />

        {/* Flask body */}
        <path
          d="M32 10 L32 34 L20 56 Q18 62 24 64 L56 64 Q62 62 60 56 L48 34 L48 10 Z"
          fill={`url(#${id})`}
          opacity="0.92"
        />
        {/* Flask neck top bar */}
        <rect x="29" y="8" width="22" height="4" rx="2" fill={`url(#${id})`} />

        {/* Leaf inside flask */}
        <path
          d="M40 52 C36 46 34 40 38 36 C40 34 42 34 44 36 C48 40 46 46 40 52 Z"
          fill="#ffffff"
          opacity="0.9"
        />
        <path
          d="M40 52 L40 38"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Bubbles */}
        <circle cx="36" cy="6"  r="2"   fill={`url(#${id})`} opacity="0.8" />
        <circle cx="42" cy="3"  r="1.5" fill={`url(#${id})`} opacity="0.6" />
        <circle cx="46" cy="6"  r="1"   fill={`url(#${id})`} opacity="0.5" />
      </svg>

      {/* ── Wordmark ── */}
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className="font-bold tracking-[0.12em] uppercase"
            style={{
              fontSize: size * 0.42,
              color: textColor,
              letterSpacing: '0.12em',
            }}
          >
            ATOXEN
          </span>
          <span
            className="tracking-[0.18em] uppercase"
            style={{
              fontSize: size * 0.18,
              color: subColor,
              marginTop: 2,
            }}
          >
          </span>
        </div>
      )}
    </div>
  );
}
