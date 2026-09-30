import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MapPin,
  MapPinOff,
  PauseCircle,
  Phone,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { FormSection } from "@/components/FormSection";
import { Notice } from "@/components/Notice";
import { OperatingHoursEditor } from "@/components/shop/OperatingHoursEditor";
import { PhotoUploader, type PhotoItem } from "@/components/PhotoUploader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ShopLocationPicker,
  ShopLocationPreview,
  isValidCoords,
  type Coords,
} from "@/components/shop/ShopLocationPicker";

import {
  shopStep1Schema,
  DEFAULT_HOURS,
  normalizeFacebookUrl,
  type OperatingHours,
  type ShopStep1Values,
} from "@/lib/validation";
import { useMyShop, useUpsertShop } from "@/hooks/useShop";
import { useSession } from "@/hooks/useAuth";
import { cleanupUserFiles, getSignedUrl, uploadUserFile } from "@/lib/storage";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/shop")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      {
        title: "Shop profile — PartsPH",
      },
      {
        name: "description",
        content: "Edit your shop details, hours, and status.",
      },
      {
        property: "og:title",
        content: "Shop profile — PartsPH",
      },
      {
        property: "og:description",
        content: "Edit your shop details, hours, and status.",
      },
      {
        name: "robots",
        content: "noindex",
      },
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

  const [confirmedAddress, setConfirmedAddress] = useState("");

  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const publicShopUrl = shop ? `${origin}/shops/${shop.id}` : "";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ShopStep1Values>({
    resolver: zodResolver(shopStep1Schema),
  });

  const addressValue = watch("address") ?? "";

  const norm = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

  const addressChanged = useMemo(
    () => !!coords && !!confirmedAddress && norm(addressValue) !== norm(confirmedAddress),
    [addressValue, confirmedAddress, coords],
  );

  useEffect(() => {
    if (!shop) {
      return;
    }

    reset({
      name: shop.name,
      description: shop.description ?? "",
      address: shop.address,
      phone: shop.phone ?? "",
      viber_number: shop.viber_number ?? "",
      facebook_url: shop.facebook_url ?? "",
    });

    setHours({
      ...DEFAULT_HOURS,
      ...(shop.operating_hours as OperatingHours),
    });

    setIsActive(shop.is_active);

    if (shop.latitude != null && shop.longitude != null) {
      setCoords({
        lat: shop.latitude,
        lng: shop.longitude,
      });

      setConfirmedAddress(shop.address);
    } else {
      setCoords(null);
      setConfirmedAddress("");
    }

    if (shop.logo_url) {
      getSignedUrl("shop-logos", shop.logo_url).then((url) => {
        if (url) {
          setLogo([
            {
              id: shop.logo_url!,
              url,
              existingPath: shop.logo_url!,
            },
          ]);
        }
      });
    }
  }, [shop, reset]);

  async function onSubmit(values: ShopStep1Values) {
    if (!user) {
      return;
    }

    if (addressChanged) {
      toast.error("The address changed. Confirm the new map location before saving.");

      setPickerOpen(true);

      return;
    }

    let uploadedLogo: string | null = null;

    const previousLogo = shop?.logo_url ?? null;

    try {
      let logoPath: string | null = previousLogo;

      if (logo[0]?.file) {
        uploadedLogo = await uploadUserFile("shop-logos", user.id, logo[0].file);

        logoPath = uploadedLogo;
      } else if (logo.length === 0) {
        logoPath = null;
      }

      await upsert.mutateAsync({
        name: values.name,
        description: values.description || null,
        address: values.address,
        phone: values.phone,
        viber_number: values.viber_number || null,
        facebook_url: normalizeFacebookUrl(values.facebook_url),
        operating_hours: hours,
        logo_url: logoPath,
        is_active: isActive,
        latitude: coords ? coords.lat : null,
        longitude: coords ? coords.lng : null,
      });

      if (previousLogo && previousLogo !== logoPath) {
        await cleanupUserFiles("shop-logos", user.id, [previousLogo]);
      }

      toast.success("Shop updated");
    } catch (error: unknown) {
      if (uploadedLogo) {
        await cleanupUserFiles("shop-logos", user.id, [uploadedLogo]);
      }

      toast.error(error instanceof Error ? error.message : "Failed to save");
    }
  }

  const linkPreview = publicShopUrl.replace(/^https?:\/\//, "");

  return (
    <AppShell title="Shop profile" showBack bottomNav>
      {isLoading ? (
        <div className="space-y-3 p-4">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto w-full max-w-[1120px] space-y-4 px-4 py-4 lg:px-8 lg:py-6"
        >
          <FormSection
            title="Shop status"
            icon={<Store className="h-4 w-4" />}
            description="Turn this off to temporarily hide your shop from Riders. It does not change your operating hours."
          >
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                {isActive ? (
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-success" aria-hidden />
                ) : (
                  <PauseCircle className="h-4.5 w-4.5 shrink-0 text-warning" aria-hidden />
                )}

                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">
                    {isActive ? "Open" : "Temporarily closed"}
                  </p>

                  <p className="text-[13px] leading-relaxed text-muted-foreground">
                    {isActive
                      ? "Your shop is visible to Riders."
                      : "Your shop is hidden from Riders."}
                  </p>
                </div>
              </div>

              <Switch checked={isActive} onCheckedChange={setIsActive} aria-label="Shop open" />
            </div>
          </FormSection>

          <FormSection title="Shop identity" icon={<ImageIcon className="h-4 w-4" />}>
            <FormField label="Shop logo">
              <PhotoUploader photos={logo} onChange={setLogo} max={1} variant="logo" />
            </FormField>

            <FormField label="Shop name" htmlFor="name" required error={errors.name?.message}>
              <Input id="name" className="h-12" {...register("name")} />
            </FormField>

            <FormField label="Description" htmlFor="description" hint="Max 500 characters.">
              <Textarea id="description" rows={3} {...register("description")} />
            </FormField>
          </FormSection>

          <FormSection id="location" title="Location" icon={<MapPin className="h-4 w-4" />}>
            {coords ? (
              <Notice
                tone="success"
                title="Shop location confirmed"
                description={confirmedAddress || "Riders can see your shop on the map."}
              />
            ) : (
              <Notice
                tone="warning"
                title="Shop location not confirmed"
                description="Confirm your location so Riders can see your shop on the map and get accurate distance results."
              />
            )}

            {addressChanged && (
              <Notice
                tone="warning"
                title="Address changed"
                description="Confirm the new map location before saving, otherwise your pin will not match your address."
              />
            )}

            {coords && !pickerOpen && (
              <>
                <ShopLocationPreview
                  coords={coords}
                  className="h-40 w-full overflow-hidden rounded-xl border border-border"
                />

                <p className="text-[12px] text-muted-foreground">
                  Map point: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </p>
              </>
            )}

            {pickerOpen ? (
              <ShopLocationPicker
                initial={coords}
                addressHint={addressValue}
                onCancel={() => setPickerOpen(false)}
                onConfirm={({ lat, lng, formattedAddress }) => {
                  if (!isValidCoords(lat, lng)) {
                    toast.error("That location is not valid. Try again.");

                    return;
                  }

                  setCoords({
                    lat,
                    lng,
                  });

                  const addr = formattedAddress ?? addressValue;

                  if (formattedAddress) {
                    setValue("address", formattedAddress, {
                      shouldValidate: true,
                    });
                  }

                  setConfirmedAddress(addr);

                  setPickerOpen(false);

                  toast.success("Location confirmed — save your changes to publish it.");
                }}
              />
            ) : (
              <div className="space-y-2">
                <Button
                  type="button"
                  variant={coords ? "outline" : "default"}
                  className="h-11 w-full gap-1.5"
                  onClick={() => setPickerOpen(true)}
                >
                  <MapPin className="h-4 w-4" />

                  {coords ? "Edit location" : "Confirm shop location"}
                </Button>

                {coords && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-10 w-full gap-1.5 text-destructive hover:bg-destructive-soft hover:text-destructive"
                      >
                        <MapPinOff className="h-3.5 w-3.5" />
                        Remove location
                      </Button>
                    </AlertDialogTrigger>

                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove shop location?</AlertDialogTitle>

                        <AlertDialogDescription>
                          Riders will no longer see your shop on the map or get distance results
                          until you confirm a location again.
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
          </FormSection>

          <FormSection
            title="Contact details"
            icon={<Phone className="h-4 w-4" />}
            description="How Riders can contact your shop."
          >
            <FormField
              label="Address"
              htmlFor="address"
              required
              error={errors.address?.message}
              hint="Street, barangay, city."
            >
              <Textarea
                id="address"
                rows={2}
                className="min-h-[72px] resize-y"
                {...register("address")}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
              <div className="rounded-xl border border-border bg-background p-3">
                <FormField
                  label="Phone"
                  htmlFor="phone"
                  required
                  error={errors.phone?.message}
                  hint="09XX or +639XX."
                >
                  <Input
                    id="phone"
                    inputMode="tel"
                    className="h-10 bg-surface-muted/40"
                    {...register("phone")}
                  />
                </FormField>
              </div>

              <div className="rounded-xl border border-border bg-background p-3">
                <FormField
                  label="Viber number (Optional)"
                  htmlFor="viber"
                  error={errors.viber_number?.message}
                >
                  <Input
                    id="viber"
                    inputMode="tel"
                    className="h-10 bg-surface-muted/40"
                    {...register("viber_number")}
                  />
                </FormField>
              </div>

              <div className="rounded-xl border border-border bg-background p-3">
                <FormField
                  label="Facebook page (Optional)"
                  htmlFor="facebook"
                  error={errors.facebook_url?.message}
                >
                  <Input
                    id="facebook"
                    inputMode="url"
                    className="h-10 bg-surface-muted/40"
                    placeholder="facebook.com/yourshop"
                    {...register("facebook_url")}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>

          <FormSection
            title="Operating hours"
            icon={<Clock className="h-4 w-4" />}
            description="Turn a day off to mark it closed."
          >
            <OperatingHoursEditor hours={hours} onChange={setHours} />
          </FormSection>

          {shop && (
            <FormSection
              title="Public shop link"
              icon={<ExternalLink className="h-4 w-4" />}
              description="Share this with Riders and customers."
            >
              <p
                className="truncate rounded-xl border border-border bg-secondary/60 px-3 py-2.5 text-[13px] font-medium text-foreground"
                title={publicShopUrl}
              >
                {linkPreview}
              </p>

              <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 gap-1.5"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(publicShopUrl);

                      toast.success("Link copied");
                    } catch {
                      toast.error("Could not copy link");
                    }
                  }}
                >
                  <Copy className="h-4 w-4" />
                  Copy link
                </Button>

                <Button asChild type="button" variant="outline" className="h-11 gap-1.5">
                  <a href={publicShopUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    Open public shop
                  </a>
                </Button>
              </div>
            </FormSection>
          )}

          <div className="pt-1">
            <Button type="submit" size="lg" className="h-12 w-full" disabled={upsert.isPending}>
              {upsert.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      )}
    </AppShell>
  );
}
