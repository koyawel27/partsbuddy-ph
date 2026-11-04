import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Boxes, ChevronLeft, ChevronRight, Loader2, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { PartRow } from "@/components/owner/PartRow";
import { StockTable, type StockSort } from "@/components/owner/StockTable";
import { Chip } from "@/components/system/Chip";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { useSession } from "@/hooks/useAuth";
import { useEnterMotion } from "@/hooks/useEnterMotion";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useDeletePart, useShopParts } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { useStockChange } from "@/hooks/useStockChange";
import { requireShopOwner } from "@/lib/route-guards";
import { stockState } from "@/lib/stock-state";
import { cleanupUserFiles } from "@/lib/storage";

const FILTERS = ["all", "in", "low", "out"] as const;

type Filter = (typeof FILTERS)[number];

export const Route = createFileRoute("/_authenticated/inventory")({
  beforeLoad: requireShopOwner,

  // Today links straight to a stock state (for example /inventory?filter=out).
  validateSearch: (search: Record<string, unknown>): { filter?: Exclude<Filter, "all"> } => {
    const filter = search.filter;

    // The router merges what this returns over the raw search, so an unknown value has to be
    // overwritten with `undefined`; returning `{}` would leave "?filter=bogus" in place.
    return filter === "in" || filter === "low" || filter === "out"
      ? { filter }
      : { filter: undefined };
  },

  head: () => ({
    meta: [
      { title: "Stock — Partrove" },
      {
        name: "description",
        content: "Search, filter, and update your shop's parts inventory.",
      },
      {
        property: "og:title",
        content: "Stock — Partrove",
      },
      {
        property: "og:description",
        content: "Search, filter, and update your shop's parts inventory.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),

  component: Inventory,
});

const FILTER_LABEL: Record<Filter, string> = {
  all: "All",
  in: "In stock",
  low: "Low stock",
  out: "Out",
};

const EMPTY_FILTER_COPY: Record<Exclude<Filter, "all">, { title: string; description: string }> = {
  in: {
    title: "No parts in stock",
    description: "Every part is running low or out of stock right now.",
  },
  low: {
    title: "No parts running low",
    description: "No part is at or below its low-stock threshold.",
  },
  out: {
    title: "No parts out of stock",
    description: "Every part has at least one in stock.",
  },
};

type Sort = StockSort;

const SORT_LABEL: Record<Sort, string> = {
  new: "Newest first",
  az: "Name A–Z",
  priceAsc: "Price, low to high",
  priceDesc: "Price, high to low",
};

const MOBILE_PAGE_SIZE = 10;
const DESKTOP_PAGE_SIZE = 20;

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-card bg-card shadow-rest">
      <Skeleton className="h-10 rounded-none" />

      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="flex items-center gap-3 px-5 py-2.5">
          <Skeleton className="h-10 w-10 shrink-0" />

          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function RowSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div className="rounded-card bg-card shadow-rest">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex gap-3 px-4 py-3">
          <Skeleton className="h-14 w-14 shrink-0" />

          <div className="min-w-0 flex-1 space-y-2 py-1">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3.5 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Inventory() {
  const { user } = useSession();

  const {
    data: shop,
    isPending: shopPending,
    isError: shopError,
    refetch: refetchShop,
    isFetching: shopFetching,
  } = useMyShop();

  const {
    data: parts = [],
    isPending: partsPending,
    isError: partsError,
    failureCount: partsFailureCount,
    refetch: refetchParts,
    isFetching: partsFetching,
  } = useShopParts(shop?.id);

  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("new");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const search = Route.useSearch();
  const filter: Filter = search.filter ?? "all";

  const del = useDeletePart();
  const { changeQuantity, warnIfLastAvailable } = useStockChange(shop?.id, parts);
  const navigate = useNavigate();

  // One tree: the dense table on desktop, the touch rows on phones and tablets. Only the
  // visible one mounts, so photos are signed once.
  const isDesktop = useIsDesktop();

  const searchRef = useRef<HTMLInputElement>(null);

  // A filter, sort, search or page change dips the list and settles it. The rows are the same
  // elements, so no focus, stepper state or photo is reset, and the new rows are never delayed.
  const listRef = useRef<HTMLDivElement>(null);
  useEnterMotion(listRef, `${filter}|${sort}|${q.trim()}|${page}`, {
    duration: 140,
    from: 0.4,
    skipFirst: true,
  });

  // "/" jumps to the search field on desktop, unless the seller is already typing or a dialog is
  // open. The table owns the other shortcuts.
  useEffect(() => {
    if (!isDesktop) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.defaultPrevented || deleteId) return;

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }

      event.preventDefault();
      searchRef.current?.focus();
    }

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDesktop, deleteId]);

  function setFilter(next: Filter) {
    navigate({
      to: "/inventory",
      search: next === "all" ? {} : { filter: next },
      replace: true,
    });
  }

  const pageSize = isDesktop ? DESKTOP_PAGE_SIZE : MOBILE_PAGE_SIZE;

  // Text search first, so the filter counts describe what the search found.
  const searched = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);

    if (terms.length === 0) {
      return parts;
    }

    return parts.filter((part) => {
      const searchableText = [
        part.name,
        part.brand ?? "",
        part.category,
        part.condition,
        part.description ?? "",
        ...(part.compatible_models ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return terms.every((term) => searchableText.includes(term));
    });
  }, [parts, q]);

  const counts = useMemo(() => {
    const result = { all: searched.length, in: 0, low: 0, out: 0 };

    for (const part of searched) {
      result[stockState(part)] += 1;
    }

    return result;
  }, [searched]);

  const filtered = useMemo(() => {
    let result = searched;

    if (filter !== "all") {
      result = result.filter((part) => stockState(part) === filter);
    }

    if (sort === "az") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "priceAsc") {
      result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "priceDesc") {
      result = [...result].sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [searched, filter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [q, filter, sort, pageSize]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const pageStart = (page - 1) * pageSize;

  const pageItems = filtered.slice(pageStart, pageStart + pageSize);

  const showingStart = filtered.length === 0 ? 0 : pageStart + 1;

  const showingEnd = Math.min(pageStart + pageSize, filtered.length);

  const partsFailed = partsError || partsFailureCount > 0;

  const availableCount = parts.filter((part) => part.is_available && part.quantity > 0).length;

  if (shopPending) {
    return (
      <AppShell title="Stock">
        <div className="space-y-4 px-4 py-4 lg:px-8 lg:py-6">
          <Skeleton className="h-(--control-height) w-full" />

          <div className="lg:hidden">
            <RowSkeletons />
          </div>

          <div className="hidden lg:block">
            <TableSkeleton />
          </div>
        </div>
      </AppShell>
    );
  }

  if (shopError) {
    return (
      <AppShell title="Stock">
        <div className="px-4 py-4 lg:px-8 lg:py-6">
          <Notice
            tone="error"
            title="Couldn't load your shop"
            description="Your shop data couldn't be loaded. Check your connection and try again."
            action={
              <Button size="sm" disabled={shopFetching} onClick={() => refetchShop()}>
                {shopFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        </div>
      </AppShell>
    );
  }

  if (!shop) {
    return (
      <AppShell title="Stock">
        <div className="px-4 py-4 lg:px-8 lg:py-6">
          <Notice
            tone="warning"
            title="Shop setup required"
            description="Finish setting up your shop before managing inventory."
            action={
              <Button
                size="sm"
                onClick={() =>
                  navigate({
                    to: "/onboarding",
                  })
                }
              >
                Continue setup
              </Button>
            }
          />
        </div>
      </AppShell>
    );
  }

  if (partsFailed) {
    return (
      <AppShell title="Stock">
        <div className="px-4 py-4 lg:px-8 lg:py-6">
          <Notice
            tone="error"
            title="Inventory couldn't load"
            description="Your parts couldn't be loaded. Existing inventory is unchanged."
            action={
              <Button size="sm" disabled={partsFetching} onClick={() => refetchParts()}>
                {partsFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Stock"
      right={
        <Button asChild className="hidden gap-1.5 md:inline-flex lg:hidden">
          <Link to="/parts/new">
            <Plus className="h-4 w-4" />
            Add Part
          </Link>
        </Button>
      }
    >
      <div className="mx-auto w-full max-w-[84rem] px-4 pb-6 pt-2 lg:px-8 lg:pb-10 lg:pt-2">
        {!partsPending && parts.length > 0 && availableCount === 0 && (
          <div className="mt-3 lg:mt-0">
            <Notice
              tone="warning"
              title="Not listed in Customer search"
              description="No part is available with a quantity above zero. Restock a part, or add one."
              action={
                <Button asChild size="sm">
                  <Link to="/parts/new">
                    <Plus className="h-3.5 w-3.5" />
                    Add Part
                  </Link>
                </Button>
              }
            />
          </div>
        )}

        {/* Desktop: search and the stock filters are two groups, not one control. The groups sit 32px
            apart and wrap onto a second line rather than squeeze together. */}
        {!partsPending && parts.length === 0 ? (
          <div className="mt-3 lg:mt-4">
            <EmptyState
              illustration
              icon={<Boxes />}
              title="No parts listed yet"
              description="Add your first part to start your inventory. Your shop is listed in Customer search once a part is available with a quantity above zero."
              action={
                <Button asChild>
                  <Link to="/parts/new">
                    <Plus aria-hidden />
                    Add part
                  </Link>
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <section className="mt-3 lg:mt-4 lg:flex lg:flex-wrap lg:items-center lg:gap-x-8 lg:gap-y-3 lg:rounded-card lg:bg-card lg:p-3 lg:shadow-rest">
              <div className="relative min-w-0 lg:w-72 lg:shrink-0 xl:w-80">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-foreground-tertiary"
                  aria-hidden
                />

                {isDesktop && q === "" && (
                  <kbd
                    aria-hidden
                    className="pointer-events-none absolute right-3 top-1/2 min-w-5 -translate-y-1/2 rounded-[5px] bg-surface-muted px-1.5 py-0.5 text-center font-sans text-[11px] font-semibold leading-none text-muted-foreground"
                  >
                    /
                  </kbd>
                )}

                <Input
                  ref={searchRef}
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  aria-label="Search your parts"
                  value={q}
                  onChange={(event) => setQ(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.currentTarget.blur();
                    }
                  }}
                  placeholder={isDesktop ? "Search your parts" : "Search parts, brands, or models"}
                  aria-keyshortcuts={isDesktop ? "/" : undefined}
                  className="pl-10"
                />
              </div>

              <div
                role="group"
                aria-label="Filter by stock"
                className="no-scrollbar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:mt-0 lg:overflow-visible lg:px-0"
              >
                {FILTERS.map((item) => (
                  <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
                    {FILTER_LABEL[item]}
                    <span
                      className={
                        filter === item
                          ? "tabular-nums text-primary-foreground/85"
                          : "tabular-nums text-foreground-tertiary"
                      }
                    >
                      {counts[item]}
                    </span>
                  </Chip>
                ))}
              </div>
            </section>

            {!partsPending && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="min-w-0 text-meta text-muted-foreground">
                  <span className="font-semibold tabular-nums text-foreground">
                    {filtered.length}
                  </span>{" "}
                  {filtered.length === 1 ? "part" : "parts"}
                  {filtered.length !== parts.length && (
                    <span className="tabular-nums"> of {parts.length}</span>
                  )}
                  {filtered.length > pageSize && (
                    <span className="hidden tabular-nums sm:inline">
                      {" "}
                      · showing {showingStart}–{showingEnd}
                    </span>
                  )}
                  {isDesktop && <span> · {SORT_LABEL[sort]}</span>}
                </p>

                {/* On desktop the Part and Price headers sort the table, so there is one place to do
                it. Phones and tablets keep the select. */}
                {!isDesktop && (
                  <Select value={sort} onValueChange={(value) => setSort(value as Sort)}>
                    <SelectTrigger className="w-[9.5rem] shrink-0" aria-label="Sort parts">
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="new">Newest</SelectItem>

                      <SelectItem value="az">Name A-Z</SelectItem>

                      <SelectItem value="priceAsc">Price ↑</SelectItem>

                      <SelectItem value="priceDesc">Price ↓</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            <div ref={listRef} className="mt-3">
              {partsPending ? (
                <>
                  <div className="lg:hidden">
                    <RowSkeletons />
                  </div>

                  <div className="hidden lg:block">
                    <TableSkeleton />
                  </div>
                </>
              ) : filtered.length === 0 ? (
                // Parts exist, so this is a filtered result and never the first-use state above.
                q.trim() === "" && filter !== "all" ? (
                  <EmptyState
                    compact
                    icon={<Boxes />}
                    title={EMPTY_FILTER_COPY[filter].title}
                    description={EMPTY_FILTER_COPY[filter].description}
                    action={
                      <Button type="button" variant="secondary" onClick={() => setFilter("all")}>
                        Show all parts
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    compact
                    icon={<Search />}
                    title={`No parts match “${q.trim()}”`}
                    description={
                      filter !== "all"
                        ? `Nothing in ${FILTER_LABEL[filter]} matches that search.`
                        : "Check the spelling, or search by name, brand, category or model."
                    }
                    action={
                      <div className="flex flex-wrap justify-center gap-2">
                        <Button type="button" variant="secondary" onClick={() => setQ("")}>
                          Clear search
                        </Button>

                        {filter !== "all" && (
                          <Button type="button" variant="subtle" onClick={() => setFilter("all")}>
                            Show all parts
                          </Button>
                        )}
                      </div>
                    }
                  />
                )
              ) : isDesktop ? (
                <StockTable
                  parts={pageItems}
                  sort={sort}
                  onSortChange={setSort}
                  onDelete={(id) => setDeleteId(id)}
                  onQuantity={(id, next) => changeQuantity(id, next)}
                />
              ) : (
                <GroupedList>
                  {pageItems.map((part) => (
                    <GroupedListItem key={part.id} inset={68} className="py-2.5">
                      <PartRow
                        part={part}
                        onQuantity={(next) => changeQuantity(part.id, next)}
                        onDelete={() => setDeleteId(part.id)}
                      />
                    </GroupedListItem>
                  ))}
                </GroupedList>
              )}
            </div>

            {!partsPending && filtered.length > pageSize && (
              <div className="mt-5 flex items-center justify-between gap-3 lg:justify-center lg:gap-8">
                <Button
                  variant="surface"
                  disabled={page === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="gap-1.5"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <p className="shrink-0 text-meta font-medium text-muted-foreground">
                  Page <span className="font-bold tabular-nums text-foreground">{page}</span> of{" "}
                  <span className="tabular-nums">{totalPages}</span>
                </p>

                <Button
                  variant="surface"
                  disabled={page === totalPages}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  className="gap-1.5"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          // The dialog stays open while the delete is running.
          if (!open && !deleting) {
            setDeleteId(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this part?</AlertDialogTitle>

            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={async (event) => {
                // Keep the dialog open until the delete has finished.
                event.preventDefault();

                if (!deleteId) {
                  return;
                }

                setDeleting(true);

                try {
                  const partToDelete = parts.find((part) => part.id === deleteId);

                  await del.mutateAsync(deleteId);

                  warnIfLastAvailable(deleteId);

                  const cleanupNeeded = !!partToDelete?.photo_urls.length;

                  const cleaned = !cleanupNeeded
                    ? true
                    : user
                      ? await cleanupUserFiles("part-photos", user.id, partToDelete.photo_urls)
                      : false;

                  if (cleaned) {
                    toast.success("Part deleted");
                  } else {
                    toast.warning("Part deleted, but some stored photos could not be cleaned up.");
                  }
                } catch (error: unknown) {
                  toast.error(error instanceof Error ? error.message : "Failed to delete");
                }

                setDeleting(false);
                setDeleteId(null);
              }}
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
