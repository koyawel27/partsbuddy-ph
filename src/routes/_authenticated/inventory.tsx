import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { InventoryTableRow } from "@/components/InventoryTableRow";
import { Notice } from "@/components/Notice";
import { PartCard } from "@/components/PartCard";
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
import { useDeletePart, useShopParts, useUpdateQuantity } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { requireShopOwner } from "@/lib/route-guards";
import { cleanupUserFiles } from "@/lib/storage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/inventory")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      { title: "Inventory — PartsPH" },
      {
        name: "description",
        content: "Search, filter, and update your shop's parts inventory.",
      },
      {
        property: "og:title",
        content: "Inventory — PartsPH",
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

const FILTERS = ["all", "in", "low", "out"] as const;

type Filter = (typeof FILTERS)[number];

const FILTER_LABEL: Record<Filter, string> = {
  all: "All",
  in: "In stock",
  low: "Low stock",
  out: "Out",
};

type Sort = "new" | "az" | "priceAsc" | "priceDesc";

const MOBILE_PAGE_SIZE = 10;
const DESKTOP_PAGE_SIZE = 20;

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
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("new");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  const del = useDeletePart();
  const qty = useUpdateQuantity(shop?.id);
  const navigate = useNavigate();

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    const sync = () => {
      setIsDesktop(media.matches);
    };

    sync();
    media.addEventListener("change", sync);

    return () => {
      media.removeEventListener("change", sync);
    };
  }, []);

  const pageSize = isDesktop ? DESKTOP_PAGE_SIZE : MOBILE_PAGE_SIZE;

  const filtered = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);

    let result = parts.filter((part) => {
      if (terms.length === 0) {
        return true;
      }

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

    if (filter === "in") {
      result = result.filter((part) => part.quantity > part.low_stock_threshold);
    }

    if (filter === "low") {
      result = result.filter(
        (part) => part.quantity > 0 && part.quantity <= part.low_stock_threshold,
      );
    }

    if (filter === "out") {
      result = result.filter((part) => part.quantity === 0);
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
  }, [parts, q, filter, sort]);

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

  function warnIfLastAvailable(partId: string) {
    const remaining = parts.filter(
      (part) => part.id !== partId && part.is_available && part.quantity > 0,
    ).length;

    if (remaining === 0) {
      toast.warning(
        "Your shop will no longer appear in Rider discovery until another part is available with quantity above zero.",
      );
    }
  }

  if (shopPending) {
    return (
      <AppShell title="Inventory">
        <div className="space-y-4 px-4 py-4 lg:px-8 lg:py-6">
          <Skeleton className="h-10 w-full rounded-xl lg:h-11" />

          <div className="space-y-3 lg:hidden">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-40 rounded-xl" />
            ))}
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
      <AppShell title="Inventory">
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
      <AppShell title="Inventory">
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
      <AppShell title="Inventory">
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
      title="Inventory"
      right={
        <Button asChild size="sm" className="hidden gap-1.5 lg:inline-flex">
          <Link to="/parts/new">
            <Plus className="h-4 w-4" />
            Add Part
          </Link>
        </Button>
      }
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-6 pt-3 lg:px-8 lg:pb-8 lg:pt-5">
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
                <Button asChild size="sm" variant="outline">
                  <Link to="/parts/new">
                    <Plus className="h-3.5 w-3.5" />
                    Add Part
                  </Link>
                </Button>
              }
            />
          </div>
        )}

        <section className="mt-3 lg:mt-5">
          <div className="rounded-2xl border border-border bg-card p-3 lg:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  value={q}
                  onChange={(event) => setQ(event.target.value)}
                  placeholder="Search name, brand, category, or model"
                  className="pl-9 lg:h-10"
                />
              </div>

              <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
                {FILTERS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    aria-pressed={filter === item}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      filter === item
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {FILTER_LABEL[item]}
                  </button>
                ))}
              </div>

              <Select value={sort} onValueChange={(value) => setSort(value as Sort)}>
                <SelectTrigger className="h-9 w-full text-xs lg:h-10 lg:w-[150px]">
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
          </div>
        </section>

        {!partsPending && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "part" : "parts"}
              {filtered.length !== parts.length && <span> matching {parts.length} total</span>}
            </p>

            {filtered.length > 0 && (
              <p>
                Showing {showingStart}–{showingEnd} of {filtered.length}
              </p>
            )}
          </div>
        )}

        <div className="mt-3">
          {partsPending ? (
            <>
              <div className="space-y-3 lg:hidden">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-40 rounded-xl" />
                ))}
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
              title={parts.length === 0 ? "No parts yet" : "No matches"}
              description={
                parts.length === 0
                  ? "Add your first part to start building your inventory."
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
          ) : (
            <>
              <div className="flex flex-col gap-3 lg:hidden">
                {pageItems.map((part) => (
                  <PartCard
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
                    onQuantity={(next) => {
                      qty.mutate({
                        id: part.id,
                        quantity: next,
                      });

                      if (next === 0) {
                        warnIfLastAvailable(part.id);
                      }
                    }}
                  />
                ))}
              </div>

              <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] lg:block">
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
                    onQuantity={(next) => {
                      qty.mutate({
                        id: part.id,
                        quantity: next,
                      });

                      if (next === 0) {
                        warnIfLastAvailable(part.id);
                      }
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {!partsPending && filtered.length > pageSize && (
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 lg:justify-center lg:gap-8">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="gap-1.5"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <p className="shrink-0 text-xs font-medium text-muted-foreground">
              Page <span className="font-bold text-foreground">{page}</span> of {totalPages}
            </p>

            <Button
              variant="outline"
              size="sm"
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
          if (!open) {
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
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={async () => {
                if (!deleteId) {
                  return;
                }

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

                setDeleteId(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
