import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <main className="bg-hero">
    <SEO title="Page not found | Revora" description="This page does not exist." noindex />
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-gradient text-7xl font-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>404</p>
      <h1 className="mt-4 text-3xl">We can't find that page</h1>
      <p className="mt-3 max-w-md text-muted-foreground">The link may be broken or the page may have moved.</p>
      <Button asChild variant="hero" className="mt-8">
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  </main>
);

export default NotFound;
