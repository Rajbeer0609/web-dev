export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff6a1a" />
          <stop offset="0.55" stopColor="#c1500f" />
          <stop offset="1" stopColor="#e2232a" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="16" r="4" stroke="url(#logo-grad)" strokeWidth="1.6" />
      <circle cx="24" cy="10" r="3" stroke="url(#logo-grad)" strokeWidth="1.6" />
      <circle cx="24" cy="22" r="3" stroke="url(#logo-grad)" strokeWidth="1.6" />
      <path d="M12 16L21 10M12 16L21 22" stroke="url(#logo-grad)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function LogoWord({ size = 22 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <LogoMark size={size} />
      <span className="neon-text">Second Brain OS</span>
    </span>
  );
}
