import { BoltPinWatermark } from "@/components/brand/Partrove";
import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ChevronRight, Eye, EyeOff, MapPinOff, Plus } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PremiumCrown } from "@/components/FeaturedBadge";
import { Notice } from "@/components/Notice";
import { ActivityTrendChart, LineKey } from "@/components/owner/ActivityTrend";
import { OwnerBell } from "@/components/owner/OwnerBell";
import { PartRow } from "@/components/owner/PartRow";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import type { Part } from "@/hooks/useParts";
import type { Shop } from "@/hooks/useShop";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useAttentionQueue } from "@/hooks/useAttentionQueue";
import { FREE_PART_LIMIT } from "@/hooks/useSubscription";
import { useStockChange } from "@/hooks/useStockChange";
import { TREND_SERIES, trendSummary, trendTotals } from "@/lib/activity-trend";
import { stockState } from "@/lib/stock-state";
import { cn } from "@/lib/utils";

const QUEUE_LIMIT = 6;

/**
 * Today on phones and tablets: what needs the seller's attention, the state of the stock, and
 * whether Riders can see the shop. The stock and the queue are read from the shop and its parts.
 * The only analytics is the small "Last 7 days" card, which reads the 7-day summary that Insights
 * shares (one request); the analysis itself lives on Insights.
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

  const { queue, firstStockFilter } = useAttentionQueue(parts);

  const visibleQueue = queue.slice(0, QUEUE_LIMIT);

  const missingLocation = shop.latitude == null || shop.longitude == null;
  // With no parts at all, the status line and the empty state already say what to do.
  const notDiscoverable = !partsPending && !partsFailed && availableCount === 0 && parts.length > 0;
  const showLimitNotice = tier === "free" && counts.total >= FREE_PART_LIMIT - 5;

  const hasNotice = missingLocation || notDiscoverable || showLimitNotice || !shop.is_active;

  const visibility = partsPending || partsFailed ? null : shop.is_active && availableCount > 0;

  return (
    <AppShell>
      <header className="pt-safe relative isolate overflow-hidden bg-primary text-primary-foreground">
        <BoltPinWatermark className="-right-12 top-10 h-44 w-44" />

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

            <OwnerBell tone="onDark" className="-mr-2" />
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
                  {visibility ? "Listed in Customer search" : "Not listed in Customer search"}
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
                description="Customers can't see your shop or its parts until you turn it back on."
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
                description="Add a map location so Customers can see accurate distance and map results."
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
                title="Your shop isn't listed in Customer search yet"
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
                description="Premium removes the listing cap and gives your parts priority in Customer search."
                action={
                  <Button asChild size="sm" variant="secondary">
                    <Link to="/pricing">See Premium</Link>
                  </Button>
                }
              />
            )}
          </div>
        )}

        {/* Phones: stock overview, then the queue, then the Last 7 days preview. Tablets: the
            overview and the preview share a row above a full-width queue, whose rows then run
            single-line. */}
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
                illustration
                title="No parts listed yet"
                description="Add your first part to start your inventory. Your shop is listed in Customer search once a part is available with a quantity above zero."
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
                title="Nothing needs attention right now"
                description="No part is out of stock or running low, and every listing has a photo."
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

          <section
            aria-labelledby="last-seven-days"
            className="order-3 flex flex-col md:order-none md:col-start-2 md:row-start-1"
          >
            <LastSevenDays shopId={shop.id} />
          </section>
        </div>
      </div>
    </AppShell>
  );
}

/**
 * A small preview of the last seven days of recorded activity: three raw counts, a bare sparkline
 * and a way into Insights. It is not the Insights screen: no period switch, no contact breakdown,
 * no top parts. Counts are raw (the same Rider can repeat), so nothing here is a rate or a verdict.
 */
function LastSevenDays({ shopId }: { shopId: string }) {
  const { data: analytics, isPending, isError, refetch, isFetching } = useAnalytics(shopId, "7d");

  const totals = analytics ? trendTotals(analytics) : null;
  const points = analytics?.performance_series ?? [];
  const hasActivity = !!totals && TREND_SERIES.some((series) => totals[series.key] > 0);

  return (
    <Card className="flex flex-1 flex-col p-4">
      <h2 id="last-seven-days" className="section-title">
        Last 7 days
      </h2>

      <p className="mt-0.5 text-meta text-muted-foreground">Raw counts of recorded activity.</p>

      {isError ? (
        <div className="mt-3">
          <p className="text-meta text-muted-foreground">Activity couldn't load.</p>

          <Button
            size="sm"
            variant="secondary"
            className="mt-2"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Retrying…" : "Try again"}
          </Button>
        </div>
      ) : isPending || !analytics || !totals ? (
        <div className="mt-3 space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : (
        <>
          {/* Subgrid: the three labels share one row height (Search impressions may wrap) and the
              three values share the next row, so the numbers sit on one baseline. */}
          <dl className="mt-3 grid grid-cols-3 gap-x-2 gap-y-1">
            {TREND_SERIES.map((series) => (
              <div key={series.key} className="grid min-w-0 grid-rows-subgrid row-span-2">
                <dt className="flex items-start gap-1.5 text-label leading-tight text-muted-foreground">
                  <LineKey color={series.color} className="mt-[0.45em] w-3" />
                  {series.label}
                </dt>

                <dd className="text-[22px] font-bold leading-none tabular-nums text-foreground">
                  {totals[series.key].toLocaleString("en-PH")}
                </dd>
              </div>
            ))}
          </dl>

          {!hasActivity && (
            <p className="mt-3 text-meta text-muted-foreground">
              No activity was recorded in the last 7 days. Counts appear here as Customers view your
              shop and parts.
            </p>
          )}

          {hasActivity && (
            <ActivityTrendChart
              compact
              className="mt-3"
              points={points}
              summary={trendSummary(totals, "7 days", points)}
            />
          )}
        </>
      )}

      <div className="mt-auto pt-3">
        <Link
          to="/insights"
          className="group -mx-2 flex h-11 items-center justify-between gap-3 rounded-control px-2 text-[14px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Open Insights
          <ChevronRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </div>
    </Card>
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
