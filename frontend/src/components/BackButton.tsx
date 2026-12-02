import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();

  // A page opened directly has no in-app history, so send the visitor home instead.
  const goBack = () => (canGoBack ? router.history.back() : navigate({ to: "/" }));

  return (
    <Button type="button" variant="ghost" size="sm" className={className} onClick={goBack}>
      <ChevronLeft className="h-4 w-4" />
      Back
    </Button>
  );
}
