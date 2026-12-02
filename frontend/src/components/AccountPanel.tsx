import { BackButton } from "./BackButton";
import { Logo } from "./Logo";

export function AccountPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <BackButton className="-ml-3 mb-4" />
        <div className="mb-6">
          <Logo />
        </div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        {children}
      </div>
    </div>
  );
}
