import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground">
            On-demand, verified childcare you can trust. Book a nanny in minutes.
          </p>
        </div>
        <FooterCol
          title="Parents"
          items={[
            ["Find a nanny", "/discover"],
            ["How it works", "/"],
            ["Dashboard", "/dashboard"],
          ]}
        />
        <FooterCol
          title="Nannies"
          items={[
            ["Become a nanny", "/auth"],
            ["Nanny dashboard", "/nanny-dashboard"],
            ["Safety", "/safety"],
          ]}
        />
        <FooterCol
          title="Company"
          items={[
            ["Admin", "/admin"],
            ["Support", "/messages"],
            ["Trust & safety", "/safety"],
          ]}
        />
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Nanny Go. All rights reserved.
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {items.map(([label, to]) => (
          <li key={label}>
            <Link to={to} className="transition-colors hover:text-foreground">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
