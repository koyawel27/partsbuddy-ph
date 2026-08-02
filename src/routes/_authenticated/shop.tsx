import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ExternalLink, Copy, MapPinOff, MapPin, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { PhotoUploader, type PhotoItem } from "@/components/PhotoUploader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ShopLocationPicker, ShopLocationPreview, isValidCoords, type Coords } from "@/components/shop/ShopLocationPicker";

import { shopStep1Schema, DAYS, DAY_LABELS, DEFAULT_HOURS, type OperatingHours } from "@/lib/validation";
import { useMyShop, useUpsertShop } from "@/hooks/useShop";
import { useSession } from "@/hooks/useAuth";
import { getSignedUrl, uploadUserFile } from "@/lib/storage";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/shop")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Shop profile — PartsPH" },
      { name: "description", content: "Edit your shop details, hours, and status." },
      { property: "og:title", content: "Shop profile — PartsPH" },
      { property: "og:description", content: "Edit your shop details, hours, and status." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ShopEditor,
});

function ShopEditor() {
  const { user } = useSession();
  const { data: shop, isLoading } = useMyShop();
  const upsert = useUpsertShop();
  const [logo, setLogo] = useState<PhotoItem[]>([]);
  const [hours, setHours] = useState<OperatingHours>(DEFAULT_HOURS);
  const [isActive, setIsActive] = useState(true);
  const [origin, setOrigin] = useState("");
  const [coords, setCoords] = useState<Coords | null>(null);
  const [confirmedAddress, setConfirmedAddress] = useState<string>("");
  const [pickerOpen, setPickerOpen] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);
  }, []);
  const publicShopUrl = shop ? `${origin}/customer/shops/${shop.id}` : "";

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(shopStep1Schema),
  });

  const addressValue = watch("address") ?? "";
  const norm = (v: string) => v.trim().replace(/\s+/g, " ").toLowerCase();
  const addressChanged = useMemo(
    () => !!coords && !!confirmedAddress && norm(addressValue) !== norm(confirmedAddress),
    [addressValue, confirmedAddress, coords],
  );

  useEffect(() => {
    if (!shop) return;
    reset({
      name: shop.name,
      description: shop.description ?? "",
      address: shop.address,
      phone: shop.phone ?? "",
      viber_number: shop.viber_number ?? "",
    });
    setHours({ ...DEFAULT_HOURS, ...(shop.operating_hours as OperatingHours) });
    setIsActive(shop.is_active);
    if (shop.latitude != null && shop.longitude != null) {
      setCoords({ lat: shop.latitude, lng: shop.longitude });
      setConfirmedAddress(shop.address);
    } else {
      setCoords(null);
      setConfirmedAddress("");
    }
    if (shop.logo_url) {
      getSignedUrl("shop-logos", shop.logo_url).then((u) => {
        if (u) setLogo([{ id: shop.logo_url!, url: u, existingPath: shop.logo_url! }]);
      });
    }
  }, [shop, reset]);

  async function onSubmit(values: Record<string, string>) {
    if (!user) return;
    if (addressChanged) {
      toast.error("The address changed. Confirm the new map location before saving.");
      setPickerOpen(true);
      return;
    }
    try {
      let logoPath: string | null = shop?.logo_url ?? null;
      if (logo[0]?.file) logoPath = await uploadUserFile("shop-logos", user.id, logo[0].file);
      else if (logo.length === 0) logoPath = null;
      await upsert.mutateAsync({
        name: values.name,
        description: values.description || null,
        address: values.address,
        phone: values.phone,
        viber_number: values.viber_number || null,
        operating_hours: hours,
        logo_url: logoPath,
        is_active: isActive,
        latitude: coords ? coords.lat : null,
        longitude: coords ? coords.lng : null,
      });
      toast.success("Shop updated");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    }
  }

  return (
    <AppShell title="Shop profile" showBack bottomNav>
      {isLoading ? (
        <div className="space-y-3 p-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-4 py-4">
          <section id="location" className="scroll-mt-20 rounded-xl border bg-card p-3">
            <div className="flex items-start gap-3">
              {coords ? (
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              ) : (
                <MapPinOff className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {coords ? "Shop location confirmed" : "Shop location not confirmed"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {coords
                    ? confirmedAddress
                    : "Confirm your location so Riders can see your shop on the map and get accurate distance results."}
                </p>
              </div>
            </div>

            {addressChanged && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <p className="text-xs">The address changed. Confirm the new map location before saving.</p>
              </div>
            )}

            {coords && !pickerOpen && (
              <>
                <ShopLocationPreview coords={coords} className="mt-3 h-40 w-full overflow-hidden rounded-xl border" />
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Map point: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </p>
              </>
            )}

            {pickerOpen ? (
              <div className="mt-3">
                <ShopLocationPicker
                  initial={coords}
                  addressHint={addressValue}
                  onCancel={() => setPickerOpen(false)}
                  onConfirm={({ lat, lng, formattedAddress }) => {
                    if (!isValidCoords(lat, lng)) {
                      toast.error("That location is not valid. Try again.");
                      return;
                    }
                    setCoords({ lat, lng });
                    const addr = formattedAddress ?? addressValue;
                    if (formattedAddress) setValue("address", formattedAddress, { shouldValidate: true });
                    setConfirmedAddress(addr);
                    setPickerOpen(false);
                    toast.success("Location confirmed — save your changes to publish it.");
                  }}
                />
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button type="button" variant={coords ? "outline" : "default"} size="sm" className="h-9"
                  onClick={() => setPickerOpen(true)}>
                  {coords ? "Edit location" : "Confirm shop location"}
                </Button>
                {coords && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="outline" size="sm" className="h-9">Remove location</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove shop location?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Riders will no longer see your shop on the map or get distance results until you
                          confirm a location again.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep it</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            setCoords(null);
                            setConfirmedAddress("");
                            toast.message("Location cleared — save your changes to apply it.");
                          }}
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            )}
          </section>

          <div className="flex items-center justify-between rounded-xl border bg-card p-3">
            <div>
              <p className="text-sm font-medium">Shop status</p>
              <p className="text-xs text-muted-foreground">{isActive ? "Open" : "Temporarily closed"}</p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <FormField label="Shop logo">
            <PhotoUploader photos={logo} onChange={setLogo} max={1} />
          </FormField>
          <FormField label="Shop name" htmlFor="name" required error={errors.name?.message}>
            <Input id="name" {...register("name")} />
          </FormField>
          <FormField label="Description" htmlFor="description">
            <Textarea id="description" rows={3} {...register("description")} />
          </FormField>
          <FormField label="Address" htmlFor="address" required error={errors.address?.message}>
            <Textarea id="address" rows={2} {...register("address")} />
          </FormField>
          <FormField label="Phone" htmlFor="phone" required error={errors.phone?.message} hint="09XX or +639XX">
            <Input id="phone" inputMode="tel" {...register("phone")} />
          </FormField>
          <FormField label="Viber number" htmlFor="viber" error={errors.viber_number?.message}>
            <Input id="viber" inputMode="tel" {...register("viber_number")} />
          </FormField>

          <div>
            <p className="mb-2 text-sm font-medium">Operating hours</p>
            <div className="space-y-2">
              {DAYS.map((d) => (
                <div key={d} className="flex items-center gap-3 rounded-lg border p-2.5">
                  <span className="w-10 text-sm font-medium">{DAY_LABELS[d]}</span>
                  {hours[d].closed ? (
                    <span className="flex-1 text-sm text-muted-foreground">Closed</span>
                  ) : (
                    <div className="flex flex-1 items-center gap-1.5">
                      <Input type="time" value={hours[d].open}
                        onChange={(e) => setHours({ ...hours, [d]: { ...hours[d], open: e.target.value } })}
                        className="h-9 text-sm" />
                      <span className="text-xs text-muted-foreground">to</span>
                      <Input type="time" value={hours[d].close}
                        onChange={(e) => setHours({ ...hours, [d]: { ...hours[d], close: e.target.value } })}
                        className="h-9 text-sm" />
                    </div>
                  )}
                  <Switch checked={!hours[d].closed}
                    onCheckedChange={(v) => setHours({ ...hours, [d]: { ...hours[d], closed: !v } })}
                    aria-label="Open" />
                </div>
              ))}
            </div>
          </div>

          {shop && (
            <div className="rounded-xl border bg-secondary/50 p-3">
              <p className="text-xs font-medium text-muted-foreground">Public shop link</p>
              <p className="mt-1 break-all text-sm font-medium">{publicShopUrl}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(publicShopUrl);
                      toast.success("Link copied");
                    } catch {
                      toast.error("Could not copy link");
                    }
                  }}
                >
                  <Copy className="h-3.5 w-3.5" /> Copy link
                </Button>
                <Button asChild type="button" variant="outline" size="sm" className="h-9 gap-1.5">
                  <a href={publicShopUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" /> Open public shop
                  </a>
                </Button>
              </div>
            </div>
          )}

          <Button type="submit" size="lg" className="h-12 w-full" disabled={upsert.isPending}>
            {upsert.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </form>
      )}
    </AppShell>
  );
}