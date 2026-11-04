import { redirect } from "@tanstack/react-router";

type Ctx = { role: "customer" | "shop_owner"; profileMissing?: boolean };

// When profile is missing, the _authenticated layout renders the recovery
// screen — do not redirect further to avoid loops.
export function requireCustomer({ context }: { context: Ctx }) {
  if (context.profileMissing) return;
  if (context.role !== "customer") throw redirect({ to: "/dashboard" });
}

export function requireShopOwner({ context }: { context: Ctx }) {
  if (context.profileMissing) return;
  if (context.role !== "shop_owner") throw redirect({ to: "/customer" });
}
