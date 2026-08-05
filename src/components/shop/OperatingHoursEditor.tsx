import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
 */
export function OperatingHoursEditor({
  hours,
  onChange,
}: {
  hours: OperatingHours;
  onChange: (next: OperatingHours) => void;
}) {
  return (
    <div className="space-y-2">
      {DAYS.map((d) => {
        const day = hours[d];
        const dayName = FULL_DAY[d] ?? DAY_LABELS[d];
        return (
          <div key={d} className="rounded-xl border border-border bg-background p-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="text-[14px] font-semibold text-foreground">{DAY_LABELS[d]}</span>
                <span
                  className={
                    day.closed
                      ? "rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"
                      : "rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success"
                  }
                >
                  {day.closed ? "Closed" : "Open"}
                </span>
              </div>
              <Switch
                checked={!day.closed}
                onCheckedChange={(v) => onChange({ ...hours, [d]: { ...day, closed: !v } })}
                aria-label={`${dayName} open`}
              />
            </div>
            {!day.closed && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-muted-foreground">Opens</span>
                  <Input
                    type="time"
                    value={day.open}
                    onChange={(e) => onChange({ ...hours, [d]: { ...day, open: e.target.value } })}
                    className="h-11 text-sm"
                    aria-label={`${dayName} opening time`}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-muted-foreground">Closes</span>
                  <Input
                    type="time"
                    value={day.close}
                    onChange={(e) => onChange({ ...hours, [d]: { ...day, close: e.target.value } })}
                    className="h-11 text-sm"
                    aria-label={`${dayName} closing time`}
                  />
                </label>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
