import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Clock,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MapPin,
  MapPinOff,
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
import { StatusText } from "@/components/system/StatusText";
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
import { useUnsavedChangesGuard } from "@/components/UnsavedChangesGuard";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { cleanupUserFiles, getSignedUrl, uploadUserFile } from "@/lib/storage";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/shop")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      {
        title: "Shop profile — Partrove",
      },
      {
        name: "description",
        content: "Edit your shop details, hours, and status.",
      },
      {
        property: "og:title",
        content: "Shop profile — Partrove",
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

  // One tree: desktop has a status and save column beside the form; phones and tablets keep the
  // single column and the save bar above the tab bar.
  const isDesktop = useIsDesktop();

  const [logo, setLogo] = useState<PhotoItem[]>([]);

  const [hours, setHours] = useState<OperatingHours>(DEFAULT_HOURS);

  const [isActive, setIsActive] = useState(true);

  const [origin, setOrigin] = useState("");

  const [coords, setCoords] = useState<Coords | null>(null);

  const [confirmedAddress, setConfirmedAddress] = useState("");

  const [pickerOpen, setPickerOpen] = useState(false);

  // The form is filled once per shop, and again after a save. The shop query refetches on window
  // focus; resetting then would throw away anything the seller has changed and not yet saved.
  const filledFor = useRef<string | null>(null);

  const refillAfterSave = useRef(false);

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
    formState: { errors, isDirty },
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

    if (filledFor.current === shop.id && !refillAfterSave.current) {
      return;
    }

    filledFor.current = shop.id;
    refillAfterSave.current = false;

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
    } else {
      setLogo([]);
    }
  }, [shop, reset]);

  // Anything outside react-hook-form that differs from the saved shop counts as unsaved too.
  const hoursChanged = useMemo(
    () =>
      !!shop &&
      JSON.stringify(hours) !==
        JSON.stringify({ ...DEFAULT_HOURS, ...(shop.operating_hours as OperatingHours) }),
    [hours, shop],
  );

  const unsaved =
    isDirty ||
    hoursChanged ||
    (!!shop && isActive !== shop.is_active) ||
    (!!shop && (coords?.lat ?? null) !== shop.latitude) ||
    (!!shop && (coords?.lng ?? null) !== shop.longitude) ||
    !!logo[0]?.file;

  // Ask before leaving with unsaved edits; a save in flight is not "unsaved".
  const { dialog: unsavedDialog } = useUnsavedChangesGuard(unsaved && !upsert.isPending);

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

      // Set before the save so the refetch that follows it refills the form, whenever it lands.
      refillAfterSave.current = true;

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

      // The saved values are now the baseline: the form and the logo stop reading as unsaved
      // (and a logo that was just uploaded is not uploaded again by the next save).
      reset(values);

      setLogo(
        logoPath && logo[0] ? [{ id: logoPath, url: logo[0].url, existingPath: logoPath }] : [],
      );

      toast.success("Shop updated");
    } catch (error: unknown) {
      refillAfterSave.current = false;

      if (uploadedLogo) {
        await cleanupUserFiles("shop-logos", user.id, [uploadedLogo]);
      }

      toast.error(error instanceof Error ? error.message : "Failed to save");
    }
  }

  const linkPreview = publicShopUrl.replace(/^https?:\/\//, "");

  const statusSection = (
    <FormSection
      panel
      title="Shop status"
      icon={<Store className="h-4 w-4" />}
      description="Turn this off to temporarily hide your shop from Customers. It does not change your operating hours."
    >
      <div className="flex items-center justify-between gap-3 rounded-card bg-surface-muted p-4">
        <div className="min-w-0">
          <StatusText tone={isActive ? "ok" : "warn"} className="text-[15px]">
            {isActive ? "Open" : "Temporarily closed"}
          </StatusText>

          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            {isActive
              ? "Your shop can appear in Customer search when a part is available."
              : "Your shop is hidden from Customer search."}
          </p>
        </div>

        <Switch checked={isActive} onCheckedChange={setIsActive} aria-label="Shop open" />
      </div>
    </FormSection>
  );

  const identitySection = (
    <FormSection panel title="Shop identity" icon={<ImageIcon className="h-4 w-4" />}>
      <FormField label="Shop logo">
        <PhotoUploader photos={logo} onChange={setLogo} max={1} variant="logo" />
      </FormField>

      <FormField label="Shop name" htmlFor="name" required error={errors.name?.message}>
        <Input
          id="name"
          autoComplete="organization"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor="description"
        error={errors.description?.message}
        hint="Max 500 characters."
      >
        <Textarea
          id="description"
          rows={3}
          aria-invalid={!!errors.description}
          {...register("description")}
        />
      </FormField>
    </FormSection>
  );

  const locationSection = (
    <FormSection panel id="location" title="Location" icon={<MapPin className="h-4 w-4" />}>
      {coords ? (
        <Notice
          tone="success"
          title="Shop location confirmed"
          description={confirmedAddress || "Customers can see your shop on the map."}
        />
      ) : (
        <Notice
          tone="warning"
          title="Shop location not confirmed"
          description="Confirm your location so Customers can see your shop on the map and get accurate distance results."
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
            className="h-40 w-full overflow-hidden rounded-card lg:h-56"
          />

          <p className="text-[12px] tabular-nums text-muted-foreground">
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
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant={coords ? "secondary" : "default"}
            className="gap-1.5 sm:flex-1"
            onClick={() => setPickerOpen(true)}
          >
            <MapPin className="h-4 w-4" />

            {coords ? "Edit location" : "Confirm shop location"}
          </Button>

          {coords && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructiveGhost" className="gap-1.5 sm:flex-1">
                  <MapPinOff className="h-4 w-4" />
                  Remove location
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove shop location?</AlertDialogTitle>

                  <AlertDialogDescription>
                    Customers will no longer see your shop on the map or get distance results until
                    you confirm a location again.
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
  );

  const contactSection = (
    <FormSection
      panel
      title="Contact details"
      icon={<Phone className="h-4 w-4" />}
      description="How Customers can contact your shop."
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
          aria-invalid={!!errors.address}
          {...register("address")}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Phone"
          htmlFor="phone"
          required
          error={errors.phone?.message}
          hint="With country code, e.g. +63 917 123 4567, or 09XXXXXXXXX."
        >
          <Input
            id="phone"
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
        </FormField>

        <FormField
          label="Viber number (Optional)"
          htmlFor="viber"
          error={errors.viber_number?.message}
        >
          <Input
            id="viber"
            inputMode="tel"
            aria-invalid={!!errors.viber_number}
            {...register("viber_number")}
          />
        </FormField>

        <FormField
          label="Facebook page (Optional)"
          htmlFor="facebook"
          error={errors.facebook_url?.message}
          className="sm:col-span-2"
        >
          <Input
            id="facebook"
            inputMode="url"
            aria-invalid={!!errors.facebook_url}
            placeholder="facebook.com/yourshop"
            {...register("facebook_url")}
          />
        </FormField>
      </div>
    </FormSection>
  );

  const hoursSection = (
    <FormSection
      panel
      title="Operating hours"
      icon={<Clock className="h-4 w-4" />}
      description="Turn a day off to mark it closed."
    >
      <OperatingHoursEditor hours={hours} onChange={setHours} flatOnDesktop />
    </FormSection>
  );

  const linkSection = shop ? (
    <FormSection
      panel
      title="Public shop link"
      icon={<ExternalLink className="h-4 w-4" />}
      description="Share this with customers."
    >
      <p
        className="truncate rounded-control bg-surface-muted px-3.5 py-3 text-[14px] font-medium text-foreground"
        title={publicShopUrl}
      >
        {linkPreview}
      </p>

      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:grid-cols-1">
        <Button
          type="button"
          variant="secondary"
          className="gap-1.5"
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

        <Button asChild type="button" variant="secondary" className="gap-1.5">
          <a href={publicShopUrl} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" />
            Open public shop
          </a>
        </Button>
      </div>
    </FormSection>
  ) : null;

  return (
    <AppShell title="Shop profile">
      {isLoading ? (
        <div className="mx-auto w-full max-w-[84rem] space-y-4 px-4 py-4 lg:px-8">
          <Skeleton className="h-40 rounded-card" />
          <Skeleton className="h-40 rounded-card" />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto w-full max-w-4xl px-4 pt-2 md:px-6 lg:max-w-[84rem] lg:px-8"
        >
          {isDesktop ? (
            <div className="grid items-stretch gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="min-w-0 space-y-6">
                {identitySection}
                {contactSection}
                {locationSection}
                {hoursSection}
              </div>

              <aside aria-label="Shop status and save" className="flex min-w-0 flex-col gap-6">
                {statusSection}

                {linkSection}

                <div className="sticky top-20 rounded-card bg-card p-5 shadow-rest">
                  <p
                    className={
                      unsaved
                        ? "text-[14px] font-semibold text-foreground"
                        : "text-[14px] text-muted-foreground"
                    }
                    aria-live="polite"
                  >
                    {unsaved ? "You have unsaved changes" : "No unsaved changes"}
                  </p>

                  <Button
                    type="submit"
                    size="lg"
                    className="mt-3 w-full"
                    disabled={upsert.isPending}
                  >
                    {upsert.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    {upsert.isPending ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </aside>
            </div>
          ) : (
            <>
              <div className="space-y-6 pb-6">
                {statusSection}
                {identitySection}
                {locationSection}
                {contactSection}
                {hoursSection}
                {linkSection}
              </div>

              {/* The save bar sits above the tab bar on phones and tablets. It is always there to
                  save with, and says so when there are changes that have not been saved. */}
              <div className="sticky bottom-[calc(var(--rider-bottom-nav-height)+env(safe-area-inset-bottom))] z-20 -mx-4 bg-card px-4 py-3 shadow-bar md:-mx-6 md:px-6">
                <div className="flex items-center justify-between gap-3 md:justify-end">
                  <p
                    className="min-w-0 text-[13px] font-medium text-muted-foreground md:mr-auto"
                    aria-live="polite"
                  >
                    {unsaved ? "You have unsaved changes" : ""}
                  </p>

                  <Button
                    type="submit"
                    size="lg"
                    className="shrink-0 md:px-10"
                    disabled={upsert.isPending}
                  >
                    {upsert.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    {upsert.isPending ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </form>
      )}

      {unsavedDialog}
    </AppShell>
  );
}
