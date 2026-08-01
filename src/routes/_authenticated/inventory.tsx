import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { PartCard } from "@/components/PartCard";
import { EmptyState } from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { useMyShop } from "@/hooks/useShop";
import { useDeletePart, useShopParts, useUpdateQuantity } from "@/hooks/useParts";
import { cn } from "@/lib/utils";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/inventory")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Inventory — PartsPH" },
      { name: "description", content: "Search, filter, and update your shop's parts inventory." },
      { property: "og:title", content: "Inventory — PartsPH" },
      { property: "og:description", content: "Search, filter, and update your shop's parts inventory." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Inventory,
});

const FILTERS = ["all", "in", "low", "out"] as const;
const FILTER_LABEL: Record<(typeof FILTERS)[number], string> = {
  all: "All", in: "In stock", low: "Low", out: "Out",
};
type Sort = "new" | "az" | "priceAsc" | "priceDesc";

function Inventory() {
  const { data: shop } = useMyShop();
  const { data: parts = [], isLoading } = useShopParts(shop?.id);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [sort, setSort] = useState<Sort>("new");
  const [visible, setVisible] = useState(20);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const del = useDeletePart();
  const qty = useUpdateQuantity(shop?.id);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let out = parts.filter((p) => (term ? p.name.toLowerCase().includes(term) : true));
    if (filter === "in") out = out.filter((p) => p.quantity > p.low_stock_threshold);
    if (filter === "low") out = out.filter((p) => p.quantity > 0 && p.quantity <= p.low_stock_threshold);
    if (filter === "out") out = out.filter((p) => p.quantity === 0);
    if (sort === "az") out = [...out].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "priceAsc") out = [...out].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "priceDesc") out = [...out].sort((a, b) => Number(b.price) - Number(a.price));
    return out;
  }, [parts, q, filter, sort]);

  const availableCount = parts.filter((p) => p.is_available && p.quantity > 0).length;

  function warnIfLastAvailable(partId: string) {
    const remaining = parts.filter(
      (p) => p.id !== partId && p.is_available && p.quantity > 0,
    ).length;
    if (remaining === 0) {
      toast.warning(
        "Your shop will no longer appear in Rider discovery until another part is available with quantity above zero.",
      );
    }
  }

  return (
    <AppShell title="Inventory">
      <div className="px-4 pt-3">
        {!isLoading && availableCount === 0 && (
          <div className="mb-3 rounded-xl border border-warning/40 bg-warning/10 p-3">
            <p className="text-sm font-semibold">Not visible in Rider discovery</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Add at least one available part with a quantity greater than zero.
            </p>
          </div>
        )}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search parts by name"
            className="pl-9" />
        </div>
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
              )}>
              {FILTER_LABEL[f]}
            </button>
          ))}
          <div className="ml-auto shrink-0">
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger className="h-8 w-[130px] text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="new">Newest</SelectItem>
                <SelectItem value="az">Name A-Z</SelectItem>
                <SelectItem value="priceAsc">Price ↑</SelectItem>
                <SelectItem value="priceDesc">Price ↓</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 space-y-2 sm:grid sm:grid-cols-2 sm:gap-2 sm:space-y-0">
          {isLoading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)
          ) : filtered.length === 0 ? (
            <div className="col-span-2">
              <EmptyState
                title={parts.length === 0 ? "No parts yet" : "No matches"}
                description={parts.length === 0 ? "Tap + to add your first listing." : "Try a different search or filter."}
                action={parts.length === 0 ? (
                  <Button onClick={() => navigate({ to: "/parts/new" })}>Add first part</Button>
                ) : undefined}
              />
            </div>
          ) : (
            filtered.slice(0, visible).map((p) => (
              <PartCard key={p.id} part={p}
                onEdit={() => navigate({ to: "/parts/$id", params: { id: p.id } })}
                onDelete={() => setDeleteId(p.id)}
                onQuantity={(next) => {
                  qty.mutate({ id: p.id, quantity: next });
                  if (next === 0) warnIfLastAvailable(p.id);
                }}
              />
            ))
          )}
        </div>
        {filtered.length > visible && (
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={() => setVisible((v) => v + 20)}>Load more</Button>
          </div>
        )}

        <button
          type="button"
          aria-label="Add part"
          onClick={() => navigate({ to: "/parts/new" })}
          className="fixed bottom-20 right-[max(1rem,calc((100vw-480px)/2+1rem))] z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform active:scale-95"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this part?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deleteId) return;
                try {
                  await del.mutateAsync(deleteId);
                  warnIfLastAvailable(deleteId);
                  toast.success("Part deleted");
                } catch (e: unknown) {
                  toast.error(e instanceof Error ? e.message : "Failed to delete");
                }
                setDeleteId(null);
              }}
            >Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}