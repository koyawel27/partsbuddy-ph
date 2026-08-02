import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { requireShopOwner } from "@/lib/route-guards";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/FormField";
import { PhotoUploader, type PhotoItem } from "@/components/PhotoUploader";
import { shopStep1Schema, DAYS, DAY_LABELS, DEFAULT_HOURS, type OperatingHours } from "@/lib/validation";
import { uploadUserFile } from "@/lib/storage";
import { useSession } from "@/hooks/useAuth";
import { useMyShop, useUpsertShop } from "@/hooks/useShop";
import { ShopLocationPicker, ShopLocationPreview, isValidCoords, type Coords } from "@/components/shop/ShopLocationPicker";

export const Route = createFileRoute("/_authenticated/onboarding")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Set up your shop — PartsPH" },
      { name: "description", content: "Set up your PartsPH shop profile in three quick steps." },
      { property: "og:title", content: "Set up your shop — PartsPH" },
      { property: "og:description", content: "Set up your PartsPH shop profile in three quick steps." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Onboarding,
});

function Onboarding() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [done, setDone] = useState(false);
  const [logo, setLogo] = useState<PhotoItem[]>([]);
  const [hours, setHours] = useState<OperatingHours>(DEFAULT_HOURS);
  const [step1Data, setStep1Data] = useState<null | Record<string, string>>(null);
  const { user } = useSession();
  const { data: shop } = useMyShop();
  const upsert = useUpsertShop();
  const navigate = useNavigate();

  useEffect(() => {
    if (shop && !done) navigate({ to: "/dashboard", replace: true });
  }, [shop, done, navigate]);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(shopStep1Schema),
  });

  async function onStep1(values: Record<string, string>) {
    setStep1Data(values);
    setStep(2);
  }

  async function onFinish() {
    if (!step1Data || !user) return;
    try {
      let logoPath: string | null = null;
      if (logo[0]?.file) logoPath = await uploadUserFile("shop-logos", user.id, logo[0].file);
      await upsert.mutateAsync({
        name: step1Data.name,
        description: step1Data.description || null,
        address: step1Data.address,
        phone: step1Data.phone,
        viber_number: step1Data.viber_number || null,
        operating_hours: hours,
        logo_url: logoPath,
        latitude: coords ? coords.lat : null,
        longitude: coords ? coords.lng : null,
      });
      toast.success("Shop launched!");
      setDone(true);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save shop");
    }
  }

  if (done) {
    return (
      <div className="app-container px-5 py-10">
        <h1 className="text-2xl font-bold">Your shop profile is ready</h1>
        {coords ? (
          <p className="mt-3 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
            Shop location confirmed. Riders will see your shop on the map with accurate distance.
          </p>
        ) : (
          <p className="mt-3 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
            Shop location is still unconfirmed. Your shop can appear in part search, but distance and map
            placement will remain unavailable until you confirm its location.
          </p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          Add your first available part so Riders can find your shop. Shops only appear in Rider
          discovery once they have at least one available part with a quantity greater than zero.
        </p>
        <Button
          size="lg"
          className="mt-6 h-12 w-full"
          onClick={() => navigate({ to: "/parts/new" })}
        >
          Add First Part
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="mt-3 h-12 w-full"
          onClick={() => navigate({ to: "/dashboard", replace: true })}
        >
          Go to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="app-container px-5 py-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Step {step} of 3
      </p>
      <div className="mt-2 flex gap-2">
        <div className="h-1 flex-1 rounded-full bg-primary" />
        <div className={`h-1 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-border"}`} />
        <div className={`h-1 flex-1 rounded-full ${step === 3 ? "bg-primary" : "bg-border"}`} />
      </div>
      <h1 className="mt-4 text-2xl font-bold">
        {step === 1 ? "Tell us about your shop" : step === 2 ? "Confirm shop location" : "Logo & hours"}
      </h1>

      {step === 2 ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-muted-foreground">
            Confirm where your shop is on the map so Riders get accurate distance results. You can skip this
            and add it later from your Shop profile.
          </p>
          {coords ? (
            <div className="space-y-2 rounded-xl border bg-card p-3">
              <p className="text-sm font-semibold">Shop location confirmed</p>
              <ShopLocationPreview coords={coords} />
              <p className="text-[11px] text-muted-foreground">
                Map point: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              </p>
              <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => setCoords(null)}>
                Change location
              </Button>
            </div>
          ) : (
            <ShopLocationPicker
              addressHint={step1Data?.address ?? ""}
              onConfirm={({ lat, lng }) => {
                if (!isValidCoords(lat, lng)) {
                  toast.error("That location is not valid. Try again.");
                  return;
                }
                setCoords({ lat, lng });
                toast.success("Location confirmed");
              }}
            />
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
            <Button className="flex-1" onClick={() => setStep(3)}>
              {coords ? "Continue" : "Skip for now"}
            </Button>
          </div>
        </div>
      ) : step === 1 ? (
        <form onSubmit={handleSubmit(onStep1)} className="mt-6 space-y-4">
          <FormField label="Shop name" htmlFor="name" required error={errors.name?.message}>
            <Input id="name" {...register("name")} />
          </FormField>
          <FormField label="Description" htmlFor="description" error={errors.description?.message}>
            <Textarea id="description" rows={3} {...register("description")} />
          </FormField>
          <FormField label="Address" htmlFor="address" required error={errors.address?.message}>
            <Textarea id="address" rows={2} {...register("address")} />
          </FormField>
          <FormField label="Phone" htmlFor="phone" required error={errors.phone?.message} hint="Format: 09XX or +639XX">
            <Input id="phone" inputMode="tel" {...register("phone")} />
          </FormField>
          <FormField label="Viber number" htmlFor="viber" error={errors.viber_number?.message}>
            <Input id="viber" inputMode="tel" {...register("viber_number")} />
          </FormField>
          <Button type="submit" size="lg" className="h-12 w-full">Continue</Button>
        </form>
      ) : (
        <div className="mt-6 space-y-6">
          <FormField label="Shop logo (optional)">
            <PhotoUploader photos={logo} onChange={setLogo} max={1} />
          </FormField>
          <div>
            <p className="text-sm font-medium">Operating hours</p>
            <div className="mt-2 space-y-2">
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
                  <Switch
                    checked={!hours[d].closed}
                    onCheckedChange={(v) => setHours({ ...hours, [d]: { ...hours[d], closed: !v } })}
                    aria-label="Open"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>Back</Button>
            <Button className="flex-1" onClick={onFinish} disabled={upsert.isPending}>
              {upsert.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Launch My Shop
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}