import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { Image as ImageIcon, Loader2, Package, Tag, Wrench, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { FormSection } from "@/components/FormSection";
import { ListingBoostCard } from "@/components/ListingBoostCard";
import { useUnsavedChangesGuard } from "@/components/UnsavedChangesGuard";
import { PaywallModal } from "@/components/PaywallModal";
import { PhotoUploader, type PhotoItem } from "@/components/PhotoUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusText } from "@/components/system/StatusText";

import { useSession } from "@/hooks/useAuth";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { usePart, useSavePart, useShopParts } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { stockState } from "@/lib/stock-state";
import { cleanupUserFiles, getSignedUrl, uploadUserFile } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { CATEGORIES, partSchema, type PartFormValues } from "@/lib/validation";

const CONDITIONS = ["new", "used", "refurbished"] as const;

export function PartEditor({ mode, id }: { mode: "create" | "edit"; id?: string }) {
  const { user } = useSession();
  const { data: shop } = useMyShop();
  const { data: part } = usePart(id, shop?.id);
  const { data: shopParts = [] } = useShopParts(shop?.id);

  const save = useSavePart(shop?.id);
  const navigate = useNavigate();
  const router = useRouter();

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [tag, setTag] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [paywall, setPaywall] = useState(false);
  // Photos live outside react-hook-form; only a change the seller makes counts as unsaved (filling
  // the existing photos when the part loads does not).
  const [photosChanged, setPhotosChanged] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(partSchema),
    defaultValues: {
      category: "engine" as const,
      condition: "new" as const,
      low_stock_threshold: 5,
      compatible_models: [] as string[],
    },
  });

  // The form is filled once per part. The part query refetches on window focus, and resetting
  // then would throw away whatever the seller has typed since opening the editor.
  const filledFor = useRef<string | null>(null);

  useEffect(() => {
    if (mode === "edit" && part && filledFor.current !== part.id) {
      filledFor.current = part.id;

      reset({
        name: part.name,
        description: part.description ?? "",
        category: part.category as PartFormValues["category"],
        brand: part.brand ?? "",
        condition: part.condition,
        price: Number(part.price),
        quantity: part.quantity,
        low_stock_threshold: part.low_stock_threshold,
        compatible_models: part.compatible_models,
      });

      setModels(part.compatible_models);

      Promise.all(part.photo_urls.map((path) => getSignedUrl("part-photos", path))).then((urls) => {
        setPhotos(
          part.photo_urls.map((path, index) => ({
            id: path,
            url: urls[index] ?? "",
            existingPath: path,
          })),
        );
      });
    }
  }, [mode, part, reset]);

  const { dialog: unsavedDialog, allowNextNavigation } = useUnsavedChangesGuard(
    (isDirty || photosChanged) && !save.isPending,
  );

  const category = watch("category");
  const condition = watch("condition");

  // One tree: the desktop editor has a supporting column; phones and tablets keep the single
  // column with a sticky save bar.
  const isDesktop = useIsDesktop();

  // What the part's stock state will be once saved, read from the fields as they are typed.
  const rawQuantity = watch("quantity");
  const rawThreshold = watch("low_stock_threshold");
  const watchedQuantity = Number(rawQuantity);
  const watchedThreshold = Number(rawThreshold);
  const quantityKnown =
    rawQuantity !== undefined && String(rawQuantity) !== "" && Number.isFinite(watchedQuantity);
  const savedState = quantityKnown
    ? stockState({
        quantity: watchedQuantity,
        low_stock_threshold: Number.isFinite(watchedThreshold) ? watchedThreshold : 0,
      })
    : null;

  function addModel() {
    const trimmed = tag.trim();

    if (!trimmed || models.includes(trimmed)) {
      return;
    }

    const next = [...models, trimmed];

    setModels(next);
    setValue("compatible_models", next, { shouldDirty: true });
    setTag("");
  }

  const disabled = useMemo(() => save.isPending, [save.isPending]);

  async function onSubmit(values: PartFormValues) {
    if (!shop || !user) {
      return;
    }

    if (mode === "edit" && !part) {
      toast.error("Part not found in your shop.");
      return;
    }

    const uploaded: string[] = [];

    try {
      const willBeAvailable = values.quantity > 0;

      const otherAvailable = shopParts.filter(
        (existingPart) =>
          existingPart.id !== id && existingPart.is_available && existingPart.quantity > 0,
      ).length;

      const previousPhotos = part?.photo_urls ?? [];

      const existing = photos
        .filter((photo) => photo.existingPath)
        .map((photo) => photo.existingPath!);

      for (const photo of photos) {
        if (photo.file) {
          uploaded.push(await uploadUserFile("part-photos", user.id, photo.file));
        }
      }

      const photo_urls = [...existing, ...uploaded];

      await save.mutateAsync({
        ...(id ? { id } : {}),
        name: values.name,
        description: values.description || null,
        category: values.category,
        brand: values.brand || null,
        condition: values.condition,
        price: values.price,
        quantity: values.quantity,
        low_stock_threshold: values.low_stock_threshold,
        compatible_models: values.compatible_models,
        photo_urls,
        is_available: willBeAvailable,
      });

      const removedPhotos = previousPhotos.filter((path) => !photo_urls.includes(path));

      if (removedPhotos.length > 0) {
        await cleanupUserFiles("part-photos", user.id, removedPhotos);
      }

      if (willBeAvailable && otherAvailable === 0) {
        toast.success("Part added. Your shop can now appear in Customer discovery.");
      } else if (!willBeAvailable && otherAvailable === 0) {
        toast.warning(
          "Your shop will no longer appear in Customer discovery until a part is available with quantity above zero.",
        );
      } else {
        toast.success(mode === "create" ? "Part added" : "Part updated");
      }

      // The edit is saved, so its own redirect must not ask about unsaved changes.
      allowNextNavigation();

      navigate({
        to: "/inventory",
      });
    } catch (error: unknown) {
      if (uploaded.length > 0) {
        await cleanupUserFiles("part-photos", user.id, uploaded);
      }

      const message = error instanceof Error ? error.message : "Failed to save";

      if (/free plan limit/i.test(message)) {
        setPaywall(true);
      } else {
        toast.error(message);
      }
    }
  }

  const submitLabel = disabled ? "Saving…" : mode === "create" ? "Add part" : "Save changes";

  const boostCard =
    mode === "edit" && id && part ? (
      <ListingBoostCard partId={id} shopId={shop?.id} stacked={isDesktop} />
    ) : null;

  const photosSection = (
    <FormSection
      panel
      title="Photos"
      icon={<ImageIcon className="h-4 w-4" />}
      description="The first photo becomes the main listing image Customers see."
    >
      <PhotoUploader
        photos={photos}
        onChange={(next) => {
          setPhotos(next);
          setPhotosChanged(true);
        }}
        max={4}
        variant="part"
        gridClassName="lg:grid-cols-2 min-[400px]:lg:grid-cols-2"
      />
    </FormSection>
  );

  const infoSection = (
    <FormSection panel title="Part information" icon={<Package className="h-4 w-4" />}>
      <FormField label="Part name" htmlFor="name" required error={errors.name?.message}>
        <Input id="name" aria-invalid={!!errors.name} autoComplete="off" {...register("name")} />
      </FormField>

      <FormField
        label="Description"
        htmlFor="desc"
        error={errors.description?.message}
        hint="Mention fitment notes, warranty, or condition details. Max 500 characters."
      >
        <Textarea
          id="desc"
          rows={3}
          aria-invalid={!!errors.description}
          {...register("description")}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2">
        <FormField label="Category" required error={errors.category?.message}>
          <Select
            value={category}
            onValueChange={(value) => setValue("category", value as PartFormValues["category"])}
          >
            <SelectTrigger aria-label="Category">
              {/* Shown explicitly: the value is set after the form loads, and the
                  trigger would otherwise stay blank until the list is opened. */}
              <SelectValue>
                {CATEGORIES.find((option) => option.value === category)?.label}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {CATEGORIES.map((categoryOption) => (
                <SelectItem key={categoryOption.value} value={categoryOption.value}>
                  {categoryOption.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Brand" htmlFor="brand" error={errors.brand?.message}>
          <Input
            id="brand"
            autoComplete="off"
            aria-invalid={!!errors.brand}
            {...register("brand")}
          />
        </FormField>
      </div>

      <FormField label="Condition" required>
        <RadioGroup
          value={condition}
          onValueChange={(value) => setValue("condition", value as PartFormValues["condition"])}
          aria-label="Condition"
          className="grid grid-cols-3 gap-1 rounded-touch bg-surface-muted p-1 lg:max-w-md"
        >
          {CONDITIONS.map((conditionOption) => (
            <Label
              key={conditionOption}
              htmlFor={`c-${conditionOption}`}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center rounded-control px-2 text-[14px] font-semibold capitalize transition-colors duration-(--duration-quick) ease-standard has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring lg:min-h-9",
                condition === conditionOption
                  ? "bg-primary text-primary-foreground shadow-rest"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <RadioGroupItem
                id={`c-${conditionOption}`}
                value={conditionOption}
                className="sr-only"
              />

              {conditionOption}
            </Label>
          ))}
        </RadioGroup>
      </FormField>
    </FormSection>
  );

  const pricingSection = (
    <FormSection panel title="Pricing & stock" icon={<Tag className="h-4 w-4" />}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 md:gap-x-4 lg:grid-cols-2 xl:grid-cols-3">
        <FormField label="Price" htmlFor="price" required error={errors.price?.message}>
          <div className="relative">
            <span
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-muted-foreground"
              aria-hidden
            >
              ₱
            </span>

            <Input
              id="price"
              inputMode="decimal"
              type="number"
              step="0.01"
              min="0"
              className="pl-8"
              aria-invalid={!!errors.price}
              aria-describedby="price-currency"
              {...register("price")}
            />

            <span id="price-currency" className="sr-only">
              Price in Philippine pesos
            </span>
          </div>
        </FormField>

        <FormField label="Quantity" htmlFor="qty" required error={errors.quantity?.message}>
          <Input
            id="qty"
            inputMode="numeric"
            type="number"
            min="0"
            aria-invalid={!!errors.quantity}
            {...register("quantity")}
          />
        </FormField>

        <FormField
          label="Low stock threshold"
          htmlFor="lst"
          error={errors.low_stock_threshold?.message}
          className="col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1"
        >
          <Input
            id="lst"
            inputMode="numeric"
            type="number"
            min="0"
            aria-invalid={!!errors.low_stock_threshold}
            {...register("low_stock_threshold")}
          />
        </FormField>
      </div>

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        A quantity of zero hides this part from Customers. The low stock alert fires when quantity
        falls to the threshold or below.
      </p>
    </FormSection>
  );

  const compatibilitySection = (
    <FormSection
      panel
      title="Compatibility"
      icon={<Wrench className="h-4 w-4" />}
      description="List the motorcycle or car models this part fits, as reported by your shop."
    >
      <FormField
        label="Compatible models"
        htmlFor="model-input"
        hint="Type a make and model (add the year range if it matters), then press Enter or tap Add."
      >
        <div className="flex gap-2">
          <Input
            id="model-input"
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addModel();
              }
            }}
            enterKeyHint="done"
            className="min-w-0 flex-1"
            placeholder="e.g. Yamaha Mio Sporty or Toyota Vios 2014–2018"
          />

          <Button type="button" variant="secondary" className="shrink-0" onClick={addModel}>
            Add
          </Button>
        </div>

        {models.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Compatible models">
            {models.map((model) => (
              <li
                key={model}
                className="inline-flex h-9 max-w-full items-center rounded-control bg-surface-muted pl-3 text-[14px] font-medium"
              >
                <span className="min-w-0 truncate">{model}</span>

                <button
                  type="button"
                  onClick={() => {
                    const next = models.filter((item) => item !== model);

                    setModels(next);
                    setValue("compatible_models", next, { shouldDirty: true });
                  }}
                  className="-my-1 grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-9 lg:w-9"
                  aria-label={`Remove ${model}`}
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </FormField>
    </FormSection>
  );

  return (
    <AppShell title={mode === "create" ? "Add part" : "Edit part"} showBack bottomNav={false}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pt-2 md:px-6 lg:max-w-[84rem] lg:px-8"
      >
        {isDesktop ? (
          <div className="grid items-stretch gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 space-y-6">
              {infoSection}
              {pricingSection}
              {compatibilitySection}
            </div>

            <aside aria-label="Photos and save" className="flex min-w-0 flex-col gap-6">
              {photosSection}

              {boostCard}

              <div className="sticky top-20 rounded-card bg-card p-5 shadow-rest">
                {savedState && (
                  <div aria-live="polite">
                    <p className="text-label text-muted-foreground">Stock after saving</p>

                    <StatusText
                      tone={savedState === "out" ? "bad" : savedState === "low" ? "warn" : "ok"}
                      className="mt-1 text-[15px]"
                    >
                      {savedState === "out"
                        ? "Out of stock"
                        : savedState === "low"
                          ? "Low stock"
                          : "In stock"}
                    </StatusText>

                    <p className="mt-1 text-meta text-muted-foreground">
                      {savedState === "out"
                        ? "Customers won't see this part until its quantity is above zero."
                        : "Customers can see this part."}
                    </p>
                  </div>
                )}

                <div className={cn("flex flex-col gap-2", savedState && "mt-4")}>
                  <Button type="submit" size="lg" className="w-full" disabled={disabled}>
                    {disabled && <Loader2 className="h-4 w-4 animate-spin" />}

                    {submitLabel}
                  </Button>

                  <Button
                    type="button"
                    variant="subtle"
                    size="lg"
                    className="w-full"
                    disabled={disabled}
                    onClick={() => router.history.back()}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <>
            <div className="space-y-6 pb-6">
              {boostCard}
              {photosSection}
              {infoSection}
              {pricingSection}
              {compatibilitySection}
            </div>

            <div className="sticky bottom-0 z-20 -mx-4 mt-auto rounded-t-sheet bg-card px-4 pt-3 shadow-bar pb-[env(safe-area-inset-bottom)] md:-mx-6 md:px-6">
              <div className="flex items-center gap-3 pb-3">
                <Button
                  type="button"
                  variant="subtle"
                  size="lg"
                  className="hidden md:inline-flex"
                  disabled={disabled}
                  onClick={() => router.history.back()}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  size="lg"
                  className="flex-1 md:ml-auto md:flex-none md:px-10"
                  disabled={disabled}
                >
                  {disabled && <Loader2 className="h-4 w-4 animate-spin" />}

                  {submitLabel}
                </Button>
              </div>
            </div>
          </>
        )}
      </form>

      <PaywallModal open={paywall} onOpenChange={setPaywall} />

      {unsavedDialog}
    </AppShell>
  );
}
