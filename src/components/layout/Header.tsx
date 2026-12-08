import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/revora/Logo";
import { ThemeToggle } from "@/components/revora/ThemeToggle";

const links = [
  { label: "Try the demo", to: { pathname: "/demo" } },
  { label: "Sign in", to: { pathname: "/app" } },
  { label: "Features", to: { pathname: "/", hash: "#features" } },
  { label: "How it works", to: { pathname: "/", hash: "#how-it-works" } },
  { label: "Pricing", to: { pathname: "/pricing" } },
  { label: "Roadmap", to: { pathname: "/roadmap" } },
  { label: "FAQ", to: { pathname: "/", hash: "#faq" } },
];

const Header = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="sticky top-3 z-40 px-4">
      <div className="container flex h-14 items-center justify-between rounded-full border border-border/60 bg-card/70 px-5 shadow-md backdrop-blur-xl">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary ${
                l.to.pathname !== "/" && pathname === l.to.pathname ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Button asChild size="sm" className="bg-foreground text-background shadow-none hover:bg-foreground/90">
            <Link to="/early-access">Join early access</Link>
          </Button>
        </div>

        <div className="flex items-center gap-1 md:hidden">
        <ThemeToggle />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="mt-8 flex flex-col gap-1">
              {links.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 text-base font-medium hover:bg-secondary"
                >
                  {l.label}
                </Link>
              ))}
              <Button asChild variant="hero" className="mt-4">
                <Link to="/early-access" onClick={() => setOpen(false)}>
                  Join early access
                </Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
