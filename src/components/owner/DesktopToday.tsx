import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { CheckCircle2, ChevronRight, ImageOff, MapPinOff, Plus, Store } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PremiumCrown } from "@/components/FeaturedBadge";
import { Notice } from "@/components/Notice";
import { ActivityTrendChart, LineKey } from "@/components/owner/ActivityTrend";
import { PartRow } from "@/components/owner/PartRow";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { StatusText } from "@/components/system/StatusText";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useAnalytics } from "@/hooks/useAnalytics";
import { useAttentionQueue } from "@/hooks/useAttentionQueue";
import type { Part } from "@/hooks/useParts";
import type { Shop } from "@/hooks/useShop";
import { FREE_PART_LIMIT } from "@/hooks/useSubscription";
import { useStockChange } from "@/hooks/useStockChange";
import { TREND_SERIES, trendSummary, trendTotals } from "@/lib/activity-trend";
import { stockState } from "@/lib/stock-state";
import { cn } from "@/lib/utils";

const QUEUE_LIMIT = 8;

/**
 * Today at 1024px and up. It answers "what is happening with my shop right now, and what should
 * I do next?", in that order: who and whether Riders can find the shop, what needs doing, and the
 * state of the stock. Analytics are not a dashboard here: a small 7-day preview of raw counts
 * leads into Insights, which owns the analysis.
 */
