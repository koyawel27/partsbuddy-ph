import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { InventoryTableRow } from "@/components/InventoryTableRow";
import { Notice } from "@/components/Notice";
import { PartRow } from "@/components/owner/PartRow";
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
      { title: "Stock — PartsPH" },
      {
        name: "description",
        content: "Search, filter, and update your shop's parts inventory.",
      },
      {
        property: "og:title",
        content: "Stock — PartsPH",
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

const EMPTY_FILTER_TITLE: Record<Exclude<Filter, "all">, string> = {
  in: "No parts in stock",
  low: "No parts running low",
  out: "No parts out of stock",
};

type Sort = "new" | "az" | "priceAsc" | "priceDesc";

const MOBILE_PAGE_SIZE = 10;
const DESKTOP_PAGE_SIZE = 20;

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

          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
            <Skeleton className="h-12 rounded-none" />

            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-[82px] rounded-none border-t border-border" />
            ))}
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
        <Button asChild className="hidden gap-1.5 md:inline-flex">
          <Link to="/parts/new">
            <Plus className="h-4 w-4" />
            Add Part
          </Link>
        </Button>
      }
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-6 pt-2 lg:px-8 lg:pb-8 lg:pt-5">
        <div className="hidden lg:block">
          <p className="text-sm text-muted-foreground">
            Manage listings, stock levels, and availability across your shop.
          </p>
        </div>

        {!partsPending && availableCount === 0 && (
          <div className="mt-3 lg:mt-4">
            <Notice
              tone="warning"
              title="Not visible in Rider discovery"
              description="Add at least one available part with a quantity greater than zero."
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

        <section className="mt-3 lg:mt-5 lg:rounded-card lg:bg-card lg:p-4 lg:shadow-rest">
          <div className="relative min-w-0">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-foreground-tertiary"
              aria-hidden
            />

            <Input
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
              placeholder="Search parts, brands, or models"
              className="pl-10"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by stock"
            className="no-scrollbar -mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-0"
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
              <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span>{" "}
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
            </p>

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
          </div>
        )}

        <div className="mt-3">
          {partsPending ? (
            <>
              <div className="lg:hidden">
                <RowSkeletons />
              </div>

              <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
                <Skeleton className="h-11 rounded-none" />

                {[1, 2, 3, 4, 5].map((item) => (
                  <Skeleton key={item} className="h-[82px] rounded-none border-t border-border" />
                ))}
              </div>
            </>
          ) : filtered.length === 0 ? (
            <EmptyState
              title={
                parts.length === 0
                  ? "No parts yet"
                  : filter !== "all" && q.trim() === ""
                    ? EMPTY_FILTER_TITLE[filter]
                    : "No matches"
              }
              description={
                parts.length === 0
                  ? "Add your first part to start building your inventory."
                  : filter !== "all" && q.trim() === ""
                    ? "Choose All to see every part."
                    : "Try another search term or stock filter."
              }
              action={
                parts.length === 0 ? (
                  <Button
                    onClick={() =>
                      navigate({
                        to: "/parts/new",
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Add first part
                  </Button>
                ) : undefined
              }
            />
          ) : isDesktop ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
              <div className="grid grid-cols-[minmax(200px,2fr)_minmax(90px,0.65fr)_minmax(165px,1fr)_minmax(110px,0.8fr)_80px] items-center gap-3 border-b border-border bg-surface-muted/60 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Part
                </p>

                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Price
                </p>

                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Stock
                </p>

                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Category
                </p>

                <p className="text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Actions
                </p>
              </div>

              {pageItems.map((part) => (
                <InventoryTableRow
                  key={part.id}
                  part={part}
                  onEdit={() =>
                    navigate({
                      to: "/parts/$id",
                      params: {
                        id: part.id,
                      },
                    })
                  }
                  onDelete={() => setDeleteId(part.id)}
                  onQuantity={(next) => changeQuantity(part.id, next)}
                />
              ))}
            </div>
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
              variant="subtle"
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
              variant="subtle"
              disabled={page === totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="gap-1.5"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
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
