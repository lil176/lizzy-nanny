import type { CurrentUser } from "./api";

export function roleHome(user: Pick<CurrentUser, "role" | "is_staff">) {
  return user.is_staff ? "/admin" : user.role === "nanny" ? "/nanny-dashboard" : "/dashboard";
}