export function DesktopToday({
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
  const { queue, firstStockFilter } = useAttentionQueue(parts);

  const counts = useMemo(() => {
    const result = { total: parts.length, in: 0, low: 0, out: 0, noPhoto: 0 };

    for (const part of parts) {
      result[stockState(part)] += 1;

      if ((part.photo_urls?.length ?? 0) === 0) {
        result.noPhoto += 1;
      }
    }

    return result;
  }, [parts]);

  const availableCount = parts.filter((part) => part.is_available && part.quantity > 0).length;

  const missingLocation = shop.latitude == null || shop.longitude == null;
  // With no parts at all, the status line and the empty state already say what to do.
  const notDiscoverable = !partsPending && !partsFailed && availableCount === 0 && parts.length > 0;
  const showLimitNotice = tier === "free" && counts.total >= FREE_PART_LIMIT - 5;

  const hasNotice = missingLocation || notDiscoverable || showLimitNotice || !shop.is_active;

  // The same condition the Rider search applies: the shop is switched on and at least one part is
  // available with a quantity above zero. Distance and radius are the Rider's, so this says
  // "listed", not "found".
  const listed = partsPending || partsFailed ? null : shop.is_active && availableCount > 0;

  const visibleQueue = queue.slice(0, QUEUE_LIMIT);

  return (
    <AppShell title="Today">
      <div className="@container mx-auto w-full max-w-[84rem] px-4 pb-10 pt-2 md:px-6 lg:px-8">
        <section
          aria-label="Shop and visibility"
          className="grid items-center gap-x-8 gap-y-4 rounded-card bg-card p-5 shadow-rest lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
        >
          <div className="flex min-w-0 items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-surface-muted">
              {logo ? (
                <img src={logo} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-foreground-tertiary">
                  <Store className="h-6 w-6" aria-hidden />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="line-clamp-2 break-words text-[20px] font-title leading-tight text-foreground">
                  {shop.name ?? "Your shop"}
                </h2>

                {tier === "premium" && <PremiumCrown className="shrink-0 text-muted-foreground" />}
              </div>

              <p className="mt-0.5 truncate text-meta text-muted-foreground">
                {tier === "premium" ? "Premium plan" : "Free plan"}
                {shop.address ? ` · ${shop.address}` : ""}
              </p>
            </div>
          </div>

          <div className="min-w-0" aria-live="polite">
            {listed == null ? (
              partsPending ? (
                <div className="space-y-2">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-4 w-full max-w-sm" />
                </div>
              ) : null
            ) : (
              <>
                <StatusText tone={listed ? "ok" : "warn"} className="text-[15px]">
                  {listed ? "Listed in Customer search" : "Not listed in Customer search"}
                </StatusText>

                <p className="mt-1 text-meta text-muted-foreground">
                  {listed
                    ? `${availableCount} ${availableCount === 1 ? "part is" : "parts are"} in stock and available. Customers see them in search while your shop is switched on.`
                    : !shop.is_active
                      ? "Your shop is switched off in Shop profile, so Customers can't see it or its parts."
                      : parts.length === 0
                        ? "Add your first part to get listed."
                        : "No part is available with a quantity above zero."}
                </p>
              </>
            )}
          </div>
        </section>

        {hasNotice && (
          <div className="mt-5 space-y-3">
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

        {/* The side column appears only when the queue keeps room for single-line rows. This is a
            container query because the sidebar can be collapsed, which changes the width. */}
        <div className="mt-6 grid gap-6 @min-[1032px]:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0 space-y-6">
            <section aria-labelledby="needs-attention">
              {partsFailed ? (
                <>
                  <h2 id="needs-attention" className="section-title mb-3">
                    Needs attention
                  </h2>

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
                </>
              ) : partsPending ? (
                <>
                  <h2 id="needs-attention" className="section-title mb-3">
                    Needs attention
                  </h2>

                  <div className="rounded-card bg-card shadow-rest">
                    {[1, 2, 3].map((item) => (
                      <div key={item} className="flex gap-3 px-5 py-3.5">
                        <Skeleton className="h-14 w-14 shrink-0" />

                        <div className="min-w-0 flex-1 space-y-2 py-1">
                          <Skeleton className="h-4 w-2/3" />
                          <Skeleton className="h-3.5 w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : parts.length === 0 ? (
                <>
                  <h2 id="needs-attention" className="section-title mb-3">
                    Needs attention
                  </h2>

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
                </>
              ) : (
                <GroupedList>
                  <GroupedListItem className="px-5 py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 id="needs-attention" className="section-title">
                        Needs attention
                      </h2>

                      {queue.length > 0 && (
                        <span className="text-meta tabular-nums text-muted-foreground">
                          {queue.length} {queue.length === 1 ? "part" : "parts"}
                        </span>
                      )}
                    </div>

                    {queue.length > 0 && (
                      <p className="mt-0.5 text-meta text-muted-foreground">
                        Out of stock first, then running low, then listings with no photo.
                      </p>
                    )}
                  </GroupedListItem>

                  {queue.length === 0 ? (
                    <GroupedListItem className="px-5 py-6">
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          className="mt-0.5 h-5 w-5 shrink-0 text-success"
                          aria-hidden
                        />

                        <div>
                          <p className="text-name text-foreground">
                            Nothing needs attention right now
                          </p>
                          <p className="mt-0.5 text-meta text-muted-foreground">
                            No part is out of stock or running low, and every listing has a photo.
                          </p>
                        </div>
                      </div>
                    </GroupedListItem>
                  ) : (
                    visibleQueue.map(({ part, kind }) => (
                      <GroupedListItem key={part.id} inset={68} className="px-5 py-3">
                        <PartRow
                          part={part}
                          mode={kind === "photo" ? "photo" : "stock"}
                          onQuantity={(next) => changeQuantity(part.id, next)}
                        />
                      </GroupedListItem>
                    ))
                  )}

                  {queue.length > QUEUE_LIMIT && (
                    <GroupedListItem className="p-0">
                      <Link
                        to="/inventory"
                        search={firstStockFilter ? { filter: firstStockFilter } : {}}
                        className="group flex min-h-12 items-center justify-between gap-3 rounded-b-card px-5 py-3 text-[14px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        {firstStockFilter
                          ? `See all ${firstStockFilter === "out" ? "out of stock" : "low stock"} in Stock`
                          : `Open Stock (${queue.length - QUEUE_LIMIT} more)`}

                        <ChevronRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </Link>
                    </GroupedListItem>
                  )}
                </GroupedList>
              )}
            </section>

            <PerformanceTrend shopId={shop.id} />
          </div>

          <div className="grid min-w-0 content-start gap-6 @min-[640px]:grid-cols-2 @min-[1032px]:grid-cols-1">
            <InventoryHealth counts={counts} pending={partsPending} failed={partsFailed} />

            <section
              aria-labelledby="quick-actions"
              className="rounded-card bg-card p-5 shadow-rest"
            >
              <h2 id="quick-actions" className="section-title">
                Quick actions
              </h2>

              <div className="mt-3 space-y-1">
                <Button asChild className="w-full">
                  <Link to="/parts/new">
                    <Plus aria-hidden />
                    Add part
                  </Link>
                </Button>

                <ActionLink to="/inventory" label="Manage stock" />
                <ActionLink to="/shop" label="Edit shop profile" />
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function ActionLink({ to, label }: { to: "/inventory" | "/shop"; label: string }) {
  return (
    <Link
      to={to}
      className="group flex h-10 items-center justify-between gap-3 rounded-control px-3 text-[14px] font-semibold text-foreground transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}

      <ChevronRight
        className="h-4 w-4 text-foreground-tertiary transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}

function InventoryHealth({
  counts,
  pending,
  failed,
}: {
  counts: { total: number; in: number; low: number; out: number; noPhoto: number };
  pending: boolean;
  failed: boolean;
}) {
  return (
    <section aria-labelledby="inventory-health" className="rounded-card bg-card p-5 shadow-rest">
      <h2 id="inventory-health" className="section-title">
        Inventory
      </h2>

      {failed ? (
        <p className="mt-2 text-meta text-muted-foreground">
          Inventory counts aren't available right now.
        </p>
      ) : pending ? (
        <div className="mt-3 space-y-2.5">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : (
        <>
          <p className="mt-1 text-meta text-muted-foreground">
            <span className="text-[20px] font-bold leading-none tabular-nums text-foreground">
              {counts.total}
            </span>{" "}
            {counts.total === 1 ? "part" : "parts"} listed
          </p>

          <ul className="mt-3 space-y-0.5">
            <CountRow label="In stock" tone="ok" value={counts.in} filter="in" />
            <CountRow label="Low stock" tone="warn" value={counts.low} filter="low" />
            <CountRow label="Out of stock" tone="bad" value={counts.out} filter="out" />
          </ul>

          {counts.noPhoto > 0 && (
            <p className="mt-3 flex items-center gap-2 px-3 text-meta text-muted-foreground">
              <ImageOff className="h-4 w-4 shrink-0" aria-hidden />
              <span>
                <span className="font-semibold tabular-nums text-foreground">{counts.noPhoto}</span>{" "}
                {counts.noPhoto === 1 ? "listing has" : "listings have"} no photo
              </span>
            </p>
          )}
        </>
      )}
    </section>
  );
}

function CountRow({
  label,
  tone,
  value,
  filter,
}: {
  label: string;
  tone: "ok" | "warn" | "bad";
  value: number;
  filter: "in" | "low" | "out";
}) {
  return (
    <li>
      <Link
        to="/inventory"
        search={{ filter }}
        className="group flex h-10 items-center justify-between gap-3 rounded-control px-3 transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <StatusText tone={tone} className="text-[14px]">
          {label}
        </StatusText>

        <span
          className={cn(
            "text-[15px] font-bold tabular-nums",
            value === 0 ? "text-foreground-tertiary" : "text-foreground",
          )}
        >
          {value}
        </span>
      </Link>
    </li>
  );
}

/**
 * A compact preview of the last seven days of recorded activity, with the same lines and colours
 * as the Insights performance trend. Raw counts only: the same Rider can be counted more than once,
 * so there is no rate, no comparison and no conclusion here, and no period switch (that is
 * Insights). It uses the 7-day query that Insights' default period shares, so there is one request.
 */
function PerformanceTrend({ shopId }: { shopId: string }) {
  const { data: analytics, isPending, isError, refetch, isFetching } = useAnalytics(shopId, "7d");

  const totals = analytics ? trendTotals(analytics) : null;
  const points = analytics?.performance_series ?? [];
  const hasActivity = !!totals && TREND_SERIES.some((series) => totals[series.key] > 0);

  return (
    <section aria-labelledby="performance-trend" className="rounded-card bg-card p-5 shadow-rest">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="performance-trend" className="section-title">
            Performance trend
          </h2>

          <p className="mt-0.5 text-meta text-muted-foreground">
            Raw counts of recorded activity, last 7 days.
          </p>
        </div>

        <Link
          to="/insights"
          className="group -mr-2 inline-flex h-9 shrink-0 items-center gap-1 rounded-control px-2 text-[14px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Open Insights
          <ChevronRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </div>

      {isError ? (
        <div className="mt-4">
          <p className="text-meta text-muted-foreground">Activity couldn't load.</p>

          <Button
            size="xs"
            variant="secondary"
            className="mt-2"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Retrying…" : "Try again"}
          </Button>
        </div>
      ) : isPending || !analytics || !totals ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-5 w-2/3" />
        </div>
      ) : !hasActivity ? (
        <p className="mt-4 rounded-card bg-surface-muted p-4 text-meta text-muted-foreground">
          No activity was recorded in the last 7 days.
        </p>
      ) : (
        <>
          <ActivityTrendChart
            className="mt-4"
            points={points}
            summary={trendSummary(totals, "7 days", points)}
          />

          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {TREND_SERIES.map((series) => (
              <li key={series.key} className="flex items-center gap-2 text-[14px]">
                <LineKey color={series.color} />
                <span className="text-muted-foreground">{series.label}</span>
                <span className="font-bold tabular-nums text-foreground">
                  {totals[series.key].toLocaleString("en-PH")}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
