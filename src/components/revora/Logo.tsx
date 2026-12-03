import { Link } from "react-router-dom";

export const LogoMark = ({ className = "h-9 w-9" }: { className?: string }) => (
  <span
    className={`${className} inline-flex items-center justify-center rounded-full bg-primary-gradient text-primary-foreground shadow-md`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" className="h-[55%] w-[55%]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 20V4h6.5a4.5 4.5 0 0 1 0 9H7" />
      <path d="M13 13l5 7" />
    </svg>
  </span>
);

export const Logo = () => (
  <Link to="/" className="flex items-center gap-2.5" aria-label="Revora home">
    <LogoMark />
    <span className="font-display text-xl font-bold tracking-tight" style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}>
      Revora
    </span>
  </Link>
);
