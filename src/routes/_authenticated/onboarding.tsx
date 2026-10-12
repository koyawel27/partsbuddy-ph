import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/FormField";
import { FormSection } from "@/components/FormSection";
import { Notice } from "@/components/Notice";
import { PhotoUploader, type PhotoItem } from "@/components/PhotoUploader";
import {
  ShopLocationPicker,
  ShopLocationPreview,
  isValidCoords,
  type Coords,
} from "@/components/shop/ShopLocationPicker";
import { OperatingHoursEditor } from "@/components/shop/OperatingHoursEditor";
import { StepIndicator } from "@/components/StepIndicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/hooks/useAuth";
import { useOwnerGround } from "@/hooks/useOwnerGround";
import { useMyShop, useUpsertShop } from "@/hooks/useShop";
import { requireShopOwner } from "@/lib/route-guards";
import { cleanupUserFiles, uploadUserFile } from "@/lib/storage";
import { DEFAULT_HOURS, shopStep1Schema, type OperatingHours } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/onboarding")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      {
        title: "Set up your shop — PartsPH",
      },
      {
        name: "description",
        content: "Set up your PartsPH shop profile in three quick steps.",
      },
      {
        property: "og:title",
        content: "Set up your shop — PartsPH",
      },
      {
        property: "og:description",
        content: "Set up your PartsPH shop profile in three quick steps.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: Onboarding,
});

const STEPS = ["Shop details", "Location", "Finish"];

