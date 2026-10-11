import { MessageCircle, Navigation, Phone } from "lucide-react";
import { FacebookIcon } from "@/components/system/FacebookIcon";
import { Button } from "@/components/ui/button";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { directionsUrl } from "@/lib/directions";
import { cn } from "@/lib/utils";

export type ContactShop = {
  id: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  viber_number: string | null;
  facebook_url?: string | null;
};

function viberUrl(number: string) {
  return `viber://chat?number=${encodeURIComponent(number.replace(/^0/, "+63"))}`;
}

type Channel = "call" | "viber" | "directions" | "facebook";

/**
 * One implementation of the Rider's contact channels. A channel the shop has not provided is
 * not rendered at all (no disabled or dead links). Directions always exist: they fall back to an
 * address search. The first available channel is the primary action.
 *
 * Tracking is exactly what the screens did before: `call_click` only with a phone number,
 * `viber_click` only with a Viber number, `direction_click` on every directions tap, and no
 * event for Facebook.
 *
 * - `bar`: one row for the fixed contact bar. Directions and Facebook become icon buttons
 *   unless Directions is the only labelled action.
 * - `grid`: every channel labelled, for desktop panels.
 */
export function ContactActions({
  shop,
  layout = "bar",
  className,
}: {
  shop: ContactShop;
  layout?: "bar" | "grid";
  className?: string;
}) {
  const track = useTrackEvent();

  const channels: Channel[] = [];
  if (shop.phone) channels.push("call");
  if (shop.viber_number) channels.push("viber");
  channels.push("directions");
  if (shop.facebook_url) channels.push("facebook");

  const primary = channels[0];
  const bar = layout === "bar";
  const size = bar ? "lg" : "default";

  return (
    <div
      className={cn(
        bar
          ? "flex items-center gap-2"
          : "grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2",
        className,
      )}
    >
      {channels.map((channel) => {
        const variant = channel === primary ? "default" : "secondary";
        // In the bar, only the first two channels carry text; the rest are icon buttons.
        const iconOnly = bar && channel !== primary && channel !== "viber";
        const widthClass = iconOnly
          ? "w-(--control-height-lg) shrink-0 px-0 [&_svg]:size-5"
          : channel === primary
            ? "min-w-0 flex-[1.4]"
            : "min-w-0 flex-1";

        if (channel === "call" && shop.phone) {
          return (
            <Button key={channel} asChild variant={variant} size={size} className={widthClass}>
              <a
                href={`tel:${shop.phone}`}
                onClick={() => track({ eventType: "call_click", shopId: shop.id })}
              >
                <Phone aria-hidden />
                {bar ? "Call shop" : "Call"}
              </a>
            </Button>
          );
        }

        if (channel === "viber" && shop.viber_number) {
          return (
            <Button key={channel} asChild variant={variant} size={size} className={widthClass}>
              <a
                href={viberUrl(shop.viber_number)}
                onClick={() => track({ eventType: "viber_click", shopId: shop.id })}
              >
                <MessageCircle aria-hidden />
                Viber
              </a>
            </Button>
          );
        }

        if (channel === "directions") {
          return (
            <Button key={channel} asChild variant={variant} size={size} className={widthClass}>
              <a
                href={directionsUrl(shop)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={iconOnly ? "Get directions" : undefined}
                onClick={() => track({ eventType: "direction_click", shopId: shop.id })}
              >
                <Navigation aria-hidden />
                {!iconOnly && (bar ? "Get directions" : "Directions")}
              </a>
            </Button>
          );
        }

        if (channel === "facebook" && shop.facebook_url) {
          return (
            <Button key={channel} asChild variant={variant} size={size} className={widthClass}>
              <a
                href={shop.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={iconOnly ? "Open Facebook page" : undefined}
              >
                <FacebookIcon />
                {!iconOnly && "Facebook"}
              </a>
            </Button>
          );
        }

        return null;
      })}
    </div>
  );
}

/**
 * The fixed phone contact bar. It replaces the tab bar on Part and Shop detail, so pages that
 * render it add `pb-contact-bar`. Safe-area insets are applied on the bottom and both sides.
 */
export function ContactBar({ shop }: { shop: ContactShop }) {
  return (
    <div className="rider-shell-width contact-bar-safe fixed inset-x-0 bottom-0 z-40 rounded-t-sheet bg-card pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-3 shadow-bar">
      <ContactActions shop={shop} layout="bar" />
    </div>
  );
}
