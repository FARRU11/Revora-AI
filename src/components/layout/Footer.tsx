import { Link } from "react-router-dom";
import { Logo } from "@/components/revora/Logo";

const Footer = () => (
  <footer className="border-t border-border bg-secondary/40">
    <div className="container grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
      <div className="max-w-sm space-y-4">
        <Logo />
        <p className="text-sm leading-relaxed text-muted-foreground">
          AI-assisted B2B prospecting and outreach. Find better-fitting companies, understand them, and write messages that
          sound like you. You approve every send.
        </p>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold" style={{ fontFamily: "Inter, sans-serif" }}>Product</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link className="hover:text-primary" to={{ pathname: "/", hash: "#features" }}>Features</Link></li>
          <li><Link className="hover:text-primary" to={{ pathname: "/", hash: "#how-it-works" }}>How it works</Link></li>
          <li><Link className="hover:text-primary" to="/pricing">Pricing</Link></li>
          <li><Link className="hover:text-primary" to={{ pathname: "/", hash: "#faq" }}>FAQ</Link></li>
        </ul>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold" style={{ fontFamily: "Inter, sans-serif" }}>Get started</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li><Link className="hover:text-primary" to="/early-access">Join early access</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-border">
      <div className="container flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <span>&copy; {new Date().getFullYear()} Revora. All rights reserved.</span>
        <span>Revora is in development. Features and limits shown may change before launch.</span>
      </div>
    </div>
  </footer>
);

export default Footer;
