import { Link } from "@tanstack/react-router";
import { LogOut, Menu } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useIdentityProfile } from "@/lib/nanny-operations";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useConversations } from "@/lib/messages";
import { usePresence } from "@/lib/presence";

const links = [
  { to: "/discover", label: "Find a nanny" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/messages", label: "Messages" },
] as const;

export function Navbar() {
  const { user, loading, logout: endSession } = useAuth();
  const { goOffline } = usePresence();
  // Go offline while still signed in, so the server forgets the position at once.
  const logout = async () => {
    await goOffline();
    endSession();
  };
  const roleLinks =
    user?.role === "nanny"
      ? ([{ to: "/jobs", label: "Find jobs" }, links[1], links[2]] as const)
      : ([{ to: "/request", label: "Request care" }, ...links] as const);
  const { data: identityProfile } = useIdentityProfile(user?.role);
  const { data: conversations = [] } = useConversations(Boolean(user && !user.is_staff));
  const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unread_count, 0);
  const dashboardPath = user?.is_staff ? "/admin" : user?.role === "nanny" ? "/nanny-dashboard" : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {roleLinks.map((l) => (
            <Button key={l.to} asChild variant="ghost" size="sm">
              <Link to={l.to} activeProps={{ className: "text-primary font-semibold" }}>
                {l.label}
                {l.to === "/messages" && unreadMessages > 0 && (
                  <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
                    {unreadMessages}
                  </span>
                )}
              </Link>
            </Button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!loading && user ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to={dashboardPath}>
                  <Avatar className="h-6 w-6"><AvatarImage src={identityProfile?.profile_photo || undefined} alt="" /><AvatarFallback className="text-[10px]">{user.first_name.slice(0, 1)}{user.last_name.slice(0, 1)}</AvatarFallback></Avatar>
                  {user.first_name}
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" />
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth" search={{ mode: "login" }}>Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth" search={{ mode: "register" }}>
                  Sign up
                </Link>
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <div className="mt-8 flex flex-col gap-2">
              {roleLinks.map((l) => (
                <SheetClose asChild key={l.to}>
                  <Button asChild variant="ghost" className="justify-start">
                    <Link to={l.to}>
                      {l.label}
                      {l.to === "/messages" && unreadMessages > 0 ? ` (${unreadMessages})` : ""}
                    </Link>
                  </Button>
                </SheetClose>
              ))}
              <div className="mt-4 flex flex-col gap-2 border-t pt-4">
                {!loading && user ? (
                  <>
                    <SheetClose asChild>
                      <Button asChild variant="outline">
                        <Link to={dashboardPath}>{user.first_name}&apos;s dashboard</Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button variant="ghost" onClick={logout}>
                        Log out
                      </Button>
                    </SheetClose>
                  </>
                ) : (
                  <>
                    <SheetClose asChild>
                      <Button asChild variant="outline">
                        <Link to="/auth" search={{ mode: "login" }}>Log in</Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button asChild>
                        <Link to="/auth" search={{ mode: "register" }}>
                          Sign up
                        </Link>
                      </Button>
                    </SheetClose>
                  </>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
