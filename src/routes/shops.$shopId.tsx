import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Store,
  Wrench,
} from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { SignedImage } from "@/components/customer/SignedImage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicShop, usePublicShopParts } from "@/hooks/useCustomerShop";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";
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

type OperatingHours = Record<
  string,
  {
    closed: boolean;
    open: string;
    close: string;
  }
>;

function PublicShopPage() {
  const { shopId } = Route.useParams();

  const shopQuery = usePublicShop(shopId);

  const shop = shopQuery.data;

  const partsQuery = usePublicShopParts(shop?.id);

  if (shopQuery.isPending) {
    return <PublicShopLoading />;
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

  const openStatus = computeOpenStatus(shop.operating_hours as OperatingHours);

  const parts = partsQuery.data ?? [];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      {/* MOBILE */}
      <main className="lg:hidden">
        <section className="bg-primary px-4 pb-6 pt-5 text-primary-foreground">
          <div className="flex items-start gap-3">
            <ShopLogo name={shop.name} logoUrl={shop.logo_url} mobile />

            <div className="min-w-0 pt-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold leading-tight">{shop.name}</h1>

                {SHOW_VERIFIED_BADGE && shop.is_verified && (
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

            <HoursDetails operatingHours={shop.operating_hours} openStatus={openStatus} mobile />
          </section>

          <section>
            <div className="mb-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                Shop inventory
              </p>

              <div className="mt-1 flex items-end justify-between gap-3">
                <h2 className="text-lg font-extrabold">Available parts</h2>

                {!partsQuery.isPending && !partsQuery.isError && (
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {parts.length} {parts.length === 1 ? "part" : "parts"}
                  </span>
                )}
              </div>
            </div>

            <PublicInventory
              parts={parts}
              isPending={partsQuery.isPending}
              isError={partsQuery.isError}
              isFetching={partsQuery.isFetching}
              onRetry={() => partsQuery.refetch()}
              mobile
            />
          </section>

          <div className="border-t border-border pt-5 text-center">
            <Link to="/" className="text-xs font-semibold text-muted-foreground">
              Explore PartsPH
            </Link>
          </div>
        </div>
      </main>

      {/* DESKTOP */}
      <main className="hidden lg:block">
        <div className="mx-auto w-full max-w-[1220px] px-8 py-10 xl:px-10 xl:py-12">
          <section className="grid grid-cols-[minmax(0,1fr)_360px] gap-12 border-b border-border pb-10 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-16">
            {/* Shop identity */}
            <div className="min-w-0">
              <div className="flex items-start gap-5">
                <ShopLogo name={shop.name} logoUrl={shop.logo_url} />

                <div className="min-w-0 pt-1">
                  <div className="flex items-center gap-2">
                    <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.025em]">
                      {shop.name}
                    </h1>

                    {SHOW_VERIFIED_BADGE && shop.is_verified && (
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-primary"
                        aria-label="Verified shop"
                      />
                    )}
                  </div>

                  {shop.description && (
                    <p className="mt-2 max-w-[650px] text-[14px] leading-relaxed text-muted-foreground">
                      {shop.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 max-w-[760px]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

                  <div>
                    <p className="text-[14px] font-medium leading-relaxed">{shop.address}</p>
                  </div>
                </div>

                <HoursDetails operatingHours={shop.operating_hours} openStatus={openStatus} />
              </div>
            </div>

            {/* Contact */}
            <aside className="border-l border-border pl-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                Contact shop
              </p>

              <h2 className="mt-1 text-lg font-extrabold">Reach the seller</h2>

              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                Contact the shop directly or get directions to visit in person.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <Button asChild className="min-h-11 gap-1.5 rounded-lg">
                  <a href={directionsHref} target="_blank" rel="noopener noreferrer">
                    <Navigation className="h-4 w-4" />
                    Directions
                  </a>
                </Button>

                {shop.phone && (
                  <Button asChild variant="outline" className="min-h-11 gap-1.5 rounded-lg">
                    <a href={`tel:${shop.phone}`}>
                      <Phone className="h-4 w-4" />
                      Call
                    </a>
                  </Button>
                )}

                {shop.viber_number && (
                  <Button asChild variant="outline" className="min-h-11 gap-1.5 rounded-lg">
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
                  <Button asChild variant="outline" className="min-h-11 gap-1.5 rounded-lg">
                    <a href={shop.facebook_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                      Facebook
                    </a>
                  </Button>
                )}
              </div>

              {!shop.phone && !shop.viber_number && !shop.facebook_url && (
                <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">
                  No direct contact methods are currently listed. You can still use Directions to
                  visit the shop.
                </p>
              )}
            </aside>
          </section>

          {/* Inventory */}
          <section className="pt-10">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                  Shop inventory
                </p>

                <h2 className="mt-1 text-[24px] font-extrabold tracking-tight">Available parts</h2>

                <p className="mt-1 text-[13px] text-muted-foreground">
                  Browse motorcycle parts currently listed by {shop.name}.
                </p>
              </div>

              {!partsQuery.isPending && !partsQuery.isError && (
                <span className="shrink-0 text-[12px] font-bold text-muted-foreground">
                  {parts.length} {parts.length === 1 ? "part" : "parts"}
                </span>
              )}
            </div>

            <div className="mt-6">
              <PublicInventory
                parts={parts}
                isPending={partsQuery.isPending}
                isError={partsQuery.isError}
                isFetching={partsQuery.isFetching}
                onRetry={() => partsQuery.refetch()}
              />
            </div>
          </section>

          <div className="mt-10 border-t border-border py-6 text-center">
            <Link
              to="/"
              className="text-[12px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Explore PartsPH
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function PublicHeader() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between px-4 md:px-6 lg:h-18 lg:px-8 xl:px-10">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground lg:h-10 lg:w-10">
            <Wrench className="h-4 w-4 lg:h-5 lg:w-5" />
          </span>

          <div>
            <p className="text-[15px] font-extrabold tracking-tight lg:text-[17px]">PartsPH</p>

            <p className="hidden text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:block">
              Motorcycle parts marketplace
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 lg:gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link
              to="/auth"
              search={{
                mode: "login",
              }}
            >
              Sign in
            </Link>
          </Button>

          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link
              to="/auth"
              search={{
                mode: "signup",
              }}
            >
              Get started
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function ShopLogo({
  name,
  logoUrl,
  mobile = false,
}: {
  name: string;
  logoUrl: string | null;
  mobile?: boolean;
}) {
  return (
    <div
      className={
        mobile
          ? "grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-white/20 bg-white/95"
          : "grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      }
    >
      {logoUrl ? (
        <SignedImage
          bucket="shop-logos"
          path={logoUrl}
          alt={name}
          className="h-full w-full object-contain"
        />
      ) : (
        <Store className={mobile ? "h-7 w-7 text-primary" : "h-7 w-7 text-muted-foreground"} />
      )}
    </div>
  );
}

function HoursDetails({
  operatingHours,
  openStatus,
  mobile = false,
}: {
  operatingHours: unknown;
  openStatus: {
    isOpen: boolean;
  } | null;
  mobile?: boolean;
}) {
  if (!openStatus) {
    return null;
  }

  return (
    <details
      className={
        mobile
          ? "mt-4 border-t border-border pt-3 text-xs"
          : "mt-5 border-t border-border pt-4 text-[12px]"
      }
    >
      <summary
        className={
          openStatus.isOpen
            ? "cursor-pointer font-bold text-success"
            : "cursor-pointer font-bold text-destructive"
        }
      >
        {openStatus.isOpen ? "Open now" : "Closed"} · View hours
      </summary>

      <ul className="mt-3 max-w-[520px] space-y-1.5 text-muted-foreground">
        {DAYS.map((day) => {
          const hours = (
            operatingHours as Record<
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

              <span>{!hours || hours.closed ? "Closed" : `${hours.open}–${hours.close}`}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function PublicInventory({
  parts,
  isPending,
  isError,
  isFetching,
  onRetry,
  mobile = false,
}: {
  parts: Array<{
    id: string;
    name: string;
    price: number;
    photo_urls: string[];
    quantity: number;
  }>;
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  onRetry: () => void;
  mobile?: boolean;
}) {
  if (isError) {
    return (
      <Notice
        tone="error"
        title="Couldn't load available parts"
        description="The shop is available, but its inventory couldn't be loaded."
        action={
          <Button size="sm" disabled={isFetching} onClick={onRetry}>
            {isFetching ? "Retrying…" : "Try again"}
          </Button>
        }
      />
    );
  }

  if (isPending) {
    return (
      <div className={mobile ? "grid grid-cols-2 gap-3" : "grid grid-cols-3 gap-4 xl:grid-cols-4"}>
        {Array.from({
          length: mobile ? 4 : 8,
        }).map((_, index) => (
          <Skeleton
            key={index}
            className={mobile ? "h-44 rounded-xl" : "aspect-[4/5] rounded-xl"}
          />
        ))}
      </div>
    );
  }

  if (parts.length === 0) {
    return (
      <EmptyState
        title="No available parts right now"
        description="This shop does not currently have any available listings."
      />
    );
  }

  return (
    <div className={mobile ? "grid grid-cols-2 gap-3" : "grid grid-cols-3 gap-4 xl:grid-cols-4"}>
      {parts.map((part) => (
        <PublicPartCard key={part.id} part={part} />
      ))}
    </div>
  );
}

function PublicPartCard({
  part,
}: {
  part: {
    id: string;
    name: string;
    price: number;
    photo_urls: string[];
    quantity: number;
  };
}) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <SignedImage
          bucket="part-photos"
          path={part.photo_urls[0]}
          alt={part.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="p-3">
        <h3 className="line-clamp-2 text-[13px] font-extrabold leading-snug">{part.name}</h3>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
          <p className="text-[16px] font-extrabold tabular-nums text-primary">
            {formatPeso(part.price)}
          </p>

          <span className="rounded-full bg-success-soft px-2 py-1 text-[10px] font-bold text-success">
            {part.quantity} in stock
          </span>
        </div>
      </div>
    </article>
  );
}

function PublicShopLoading() {
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[1220px] px-4 py-6 md:px-6 lg:px-8 lg:py-10 xl:px-10">
        <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 lg:border-b lg:border-border lg:pb-10">
          <div>
            <div className="flex gap-5">
              <Skeleton className="h-24 w-24 rounded-2xl" />

              <div className="flex-1 space-y-3 pt-2">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-full max-w-[480px]" />
                <Skeleton className="h-4 w-full max-w-[360px]" />
              </div>
            </div>

            <Skeleton className="mt-8 h-20 max-w-[620px] rounded-xl" />
          </div>

          <Skeleton className="h-48 rounded-2xl" />
        </div>

        <div className="space-y-3 lg:hidden">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>

        <div className="mt-8">
          <Skeleton className="h-7 w-40" />

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4 xl:grid-cols-4">
            {Array.from({
              length: 8,
            }).map((_, index) => (
              <Skeleton key={index} className="aspect-[4/5] rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <main className="mx-auto w-full max-w-[760px] px-4 py-8 md:px-6 lg:py-12">{children}</main>
    </div>
  );
}

function computeOpenStatus(hours: OperatingHours | null | undefined) {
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
