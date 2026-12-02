import { useLocation } from "@tanstack/react-router";
import { BackButton } from "./BackButton";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function SiteLayout({
  children,
  hideFooter = false,
}: {
  children: React.ReactNode;
  hideFooter?: boolean;
}) {
  const isHome = useLocation({ select: (location) => location.pathname === "/" });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {!isHome && (
          <div className="mx-auto max-w-6xl px-4 pt-3">
            <BackButton className="-ml-3" />
          </div>
        )}
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
