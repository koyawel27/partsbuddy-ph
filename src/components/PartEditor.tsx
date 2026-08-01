import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { PhotoUploader, type PhotoItem } from "@/components/PhotoUploader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import { CATEGORIES, partSchema, type PartFormValues } from "@/lib/validation";
import { PaywallModal } from "@/components/PaywallModal";
import { FeaturedBadge } from "@/components/FeaturedBadge";
import { usePartFeatured, useBoostPart, FEATURED_PRICE_PHP, FEATURED_DURATION_DAYS } from "@/hooks/useFeatured";
import { Star } from "lucide-react";
import { useSession } from "@/hooks/useAuth";
import { useMyShop } from "@/hooks/useShop";
import { usePart, useSavePart, useShopParts } from "@/hooks/useParts";
import { getSignedUrl, uploadUserFile } from "@/lib/storage";

export function PartEditor({ mode, id }: { mode: "create" | "edit"; id?: string }) {
  const { user } = useSession();
  const { data: shop } = useMyShop();
  const { data: part } = usePart(id);
  const { data: shopParts = [] } = useShopParts(shop?.id);
  const save = useSavePart(shop?.id);
  const navigate = useNavigate();

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [tag, setTag] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [paywall, setPaywall] = useState(false);
  const { data: featured } = usePartFeatured(id);
  const boost = useBoostPart(shop?.id);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    resolver: zodResolver(partSchema),
    defaultValues: { category: "engine" as const, condition: "new" as const, low_stock_threshold: 5, compatible_models: [] as string[] },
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
      Promise.all(part.photo_urls.map((p) => getSignedUrl("part-photos", p))).then((urls) => {
        setPhotos(
          part.photo_urls.map((p, i) => ({
            id: p, url: urls[i] ?? "", existingPath: p,
          })),
        );
      });
    }
  }, [mode, part, reset]);

  const category = watch("category");
  const condition = watch("condition");

  function addModel() {
    const t = tag.trim();
    if (!t) return;
    if (models.includes(t)) return;
    const next = [...models, t];
    setModels(next);
    setValue("compatible_models", next);
    setTag("");
  }

  const disabled = useMemo(() => save.isPending, [save.isPending]);

  async function onSubmit(values: PartFormValues) {
    if (!shop || !user) return;
    try {
      const willBeAvailable = values.quantity > 0;
      const otherAvailable = shopParts.filter(
        (p) => p.id !== id && p.is_available && p.quantity > 0,
      ).length;
      const existing = photos.filter((p) => p.existingPath).map((p) => p.existingPath!);
      const uploaded: string[] = [];
      for (const p of photos) {
        if (p.file) uploaded.push(await uploadUserFile("part-photos", user.id, p.file));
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
      if (willBeAvailable && otherAvailable === 0) {
        toast.success("Part added. Your shop can now appear in Rider discovery.");
      } else if (!willBeAvailable && otherAvailable === 0) {
        toast.warning(
          "Your shop will no longer appear in Rider discovery until a part is available with quantity above zero.",
        );
      } else {
        toast.success(mode === "create" ? "Part added" : "Part updated");
      }
      navigate({ to: "/inventory" });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save";
      if (/free plan limit/i.test(msg)) {
        setPaywall(true);
      } else {
        toast.error(msg);
      }
    }
  }

  return (
    <AppShell title={mode === "create" ? "Add part" : "Edit part"} showBack bottomNav={false}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-4 py-4">
        {mode === "edit" && id && (
          <div className="rounded-xl border border-border bg-card p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">Boost this listing</p>
                  {featured && <FeaturedBadge />}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {featured
                    ? `Featured until ${new Date(featured.ends_at).toLocaleDateString("en-PH", { dateStyle: "medium" })}`
                    : `₱${FEATURED_PRICE_PHP} for ${FEATURED_DURATION_DAYS} days of priority placement`}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={featured ? "outline" : "default"}
                disabled={!!featured || boost.isPending}
                onClick={async () => {
                  try {
                    await boost.mutateAsync(id);
                    toast.success("Listing boosted!");
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "Failed");
                  }
                }}
                className="shrink-0 gap-1"
              >
                <Star className="h-3.5 w-3.5" />
                {featured ? "Boosted" : "Boost"}
              </Button>
            </div>
          </div>
        )}
        <FormField label="Photos">
          <PhotoUploader photos={photos} onChange={setPhotos} max={4} />
        </FormField>
        <FormField label="Part name" htmlFor="name" required error={errors.name?.message}>
          <Input id="name" {...register("name")} />
        </FormField>
        <FormField label="Description" htmlFor="desc" error={errors.description?.message} hint="Max 500 characters">
          <Textarea id="desc" rows={3} {...register("description")} />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Category" required error={errors.category?.message}>
            <Select value={category} onValueChange={(v) => setValue("category", v as PartFormValues["category"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Brand" htmlFor="brand" error={errors.brand?.message}>
            <Input id="brand" {...register("brand")} />
          </FormField>
        </div>
        <FormField label="Condition" required>
          <RadioGroup value={condition}
            onValueChange={(v) => setValue("condition", v as PartFormValues["condition"])}
            className="grid grid-cols-3 gap-2">
            {(["new", "used", "refurbished"] as const).map((c) => (
              <Label key={c} htmlFor={`c-${c}`}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border p-2.5 text-sm capitalize ${condition === c ? "border-primary bg-primary/5" : "border-border"}`}>
                <RadioGroupItem id={`c-${c}`} value={c} />{c}
              </Label>
            ))}
          </RadioGroup>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Price (₱)" htmlFor="price" required error={errors.price?.message}>
            <Input id="price" inputMode="decimal" type="number" step="0.01" min="0" {...register("price")} />
          </FormField>
          <FormField label="Quantity" htmlFor="qty" required error={errors.quantity?.message}>
            <Input id="qty" inputMode="numeric" type="number" min="0" {...register("quantity")} />
          </FormField>
        </div>
        <FormField label="Low stock threshold" htmlFor="lst" error={errors.low_stock_threshold?.message}>
          <Input id="lst" inputMode="numeric" type="number" min="0" {...register("low_stock_threshold")} />
        </FormField>
        <FormField label="Compatible models" hint="Type a model, press Enter to add">
          <div className="flex gap-2">
            <Input value={tag} onChange={(e) => setTag(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addModel(); } }}
              placeholder="e.g. Yamaha Mio Sporty" />
            <Button type="button" variant="outline" onClick={addModel}>Add</Button>
          </div>
          {models.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {models.map((m) => (
                <span key={m} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-xs">
                  {m}
                  <button type="button" onClick={() => {
                    const next = models.filter((x) => x !== m);
                    setModels(next); setValue("compatible_models", next);
                  }} aria-label="Remove">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </FormField>

        <div className="sticky bottom-0 -mx-4 border-t bg-card px-4 py-3">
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