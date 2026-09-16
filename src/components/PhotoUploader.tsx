import { useRef, useState } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { validateImage } from "@/lib/storage";
import { cn } from "@/lib/utils";

export type PhotoItem = { id: string; file?: File; url: string; existingPath?: string };

export function PhotoUploader({
  photos,
  onChange,
  max = 4,
  variant = "part",
}: {
  photos: PhotoItem[];
  onChange: (next: PhotoItem[]) => void;
  max?: number;
  /** Visual presentation only — upload behaviour is identical. */
  variant?: "part" | "logo";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const isLogo = variant === "logo";

  function pick(files: FileList | null) {
    if (!files) return;
    setError(null);

    if (isLogo) {
      const file = files.item(0);
      if (!file) return;
      const err = validateImage(file);
      if (err) {
        setError(err);
      } else {
        onChange([{ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }]);
      }
      if (input.current) input.current.value = "";
      return;
    }

    const next = [...photos];
    for (const f of Array.from(files)) {
      if (next.length >= max) break;
      const err = validateImage(f);
      if (err) { setError(err); continue; }
      next.push({ id: crypto.randomUUID(), file: f, url: URL.createObjectURL(f) });
    }
    onChange(next);
    if (input.current) input.current.value = "";
  }

  function remove(id: string) {
    onChange(photos.filter((p) => p.id !== id));
  }

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  if (isLogo) {
    const logo = photos[0];
    return (
      <div>
        <div className="flex items-center gap-3">
          {logo ? (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted">
              <img src={logo.url} alt="Shop logo preview" className="h-full w-full object-contain p-1.5" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => input.current?.click()}
              className={cn(
                "grid h-24 w-24 shrink-0 place-items-center gap-1 rounded-2xl border-2 border-dashed border-border bg-secondary/50 text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                focusRing,
              )}
              aria-label="Add shop logo"
            >
              <ImagePlus className="h-6 w-6" />
              <span className="text-[11px] font-semibold">Add logo</span>
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              Square logos look best. JPEG, PNG or WebP up to 5MB.
            </p>
            {logo && (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-[13px] font-semibold text-foreground",
                    focusRing,
                  )}
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Replace
                </button>
                <button
                  type="button"
                  onClick={() => remove(logo.id)}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive-soft px-3 text-[13px] font-semibold text-destructive",
                    focusRing,
                  )}
                  aria-label="Remove shop logo"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => pick(e.target.files)}
        />
        {error && <p className="mt-2 text-[13px] font-medium text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5 min-[400px]:grid-cols-4">
        {photos.map((p, i) => (
          <div
            key={p.id}
            className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
          >
            <img src={p.url} alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute bottom-1 left-1 rounded-full bg-foreground/80 px-1.5 py-0.5 text-[10px] font-semibold text-background">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(p.id)}
              className={cn(
                "absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-foreground/70 text-background shadow",
                focusRing,
              )}
              aria-label={i === 0 ? "Remove cover photo" : `Remove photo ${i + 1}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-secondary/50 text-muted-foreground transition-colors hover:border-primary hover:text-primary",
              focusRing,
            )}
            aria-label="Add photo"
          >
            <ImagePlus className="h-5 w-5" />
            <span className="text-[11px] font-semibold">Add photo</span>
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => pick(e.target.files)}
      />
      {error && <p className="mt-2 text-[13px] font-medium text-destructive">{error}</p>}
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        Up to {max} photos. JPEG, PNG or WebP, 5MB each. The first photo is used as the main listing image.
      </p>
    </div>
  );
}