function Onboarding() {
  useOwnerGround();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [coords, setCoords] = useState<Coords | null>(null);

  const [confirmedAddress, setConfirmedAddress] = useState("");

  const [done, setDone] = useState(false);

  const [logo, setLogo] = useState<PhotoItem[]>([]);

  const [hours, setHours] = useState<OperatingHours>(DEFAULT_HOURS);

  const [step1Data, setStep1Data] = useState<Record<string, string> | null>(null);

  const { user } = useSession();

  const { data: shop } = useMyShop();

  const upsert = useUpsertShop();

  const navigate = useNavigate();

  useEffect(() => {
    if (shop && !done) {
      navigate({
        to: "/dashboard",
        replace: true,
      });
    }
  }, [shop, done, navigate]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(shopStep1Schema),
  });

  const normalizeAddress = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

  async function onStep1(values: Record<string, string>) {
    const previousAddress = step1Data?.address ?? "";

    if (
      coords &&
      previousAddress &&
      normalizeAddress(values.address) !== normalizeAddress(previousAddress)
    ) {
      setCoords(null);
      setConfirmedAddress("");
    }

    setStep1Data(values);
    setStep(2);
  }

  const onFinish = handleSubmit(
    async (values: Record<string, string>) => {
      if (!user) {
        return;
      }

      let uploadedLogo: string | null = null;

      try {
        let logoPath: string | null = null;

        if (logo[0]?.file) {
          uploadedLogo = await uploadUserFile("shop-logos", user.id, logo[0].file);

          logoPath = uploadedLogo;
        }

        await upsert.mutateAsync({
          name: values.name,
          description: values.description || null,
          address: values.address,
          phone: values.phone,
          viber_number: values.viber_number || null,
          operating_hours: hours,
          logo_url: logoPath,
          latitude: coords ? coords.lat : null,
          longitude: coords ? coords.lng : null,
        });

        toast.success("Shop launched!");

        setDone(true);
      } catch (error: unknown) {
        if (uploadedLogo) {
          await cleanupUserFiles("shop-logos", user.id, [uploadedLogo]);
        }

        toast.error(error instanceof Error ? error.message : "Failed to save shop");
      }
    },
    () => {
      toast.error("Review your shop details before launching.");

      setStep(1);
    },
  );

  if (done) {
    return (
      <div className="min-h-screen bg-background lg:bg-muted/30">
        <div className="mx-auto flex min-h-screen w-full max-w-[900px] items-start justify-center px-4 py-8 md:px-6 lg:items-center lg:px-8 lg:py-12">
          <main className="w-full lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-10 lg:shadow-[var(--shadow-card)]">
            <div className="flex flex-col items-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-success-soft text-success lg:h-20 lg:w-20">
                <CheckCircle2 className="h-9 w-9 lg:h-11 lg:w-11" />
              </span>

              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                Setup complete
              </p>

              <h1 className="mt-2 text-[23px] font-bold leading-tight lg:text-[30px] lg:font-extrabold">
                Your shop profile is ready
              </h1>

              <p className="mt-2 max-w-[480px] text-[14px] leading-relaxed text-muted-foreground">
                Riders can find your shop once your inventory is live.
              </p>
            </div>

            <div className="mx-auto mt-7 max-w-[620px] space-y-3">
              {coords ? (
                <Notice
                  tone="success"
                  title="Shop location confirmed"
                  description="Riders will see your shop on the map with accurate distance."
                />
              ) : (
                <Notice
                  tone="warning"
                  title="Shop location not confirmed"
                  description="Your shop can still appear in part search, but map placement and distance stay unavailable until you confirm its location."
                />
              )}

              <Notice
                tone="info"
                title="Add your first part to go live"
                description="Shops only appear in Rider discovery once they have at least one available part with a quantity greater than zero."
              />
            </div>

            <div className="mx-auto mt-7 grid max-w-[620px] gap-3 sm:grid-cols-2">
              <Button
                size="lg"
                className="h-12 w-full"
                onClick={() =>
                  navigate({
                    to: "/parts/new",
                  })
                }
              >
                Add First Part
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full"
                onClick={() =>
                  navigate({
                    to: "/dashboard",
                    replace: true,
                  })
                }
              >
                Go to dashboard
              </Button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:bg-muted/30">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 md:px-6 lg:grid lg:min-h-screen lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-8 lg:py-10 xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-14">
        {/* Desktop setup rail */}
        <aside className="hidden lg:sticky lg:top-10 lg:block">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Store className="h-5 w-5" />
            </span>

            <div>
              <p className="text-[15px] font-extrabold tracking-tight">PartsPH</p>

              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Shop setup
              </p>
            </div>
          </div>

          <h1 className="mt-8 text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em]">
            Set up your shop
          </h1>

          <p className="mt-3 max-w-[250px] text-[13px] leading-relaxed text-muted-foreground">
            Complete these three steps so Riders can discover and contact your business.
          </p>

          <ol className="mt-8 space-y-1">
            {STEPS.map((label, index) => {
              const number = (index + 1) as 1 | 2 | 3;

              const active = step === number;

              const complete = step > number;

              return (
                <li
                  key={label}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 ${
                    active ? "bg-card shadow-sm ring-1 ring-border" : ""
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-extrabold ${
                      complete
                        ? "bg-success-soft text-success"
                        : active
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {complete ? <Check className="h-4 w-4" /> : number}
                  </span>

                  <div>
                    <p
                      className={`text-[13px] font-bold ${
                        active ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {label}
                    </p>

                    {active && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">Current step</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 border-t border-border pt-5">
            <p className="text-[11px] font-bold text-foreground">Your progress is simple</p>

            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              You can skip map confirmation and add it later from Shop Profile.
            </p>
          </div>
        </aside>

        {/* Main setup content */}
        <main className="min-w-0 lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-8 lg:shadow-[var(--shadow-card)] xl:p-10">
          {/* Mobile brand */}
          <div className="flex items-center gap-2 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Store className="h-4 w-4" />
            </span>

            <span className="text-[14px] font-bold tracking-tight">PartsPH shop setup</span>
          </div>

          <div className="lg:hidden">
            <StepIndicator steps={STEPS} current={step} className="mt-4" />
          </div>

          <div className="mt-5 lg:mt-0">
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-primary lg:block">
              Step {step} of 3
            </p>

            <h1 className="text-[23px] font-bold leading-tight lg:mt-2 lg:text-[30px] lg:font-extrabold lg:tracking-[-0.025em]">
              {step === 1
                ? "Tell us about your shop"
                : step === 2
                  ? "Confirm shop location"
                  : "Logo & operating hours"}
            </h1>

            <p className="mt-1.5 max-w-[680px] text-[14px] leading-relaxed text-muted-foreground">
              {step === 1
                ? "Riders use these details to recognise and contact your shop."
                : step === 2
                  ? "A confirmed map pin gives Riders accurate distance results."
                  : "Finish with a logo and the hours you're open."}
            </p>
          </div>

          {step === 2 ? (
            <div className="mt-6 space-y-5">
              {coords ? (
                <FormSection
                  title="Location confirmed"
                  icon={<MapPin className="h-4 w-4" />}
                  description="Riders will see this pin on the map."
                >
                  <Notice
                    tone="success"
                    title="Shop location confirmed"
                    description={confirmedAddress || undefined}
                  />

                  <ShopLocationPreview coords={coords} />

                  <p className="text-[12px] text-muted-foreground">
                    Map point: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-10"
                    onClick={() => {
                      setCoords(null);

                      setConfirmedAddress("");
                    }}
                  >
                    Change location
                  </Button>
                </FormSection>
              ) : (
                <FormSection
                  title="Place your shop on the map"
                  icon={<MapPin className="h-4 w-4" />}
                  description="Search your address, use your current location, or drop the pin yourself."
                >
                  <Notice
                    tone="info"
                    title="Why this helps"
                    description="Riders sort results by distance. Skipping only affects map placement and distance — your parts still appear in search."
                  />

                  <ShopLocationPicker
                    addressHint={step1Data?.address ?? ""}
                    onConfirm={({ lat, lng, formattedAddress }) => {
                      if (!isValidCoords(lat, lng)) {
                        toast.error("That location is not valid. Try again.");

                        return;
                      }

                      setCoords({
                        lat,
                        lng,
                      });

                      const address = formattedAddress?.trim() || step1Data?.address || "";

                      if (formattedAddress?.trim()) {
                        setValue("address", address, {
                          shouldValidate: true,
                        });

                        setStep1Data((current) =>
                          current
                            ? {
                                ...current,
                                address,
                              }
                            : current,
                        );
                      }

                      setConfirmedAddress(address);

                      toast.success("Location confirmed");
                    }}
                  />
                </FormSection>
              )}

              <div className="flex gap-2 border-t border-border pt-5 lg:justify-end">
                <Button
                  variant="outline"
                  className="h-12 flex-1 lg:flex-none lg:min-w-[130px]"
                  onClick={() => setStep(1)}
                >
                  Back
                </Button>

                <Button
                  className="h-12 flex-1 lg:flex-none lg:min-w-[180px]"
                  onClick={() => setStep(3)}
                >
                  {coords ? "Continue" : "Skip for now"}
                </Button>
              </div>
            </div>
          ) : step === 1 ? (
            <form onSubmit={handleSubmit(onStep1)} className="mt-6">
              <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
                <FormSection title="Shop identity" icon={<Store className="h-4 w-4" />}>
                  <FormField label="Shop name" htmlFor="name" required error={errors.name?.message}>
                    <Input id="name" className="h-12" {...register("name")} />
                  </FormField>

                  <FormField
                    label="Description"
                    htmlFor="description"
                    error={errors.description?.message}
                    hint="A short line about what you specialise in. Max 500 characters."
                  >
                    <Textarea id="description" rows={4} {...register("description")} />
                  </FormField>
                </FormSection>

                <FormSection
                  title="Contact & address"
                  icon={<Phone className="h-4 w-4" />}
                  description="Riders use these to find and reach you."
                >
                  <FormField
                    label="Address"
                    htmlFor="address"
                    required
                    error={errors.address?.message}
                    hint="Street, barangay, city — long addresses are fine."
                  >
                    <Textarea
                      id="address"
                      rows={3}
                      className="break-words"
                      {...register("address")}
                    />
                  </FormField>

                  <FormField
                    label="Phone"
                    htmlFor="phone"
                    required
                    error={errors.phone?.message}
                    hint="Philippine mobile format: 09XXXXXXXXX or +639XXXXXXXXX."
                  >
                    <Input id="phone" inputMode="tel" className="h-12" {...register("phone")} />
                  </FormField>

                  <FormField
                    label="Viber number"
                    htmlFor="viber"
                    error={errors.viber_number?.message}
                    hint="Optional. Riders can message you on Viber."
                  >
                    <Input
                      id="viber"
                      inputMode="tel"
                      className="h-12"
                      {...register("viber_number")}
                    />
                  </FormField>
                </FormSection>
              </div>

              <div className="mt-6 flex border-t border-border pt-5 lg:justify-end">
                <Button type="submit" size="lg" className="h-12 w-full lg:w-auto lg:min-w-[180px]">
                  Continue
                </Button>
              </div>
            </form>
          ) : (
            <div className="mt-6">
              <div className="grid gap-5 xl:grid-cols-[minmax(250px,0.72fr)_minmax(0,1.28fr)] xl:items-start">
                <FormSection
                  title="Shop logo"
                  icon={<ImageIcon className="h-4 w-4" />}
                  description="Optional, but it helps Riders recognise your shop."
                >
                  <PhotoUploader photos={logo} onChange={setLogo} max={1} variant="logo" />
                </FormSection>

                <FormSection
                  title="Operating hours"
                  icon={<Clock className="h-4 w-4" />}
                  description="Turn a day off to mark it closed."
                >
                  <OperatingHoursEditor hours={hours} onChange={setHours} />
                </FormSection>
              </div>

              <div className="mt-6 flex gap-2 border-t border-border pt-5 lg:justify-end">
                <Button
                  variant="outline"
                  className="h-12 flex-1 lg:flex-none lg:min-w-[130px]"
                  onClick={() => setStep(2)}
                >
                  Back
                </Button>

                <Button
                  className="h-12 flex-1 lg:flex-none lg:min-w-[190px]"
                  onClick={onFinish}
                  disabled={upsert.isPending}
                >
                  {upsert.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Launch My Shop
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
