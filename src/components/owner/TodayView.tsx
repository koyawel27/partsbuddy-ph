import { Link } from "@tanstack/react-router";
import { useMemo, useRef } from "react";
import { ChevronRight, Eye, EyeOff, LineChart, MapPinOff, Plus } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PremiumCrown } from "@/components/FeaturedBadge";
import { Notice } from "@/components/Notice";
import { OwnerBell } from "@/components/owner/OwnerBell";
import { PartRow } from "@/components/owner/PartRow";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import type { Part } from "@/hooks/useParts";
import type { Shop } from "@/hooks/useShop";
import { FREE_PART_LIMIT } from "@/hooks/useSubscription";
import { useStockChange } from "@/hooks/useStockChange";
import { stockState } from "@/lib/stock-state";
import { cn } from "@/lib/utils";

const QUEUE_LIMIT = 6;

type QueueKind = "out" | "low" | "photo";

const KIND_RANK: Record<QueueKind, number> = { out: 0, low: 1, photo: 2 };

/**
 * Today on phones and tablets: what needs the seller's attention, the state of the stock, and
 * whether Riders can see the shop. Everything shown is read from the shop and its parts; no
 * analytics are loaded here (they live on Insights).
 */
export function TodayView({
  shop,
  parts,
  partsPending,
  partsFailed,
  partsFetching,
  refetchParts,
  tier,
  logo,
}: {
  shop: Shop;
  parts: Part[];
  partsPending: boolean;
  partsFailed: boolean;
  partsFetching: boolean;
  refetchParts: () => void;
  tier: "free" | "premium";
  logo: string | null;
}) {
  const { changeQuantity } = useStockChange(shop.id, parts);

  const counts = useMemo(() => {
    const result = { total: parts.length, in: 0, low: 0, out: 0 };

    for (const part of parts) {
      result[stockState(part)] += 1;
    }

    return result;
  }, [parts]);

  const availableCount = parts.filter((part) => part.is_available && part.quantity > 0).length;

  // A part stays in the queue, in its first position, while this screen is open, even after
  // the seller restocks it. Its status text updates in place, so rows don't jump under the
  // thumb as + is tapped.
  const seen = useRef(new Map<string, QueueKind>());

  const queue = useMemo(() => {
    for (const part of parts) {
      if (seen.current.has(part.id)) continue;

      const state = stockState(part);

      if (state === "out") seen.current.set(part.id, "out");
      else if (state === "low") seen.current.set(part.id, "low");
      else if ((part.photo_urls?.length ?? 0) === 0) seen.current.set(part.id, "photo");
    }

    return parts
      .flatMap((part) => {
        const kind = seen.current.get(part.id);
        return kind ? [{ part, kind }] : [];
      })
      .sort(
        (a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind] || a.part.name.localeCompare(b.part.name),
      );
  }, [parts]);

  const visibleQueue = queue.slice(0, QUEUE_LIMIT);

  const firstStockFilter = queue.some((item) => item.kind === "out")
    ? ("out" as const)
    : queue.some((item) => item.kind === "low")
      ? ("low" as const)
      : undefined;

  const missingLocation = shop.latitude == null || shop.longitude == null;
  // With no parts at all, the status line and the empty state already say what to do.
  const notDiscoverable = !partsPending && !partsFailed && availableCount === 0 && parts.length > 0;
  const showLimitNotice = tier === "free" && counts.total >= FREE_PART_LIMIT - 5;

  const hasNotice = missingLocation || notDiscoverable || showLimitNotice || !shop.is_active;

  const visibility = partsPending || partsFailed ? null : shop.is_active && availableCount > 0;

  return (
    <AppShell>
      <header className="pt-safe bg-primary text-primary-foreground">
        <div className="px-4 pb-5 pt-2 md:px-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-primary-foreground/15">
              {logo ? (
                <img src={logo} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-base font-bold">
                  {shop.name?.[0] ?? "P"}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-meta text-primary-foreground/85">Today</p>

              <div className="flex min-w-0 items-center gap-1.5">
                <h1 className="line-clamp-2 break-words font-title text-[22px] leading-tight">
                  {shop.name ?? "Your shop"}
                </h1>

                {tier === "premium" && <PremiumCrown className="shrink-0" />}
              </div>
            </div>

            <OwnerBell tone="onPetrol" className="-mr-2" />
          </div>

          <div className="mt-4 min-h-[2.5rem]" aria-live="polite">
            {visibility == null ? (
              partsPending ? (
                <Skeleton className="h-5 w-40 bg-primary-foreground/15" />
              ) : null
            ) : (
              <>
                <p className="flex items-center gap-2 text-[15px] font-semibold">
                  {visibility ? (
                    <Eye className="h-[18px] w-[18px]" aria-hidden />
                  ) : (
                    <EyeOff className="h-[18px] w-[18px]" aria-hidden />
                  )}
                  {visibility ? "Visible to Riders" : "Hidden from Riders"}
                </p>

                <p className="mt-0.5 pl-[26px] text-meta text-primary-foreground/85">
                  {visibility
                    ? `${availableCount} ${availableCount === 1 ? "part" : "parts"} in stock`
                    : !shop.is_active
                      ? "Your shop is switched off in Shop profile."
                      : "No part is available with a quantity above zero."}
                </p>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 pb-6 pt-4 md:px-6 md:pt-5">
        {hasNotice && (
          <div className="mb-4 space-y-3">
            {!shop.is_active && (
              <Notice
                tone="warning"
                title="Your shop is switched off"
                description="Riders can't see your shop or its parts until you turn it back on."
                action={
                  <Button asChild size="sm">
                    <Link to="/shop">Open Shop profile</Link>
                  </Button>
                }
              />
            )}

            {missingLocation && (
              <Notice
                tone="warning"
                title="Shop location not confirmed"
                description="Add a map location so Riders can see accurate distance and map results."
                action={
                  <Button asChild size="sm" variant="secondary">
                    <Link to="/shop" hash="location">
                      <MapPinOff aria-hidden />
                      Confirm location
                    </Link>
                  </Button>
                }
              />
            )}

            {notDiscoverable && (
              <Notice
                tone="warning"
                title="Your shop is not yet visible in Rider discovery"
                description="Add at least one available part with a quantity greater than zero."
                action={
                  <Button asChild size="sm">
                    <Link to="/parts/new">Add Part</Link>
                  </Button>
                }
              />
            )}

            {showLimitNotice && (
              <Notice
                tone="warning"
                title={
                  counts.total >= FREE_PART_LIMIT
                    ? `You've reached the ${FREE_PART_LIMIT}-part free limit`
                    : `${FREE_PART_LIMIT - counts.total} listing slots left on Free`
                }
                description="Premium removes the listing cap and gives your parts priority in Rider search."
                action={
                  <Button asChild size="sm" variant="secondary">
                    <Link to="/pricing">See Premium</Link>
                  </Button>
                }
              />
            )}
          </div>
        )}

        {/* Phones: stock overview, then the queue, then Insights. Tablets: the overview and
            Insights share a row above a full-width queue, whose rows then run single-line. */}
        <div className="flex flex-col gap-5 md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-x-5 md:gap-y-6">
          <section
            aria-labelledby="stock-overview"
            className="order-1 md:order-none md:col-start-1 md:row-start-1"
          >
            <h2 id="stock-overview" className="sr-only">
              Stock overview
            </h2>

            {partsFailed ? null : partsPending ? (
              <Skeleton className="h-[5.5rem] rounded-card" />
            ) : (
              <Card className="grid h-full grid-cols-4 gap-1 p-1.5">
                <StockStat label="Parts" value={counts.total} />
                <StockStat label="In stock" value={counts.in} filter="in" />
                <StockStat
                  label="Low"
                  value={counts.low}
                  filter="low"
                  tone={counts.low > 0 ? "warn" : undefined}
                />
                <StockStat
                  label="Out"
                  value={counts.out}
                  filter="out"
                  tone={counts.out > 0 ? "bad" : undefined}
                />
              </Card>
            )}
          </section>

          <section
            aria-labelledby="needs-attention"
            className="order-2 md:order-none md:col-span-2 md:row-start-2"
          >
            <div className="mb-2.5 flex items-baseline justify-between gap-3">
              <h2 id="needs-attention" className="section-title">
                Needs attention
              </h2>

              {!partsPending && !partsFailed && queue.length > 0 && (
                <span className="text-meta tabular-nums text-muted-foreground">{queue.length}</span>
              )}
            </div>

            {partsFailed ? (
              <Notice
                tone="error"
                title="Inventory couldn't load"
                description="Your inventory data couldn't be loaded. Existing parts are unchanged."
                action={
                  <Button size="sm" disabled={partsFetching} onClick={() => refetchParts()}>
                    {partsFetching ? "Retrying…" : "Try again"}
                  </Button>
                }
              />
            ) : partsPending ? (
              <div className="rounded-card bg-card shadow-rest">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex gap-3 px-4 py-3">
                    <Skeleton className="h-14 w-14 shrink-0" />

                    <div className="min-w-0 flex-1 space-y-2 py-1">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3.5 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : parts.length === 0 ? (
              <EmptyState
                title="No parts yet"
                description="Add your first part to start building your inventory."
                action={
                  <Button asChild>
                    <Link to="/parts/new">
                      <Plus aria-hidden />
                      Add first part
                    </Link>
                  </Button>
                }
              />
            ) : queue.length === 0 ? (
              <Notice
                tone="success"
                title="All stock levels are healthy"
                description="Nothing needs restocking and every listing has a photo."
              />
            ) : (
              <>
                <GroupedList>
                  {visibleQueue.map(({ part, kind }) => (
                    <GroupedListItem key={part.id} inset={68} className="py-2.5">
                      <PartRow
                        part={part}
                        mode={kind === "photo" ? "photo" : "stock"}
                        onQuantity={(next) => changeQuantity(part.id, next)}
                      />
                    </GroupedListItem>
                  ))}
                </GroupedList>

                {queue.length > QUEUE_LIMIT && (
                  <Button asChild variant="secondary" className="mt-3 w-full">
                    <Link
                      to="/inventory"
                      search={firstStockFilter ? { filter: firstStockFilter } : {}}
                    >
                      {firstStockFilter
                        ? `See all in Stock`
                        : `Open Stock (${queue.length - QUEUE_LIMIT} more)`}
                    </Link>
                  </Button>
                )}
              </>
            )}
          </section>

          <section className="order-3 md:order-none md:col-start-2 md:row-start-1">
            <GroupedList className="h-full">
              <GroupedListItem className="p-0">
                <Link
                  to="/insights"
                  className="group flex min-h-16 items-center gap-3 rounded-card px-4 py-3 transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <LineChart className="h-5 w-5 shrink-0 text-primary" aria-hidden />

                  <span className="min-w-0 flex-1">
                    <span className="block text-name text-foreground">Insights</span>
                    <span className="block text-meta text-muted-foreground">
                      Shop views, contact clicks and top parts
                    </span>
                  </span>

                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-foreground-tertiary transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </GroupedListItem>
            </GroupedList>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function StockStat({
  label,
  value,
  filter,
  tone,
}: {
  label: string;
  value: number;
  filter?: "in" | "low" | "out";
  tone?: "warn" | "bad";
}) {
  return (
    <Link
      to="/inventory"
      search={filter ? { filter } : {}}
      className="flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 rounded-touch px-1 text-center transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className={cn(
          "text-[22px] font-bold leading-none tabular-nums",
          tone === "warn"
            ? "text-warning"
            : tone === "bad"
              ? "text-destructive"
              : "text-foreground",
        )}
      >
        {value}
      </span>

      <span className="text-label text-muted-foreground">{label}</span>
    </Link>
  );
}
