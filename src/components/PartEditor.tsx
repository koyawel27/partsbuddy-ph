import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { Image as ImageIcon, Loader2, Package, Tag, Wrench, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { FormSection } from "@/components/FormSection";
import { ListingBoostCard } from "@/components/ListingBoostCard";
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

import { useSession } from "@/hooks/useAuth";
import { usePart, useSavePart, useShopParts } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { cleanupUserFiles, getSignedUrl, uploadUserFile } from "@/lib/storage";
import { CATEGORIES, partSchema, type PartFormValues } from "@/lib/validation";

export function PartEditor({ mode, id }: { mode: "create" | "edit"; id?: string }) {
  const { user } = useSession();
  const { data: shop } = useMyShop();
  const { data: part } = usePart(id, shop?.id);
  const { data: shopParts = [] } = useShopParts(shop?.id);

  const save = useSavePart(shop?.id);
  const navigate = useNavigate();

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [tag, setTag] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [paywall, setPaywall] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(partSchema),
    defaultValues: {
      category: "engine" as const,
      condition: "new" as const,
      low_stock_threshold: 5,
      compatible_models: [] as string[],
    },
  });

  useEffect(() => {
    if (mode === "edit" && part) {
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

  const category = watch("category");
  const condition = watch("condition");

  function addModel() {
    const trimmed = tag.trim();

    if (!trimmed || models.includes(trimmed)) {
      return;
    }

    const next = [...models, trimmed];

    setModels(next);
    setValue("compatible_models", next);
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
        toast.success("Part added. Your shop can now appear in Rider discovery.");
      } else if (!willBeAvailable && otherAvailable === 0) {
        toast.warning(
          "Your shop will no longer appear in Rider discovery until a part is available with quantity above zero.",
        );
      } else {
        toast.success(mode === "create" ? "Part added" : "Part updated");
      }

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

  return (
    <AppShell title={mode === "create" ? "Add part" : "Edit part"} showBack bottomNav={false}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mx-auto w-full max-w-[1040px] space-y-4 px-4 py-4 pb-2 lg:px-8 lg:py-6"
      >
        {mode === "edit" && id && part && <ListingBoostCard partId={id} shopId={shop?.id} />}

        <FormSection
          title="Photos"
          icon={<ImageIcon className="h-4 w-4" />}
          description="The first photo becomes the main listing image Riders see."
        >
          <PhotoUploader photos={photos} onChange={setPhotos} max={4} variant="part" />
        </FormSection>

        <FormSection title="Part information" icon={<Package className="h-4 w-4" />}>
          <FormField label="Part name" htmlFor="name" required error={errors.name?.message}>
            <Input id="name" className="h-12 text-[15px] font-medium" {...register("name")} />
          </FormField>

          <FormField
            label="Description"
            htmlFor="desc"
            error={errors.description?.message}
            hint="Mention fitment notes, warranty, or condition details. Max 500 characters."
          >
            <Textarea id="desc" rows={3} {...register("description")} />
          </FormField>

          <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 min-[360px]:gap-3">
            <FormField label="Category" required error={errors.category?.message}>
              <Select
                value={category}
                onValueChange={(value) => setValue("category", value as PartFormValues["category"])}
              >
                <SelectTrigger className="h-12">
                  <SelectValue />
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
              <Input id="brand" className="h-12" {...register("brand")} />
            </FormField>
          </div>

          <FormField label="Condition" required>
            <RadioGroup
              value={condition}
              onValueChange={(value) => setValue("condition", value as PartFormValues["condition"])}
              className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-3"
            >
              {(["new", "used", "refurbished"] as const).map((conditionOption) => (
                <Label
                  key={conditionOption}
                  htmlFor={`c-${conditionOption}`}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-3 text-[14px] font-semibold capitalize transition-colors ${
                    conditionOption === "refurbished" ? "col-span-2 min-[380px]:col-span-1" : ""
                  } ${
                    condition === conditionOption
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-background text-foreground hover:border-primary/40"
                  }`}
                >
                  <RadioGroupItem
                    id={`c-${conditionOption}`}
                    value={conditionOption}
                    className="shrink-0"
                  />

                  <span className="min-w-0 whitespace-nowrap">{conditionOption}</span>
                </Label>
              ))}
            </RadioGroup>
          </FormField>
        </FormSection>

        <FormSection title="Pricing & stock" icon={<Tag className="h-4 w-4" />}>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-3">
              <FormField label="Price" htmlFor="price" required error={errors.price?.message}>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground"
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
                    className="h-10 bg-surface-muted/40 pl-7"
                    aria-describedby="price-currency"
                    {...register("price")}
                  />

                  <span id="price-currency" className="sr-only">
                    Price in Philippine pesos
                  </span>
                </div>
              </FormField>
            </div>

            <div className="rounded-xl border border-border bg-background p-3">
              <FormField label="Quantity" htmlFor="qty" required error={errors.quantity?.message}>
                <Input
                  id="qty"
                  inputMode="numeric"
                  type="number"
                  min="0"
                  className="h-10 bg-surface-muted/40"
                  {...register("quantity")}
                />
              </FormField>
            </div>

            <div className="col-span-2 rounded-xl border border-border bg-background p-3 md:col-span-1">
              <FormField
                label="Low stock threshold"
                htmlFor="lst"
                error={errors.low_stock_threshold?.message}
                hint="Alert at this amount."
              >
                <Input
                  id="lst"
                  inputMode="numeric"
                  type="number"
                  min="0"
                  className="h-10 bg-surface-muted/40"
                  {...register("low_stock_threshold")}
                />
              </FormField>
            </div>
          </div>
        </FormSection>

        <FormSection
          title="Compatibility"
          icon={<Wrench className="h-4 w-4" />}
          description="List the motorcycle models this part fits."
        >
          <FormField
            label="Compatible models"
            htmlFor="model-input"
            hint="Type a model, then press Enter or tap Add."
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
                className="h-12 min-w-0 flex-1"
                placeholder="e.g. Yamaha Mio Sporty"
              />

              <Button
                type="button"
                variant="outline"
                className="h-12 shrink-0 px-4"
                onClick={addModel}
              >
                Add
              </Button>
            </div>

            {models.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {models.map((model) => (
                  <span
                    key={model}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-secondary py-1 pl-3 pr-1.5 text-[13px] font-medium"
                  >
                    <span className="min-w-0 truncate">{model}</span>

                    <button
                      type="button"
                      onClick={() => {
                        const next = models.filter((item) => item !== model);

                        setModels(next);
                        setValue("compatible_models", next);
                      }}
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Remove ${model}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </FormField>
        </FormSection>

        <div className="sticky bottom-0 -mx-4 border-t border-border bg-card px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:-mx-8 lg:px-8">
          <Button type="submit" size="lg" className="h-12 w-full" disabled={disabled}>
            {disabled && <Loader2 className="h-4 w-4 animate-spin" />}

            {mode === "create" ? "Add part" : "Save changes"}
          </Button>
        </div>
      </form>

      <PaywallModal open={paywall} onOpenChange={setPaywall} />
    </AppShell>
  );
}
