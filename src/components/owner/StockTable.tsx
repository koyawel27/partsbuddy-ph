import { Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, MoreVertical, Pencil, Trash2 } from "lucide-react";

import { SignedImage } from "@/components/customer/SignedImage";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { KeyHint } from "@/components/system/KeyHint";
import { PhotoTile } from "@/components/system/PhotoTile";
import { QuantityStepper } from "@/components/system/QuantityStepper";
import { StatusText } from "@/components/system/StatusText";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { Part } from "@/hooks/useParts";
import { stockState, type StockState } from "@/lib/stock-state";
import { cn } from "@/lib/utils";
import { formatPeso } from "@/lib/validation";

export type StockSort = "new" | "az" | "priceAsc" | "priceDesc";

const STATE: Record<StockState, { tone: "ok" | "warn" | "bad"; text: string }> = {
  in: { tone: "ok", text: "In stock" },
  low: { tone: "warn", text: "Low stock" },
  out: { tone: "bad", text: "Out of stock" },
};

/** Typing in a field never triggers a table shortcut. */
function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    !!target.closest("input, textarea, select, [contenteditable='true']")
  );
}

function SortHeader({
  label,
  direction,
  onClick,
  align = "left",
}: {
  label: string;
  direction: "ascending" | "descending" | null;
  onClick: () => void;
  align?: "left" | "right";
}) {
  const Icon =
    direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "-mx-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-tag px-1.5 text-label transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        direction ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        align === "right" && "flex-row-reverse",
      )}
    >
      {label}
      <Icon className={cn("h-3.5 w-3.5", !direction && "opacity-60")} aria-hidden />
    </button>
  );
}

/**
 * The Owner desktop stock table (1024px and up): a semantic table on a white panel, one hairline
 * between rows, no vertical lines. The page scrolls and the header pins under the app header.
 *
 * Row controls (the −/+ buttons and the menu) appear while a row is hovered or focused and are
 * always visible on devices that cannot hover.
 *
 * Keyboard: one row is in the tab order at a time. From there ↑ ↓ Home End move between rows,
 * Enter opens the editor, + and − change the quantity, and Tab moves into that row's controls.
 * Shortcuts never fire while typing in a field. The page owns "/" (focus search).
 */
