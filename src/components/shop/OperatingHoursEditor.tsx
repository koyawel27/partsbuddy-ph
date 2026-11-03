import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { StatusText } from "@/components/system/StatusText";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { DAYS, DAY_LABELS, type OperatingHours } from "@/lib/validation";

const FULL_DAY: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/**
 * Shared responsive operating-hours editor. Keeps the exact OperatingHours
 * state shape used by onboarding and the shop profile.
 *
 * Each day is a row of a grouped list: the day, its Open/Closed word and switch, then the two
 * time fields. The times sit below the day on phones and beside it from `sm`.
 */
export function OperatingHoursEditor({
  hours,
  onChange,
  flatOnDesktop = false,
}: {
  hours: OperatingHours;
  onChange: (next: OperatingHours) => void;
  /** Drop the card at 1024px and up, where the editor already sits inside a white panel. */
  flatOnDesktop?: boolean;
}) {
  return (
    // The row layout follows the editor's own width (a container query), not the viewport: beside a
    // form-section heading the editor can be narrow on a wide screen, and the inline row then
    // clipped the time fields. Below 32rem the times sit under the day, as on phones.
    <GroupedList
      className={cn(
        "@container",
        flatOnDesktop && "lg:rounded-none lg:bg-transparent lg:shadow-none",
      )}
    >
      {DAYS.map((d) => {
        const day = hours[d];
        const dayName = FULL_DAY[d] ?? DAY_LABELS[d];
        return (
          <GroupedListItem key={d} className={flatOnDesktop ? "lg:px-0" : undefined}>
            <div className="@lg:grid @lg:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] @lg:items-center @lg:gap-4">
              <div className="flex min-h-11 items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-10 text-[15px] font-semibold text-foreground">
                    {DAY_LABELS[d]}
                  </span>
                  <StatusText tone={day.closed ? "neutral" : "ok"}>
                    {day.closed ? "Closed" : "Open"}
                  </StatusText>
                </div>
                <Switch
                  checked={!day.closed}
                  onCheckedChange={(v) => onChange({ ...hours, [d]: { ...day, closed: !v } })}
                  aria-label={`${dayName} open`}
                />
              </div>

              {!day.closed && (
                <div className="mt-2 grid grid-cols-2 gap-3 @lg:mt-0">
                  <label className="block">
                    <span
                      className={cn(
                        "mb-1 block text-label text-muted-foreground",
                        flatOnDesktop && "lg:sr-only",
                      )}
                    >
                      Opens
                    </span>
                    <Input
                      type="time"
                      value={day.open}
                      onChange={(e) =>
                        onChange({ ...hours, [d]: { ...day, open: e.target.value } })
                      }
                      aria-label={`${dayName} opening time`}
                    />
                  </label>
                  <label className="block">
                    <span
                      className={cn(
                        "mb-1 block text-label text-muted-foreground",
                        flatOnDesktop && "lg:sr-only",
                      )}
                    >
                      Closes
                    </span>
                    <Input
                      type="time"
                      value={day.close}
                      onChange={(e) =>
                        onChange({ ...hours, [d]: { ...day, close: e.target.value } })
                      }
                      aria-label={`${dayName} closing time`}
                    />
                  </label>
                </div>
              )}
            </div>
          </GroupedListItem>
        );
      })}
    </GroupedList>
  );
}
