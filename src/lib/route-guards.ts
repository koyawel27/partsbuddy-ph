import { redirect } from "@tanstack/react-router";

type Ctx = { role: "customer" | "shop_owner"; profileMissing?: boolean };

export function requireCustomer({ context }: { context: Ctx }) {
  if (context.profileMissing) return;
  if (context.role !== "customer") throw redirect({ to: "/dashboard" });
}

export function requireShopOwner({ context }: { context: Ctx }) {
  if (context.profileMissing) return;
  if (context.role !== "shop_owner") throw redirect({ to: "/customer" });
}