export function StockTable({
  parts,
  sort,
  onSortChange,
  onDelete,
  onQuantity,
}: {
  parts: Part[];
  sort: StockSort;
  onSortChange: (sort: StockSort) => void;
  onDelete: (id: string) => void;
  onQuantity: (id: string, next: number) => void;
}) {
  const navigate = useNavigate();

  const [activeId, setActiveId] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLTableRowElement>());

  // The row in the tab order: the last one focused, or the first row when that one is gone.
  const tabbableId = parts.some((part) => part.id === activeId) ? activeId : (parts[0]?.id ?? null);

  function edit(id: string) {
    navigate({ to: "/parts/$id", params: { id } });
  }

  function focusRow(index: number) {
    const target = parts[Math.min(Math.max(index, 0), parts.length - 1)];
    if (!target) return;

    setActiveId(target.id);
    rows.current.get(target.id)?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTableSectionElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (isTypingTarget(event.target)) return;

    // Only the row itself handles keys. A focused button or link keeps its own behaviour, and
    // menu items live in a portal, where `closest("tr")` finds nothing.
    const row = event.target instanceof HTMLElement ? event.target.closest("tr") : null;
    if (!row || event.target !== row) return;

    const id = row.dataset.partId;
    const index = parts.findIndex((part) => part.id === id);
    const part = parts[index];
    if (!part) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusRow(index + 1);
        break;

      case "ArrowUp":
        event.preventDefault();
        focusRow(index - 1);
        break;

      case "Home":
        event.preventDefault();
        focusRow(0);
        break;

      case "End":
        event.preventDefault();
        focusRow(parts.length - 1);
        break;

      case "Enter":
        event.preventDefault();
        edit(part.id);
        break;

      case "+":
      case "=":
        event.preventDefault();
        // Held-down auto-repeat would flood the stock update with writes.
        if (!event.repeat) onQuantity(part.id, part.quantity + 1);
        break;

      case "-":
      case "_":
        event.preventDefault();
        if (!event.repeat && part.quantity > 0) onQuantity(part.id, part.quantity - 1);
        break;
    }
  }

  function onRowClick(event: MouseEvent<HTMLTableRowElement>, id: string) {
    // Portalled menu items bubble through React's tree but are not inside the row's DOM.
    if (!event.currentTarget.contains(event.target as Node)) return;
    if ((event.target as HTMLElement).closest("a, button, [role='menuitem']")) return;

    edit(id);
  }

  const nameDirection = sort === "az" ? "ascending" : null;
  const priceDirection =
    sort === "priceAsc" ? "ascending" : sort === "priceDesc" ? "descending" : null;

  return (
    <div>
      <div className="overflow-clip rounded-card bg-card shadow-rest">
        <Table containerClassName="overflow-visible" className="table-fixed">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="top-16 pl-5" aria-sort={nameDirection ?? undefined}>
                <SortHeader
                  label="Part"
                  direction={nameDirection}
                  onClick={() => onSortChange(sort === "az" ? "new" : "az")}
                />
              </TableHead>

              <TableHead className="top-16 hidden w-36 xl:table-cell">Category</TableHead>

              <TableHead
                className="top-16 w-24 text-right xl:w-28"
                aria-sort={priceDirection ?? undefined}
              >
                <SortHeader
                  label="Price"
                  align="right"
                  direction={priceDirection}
                  onClick={() =>
                    onSortChange(
                      sort === "priceAsc" ? "priceDesc" : sort === "priceDesc" ? "new" : "priceAsc",
                    )
                  }
                />
              </TableHead>

              <TableHead className="top-16 w-36 xl:w-40">Status</TableHead>

              <TableHead className="top-16 w-28 text-center xl:w-36">Quantity</TableHead>

              <TableHead className="top-16 w-12 pr-3">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody onKeyDown={onKeyDown}>
            {parts.map((part) => {
              const state = STATE[stockState(part)];
              const tabbable = part.id === tabbableId;
              const category = part.category as PartCategory;
              const meta = [part.brand, part.condition].filter(Boolean);

              return (
                <TableRow
                  key={part.id}
                  ref={(node) => {
                    if (node) rows.current.set(part.id, node);
                    else rows.current.delete(part.id);
                  }}
                  data-part-id={part.id}
                  tabIndex={tabbable ? 0 : -1}
                  onFocus={() => setActiveId(part.id)}
                  onClick={(event) => onRowClick(event, part.id)}
                  className="group/row cursor-pointer focus-visible:bg-selected focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <TableCell className="py-2.5 pl-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <PhotoTile className="h-10 w-10">
                        <SignedImage
                          bucket="part-photos"
                          path={part.photo_urls?.[0]}
                          alt=""
                          className="h-10 w-10 object-cover"
                          fallbackClassName="h-10 w-10 bg-transparent"
                          fallback={
                            <CategoryIcon
                              category={category}
                              className="h-5 w-5 text-foreground-tertiary"
                            />
                          }
                        />
                      </PhotoTile>

                      <div className="min-w-0">
                        <Link
                          to="/parts/$id"
                          params={{ id: part.id }}
                          tabIndex={tabbable ? undefined : -1}
                          title={part.name}
                          className="block truncate rounded-tag text-name-dense text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {part.name}
                        </Link>

                        <p className="truncate text-meta-dense text-muted-foreground">
                          <span className="capitalize xl:hidden">{part.category}</span>
                          {meta.length > 0 && (
                            <span className="capitalize">
                              <span className="xl:hidden"> · </span>
                              {meta.join(" · ")}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="hidden xl:table-cell">
                    <p className="truncate text-[14px] capitalize text-foreground">
                      {part.category}
                    </p>
                  </TableCell>

                  <TableCell className="text-right">
                    <span className="text-[14px] font-bold tabular-nums text-foreground">
                      {formatPeso(part.price)}
                    </span>
                  </TableCell>

                  <TableCell>
                    <StatusText tone={state.tone} className="text-[13px]">
                      {state.text}
                    </StatusText>

                    {state.tone === "warn" && (
                      <p className="mt-0.5 truncate pl-3.5 text-meta-dense text-foreground-tertiary">
                        Low at {part.low_stock_threshold} or less
                      </p>
                    )}
                  </TableCell>

                  <TableCell className="text-center">
                    <QuantityStepper
                      size="compact"
                      reveal
                      tabbable={tabbable}
                      value={part.quantity}
                      label={part.name}
                      onDecrement={() => onQuantity(part.id, Math.max(0, part.quantity - 1))}
                      onIncrement={() => onQuantity(part.id, part.quantity + 1)}
                      decrementDisabled={part.quantity === 0}
                    />
                  </TableCell>

                  <TableCell className="pr-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="iconSm"
                          tabIndex={tabbable ? undefined : -1}
                          aria-label={`More actions for ${part.name}`}
                          className="opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100"
                        >
                          <MoreVertical aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="min-w-40">
                        <DropdownMenuItem asChild>
                          <Link to="/parts/$id" params={{ id: part.id }}>
                            <Pencil aria-hidden />
                            Edit
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onSelect={() => onDelete(part.id)}
                        >
                          <Trash2 aria-hidden />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 px-1">
        <KeyHint keys={["↑", "↓"]} label="Move between parts" />
        <KeyHint keys={["Enter"]} label="Edit" />
        <KeyHint keys={["+", "−"]} label="Change quantity" />
        <KeyHint keys={["/"]} label="Search" />
      </div>
    </div>
  );
}
