import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Store,
} from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { SignedImage } from "@/components/customer/SignedImage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicShop, usePublicShopParts } from "@/hooks/useCustomerShop";
import { DAY_LABELS, DAYS, formatPeso, type DayKey } from "@/lib/validation";

export const Route = createFileRoute("/shops/$shopId")({
  ssr: false,

  head: () => ({
    meta: [
      {
        title: "Shop — PartsPH",
      },
      {
        name: "description",
        content: "Browse available motorcycle parts from a PartsPH shop.",
      },
      {
        property: "og:title",
        content: "Shop — PartsPH",
      },
      {
        property: "og:description",
        content: "Browse available motorcycle parts from this shop on PartsPH.",
      },
    ],
  }),

  component: PublicShopPage,
});

function PublicShopPage() {
  const { shopId } = Route.useParams();

  const shopQuery = usePublicShop(shopId);

  const shop = shopQuery.data;

  const partsQuery = usePublicShopParts(shop?.id);

  if (shopQuery.isPending) {
    return (
      <main className="app-container min-h-screen bg-background">
        <div className="border-b border-border bg-card px-4 py-3">
          <Link to="/" className="text-sm font-extrabold text-primary">
            PartsPH
          </Link>
        </div>

        <div className="space-y-3 px-4 py-5">
          <Skeleton className="h-28 rounded-2xl" />

          <Skeleton className="h-24 rounded-2xl" />

          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        </div>
      </main>
    );
  }

  if (shopQuery.isError) {
    return (
      <PublicShell>
        <Notice
          tone="error"
          title="Couldn't load this shop"
          description="The shop page couldn't be loaded. Check your connection and try again."
          action={
            <Button size="sm" disabled={shopQuery.isFetching} onClick={() => shopQuery.refetch()}>
              {shopQuery.isFetching ? "Retrying…" : "Try again"}
            </Button>
          }
        />
      </PublicShell>
    );
  }

  if (!shop) {
    return (
      <PublicShell>
        <EmptyState
          title="Shop not found"
          description="This shop is unavailable or no longer public."
        />
      </PublicShell>
    );
  }

  const directionsHref =
    shop.latitude != null && shop.longitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;

  const openStatus = computeOpenStatus(
    shop.operating_hours as Record<
      string,
      {
        closed: boolean;
        open: string;
        close: string;
      }
    >,
  );

  return (
    <main className="app-container min-h-screen bg-background pb-8">
      <div className="border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="text-sm font-extrabold text-primary">
            PartsPH
          </Link>

          <Link
            to="/auth"
            search={{
              mode: "login",
            }}
            className="text-xs font-semibold text-muted-foreground"
          >
            Sign in
          </Link>
        </div>
      </div>

      <section className="bg-primary px-4 pb-6 pt-5 text-primary-foreground">
        <div className="flex items-start gap-3">
          <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-white/20 bg-white/95">
            {shop.logo_url ? (
              <SignedImage
                bucket="shop-logos"
                path={shop.logo_url}
                alt={shop.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <Store className="h-7 w-7 text-primary" />
            )}
          </div>

          <div className="min-w-0 pt-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold leading-tight">{shop.name}</h1>

              {shop.is_verified && (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-label="Verified shop" />
              )}
            </div>

            {shop.description && (
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">
                {shop.description}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="space-y-6 px-4 py-5">
        <section className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

            <p className="text-sm leading-relaxed">{shop.address}</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <a href={directionsHref} target="_blank" rel="noopener noreferrer">
                <Navigation className="h-4 w-4" />
                Directions
              </a>
            </Button>

            {shop.phone && (
              <Button asChild size="sm" className="gap-1.5">
                <a href={`tel:${shop.phone}`}>
                  <Phone className="h-4 w-4" />
                  Call
                </a>
              </Button>
            )}

            {shop.viber_number && (
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <a
                  href={`viber://chat?number=${encodeURIComponent(
                    shop.viber_number.replace(/^0/, "+63"),
                  )}`}
                >
                  <MessageCircle className="h-4 w-4" />
                  Viber
                </a>
              </Button>
            )}

            {shop.facebook_url && (
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <a href={shop.facebook_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  Facebook
                </a>
              </Button>
            )}
          </div>

          {openStatus && (
            <details className="mt-4 border-t border-border pt-3 text-xs">
              <summary
                className={
                  openStatus.isOpen
                    ? "cursor-pointer font-bold text-success"
                    : "cursor-pointer font-bold text-destructive"
                }
              >
                {openStatus.isOpen ? "Open now" : "Closed"} · View hours
              </summary>

              <ul className="mt-3 space-y-1.5 text-muted-foreground">
                {DAYS.map((day) => {
                  const hours = (
                    shop.operating_hours as Record<
                      DayKey,
                      {
                        closed: boolean;
                        open: string;
                        close: string;
                      }
                    >
                  )?.[day];

                  return (
                    <li key={day} className="flex justify-between gap-4">
                      <span>{DAY_LABELS[day]}</span>

                      <span>
                        {!hours || hours.closed ? "Closed" : `${hours.open}–${hours.close}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
        </section>

        <section>
          <div className="mb-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
              Shop inventory
            </p>

            <h2 className="mt-1 text-lg font-extrabold">Available parts</h2>
          </div>

          {partsQuery.isError ? (
            <Notice
              tone="error"
              title="Couldn't load available parts"
              description="The shop is available, but its inventory couldn't be loaded."
              action={
                <Button
                  size="sm"
                  disabled={partsQuery.isFetching}
                  onClick={() => partsQuery.refetch()}
                >
                  {partsQuery.isFetching ? "Retrying…" : "Try again"}
                </Button>
              }
            />
          ) : partsQuery.isPending ? (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <Skeleton key={index} className="h-44 rounded-xl" />
              ))}
            </div>
          ) : (partsQuery.data ?? []).length === 0 ? (
            <EmptyState
              title="No available parts right now"
              description="This shop does not currently have any available listings."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {(partsQuery.data ?? []).map((part) => (
                <article
                  key={part.id}
                  className="overflow-hidden rounded-xl border border-border bg-card"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <SignedImage
                      bucket="part-photos"
                      path={part.photo_urls[0]}
                      alt={part.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-3">
                    <h3 className="line-clamp-2 text-sm font-extrabold leading-snug">
                      {part.name}
                    </h3>

                    <p className="mt-2 text-base font-extrabold text-primary">
                      {formatPeso(part.price)}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">{part.quantity} in stock</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="border-t border-border pt-5 text-center">
          <Link to="/" className="text-xs font-semibold text-muted-foreground">
            Explore PartsPH
          </Link>
        </div>
      </div>
    </main>
  );
}

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="app-container min-h-screen bg-background">
      <div className="border-b border-border bg-card px-4 py-3">
        <Link to="/" className="text-sm font-extrabold text-primary">
          PartsPH
        </Link>
      </div>

      <div className="px-4 py-5">{children}</div>
    </main>
  );
}

function computeOpenStatus(
  hours:
    | Record<
        string,
        {
          closed: boolean;
          open: string;
          close: string;
        }
      >
    | null
    | undefined,
) {
  if (!hours) {
    return null;
  }

  const now = new Date();

  const dayKey = (["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const)[now.getDay()];

  const today = hours[dayKey];

  if (!today || today.closed) {
    return {
      isOpen: false,
    };
  }

  const [openHour, openMinute] = today.open.split(":").map(Number);

  const [closeHour, closeMinute] = today.close.split(":").map(Number);

  const current = now.getHours() * 60 + now.getMinutes();

  return {
    isOpen: current >= openHour * 60 + openMinute && current <= closeHour * 60 + closeMinute,
  };
}
