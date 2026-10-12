import { useRef, useState } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhotoTile } from "@/components/system/PhotoTile";
import { validateImage } from "@/lib/storage";
import { cn } from "@/lib/utils";

export type PhotoItem = { id: string; file?: File; url: string; existingPath?: string };

export function PhotoUploader({
  photos,
  onChange,
  max = 4,
  variant = "part",
  gridClassName,
}: {
  photos: PhotoItem[];
  onChange: (next: PhotoItem[]) => void;
  max?: number;
  /** Visual presentation only — upload behaviour is identical. */
  variant?: "part" | "logo";
  /** Overrides the tile grid of the `part` variant, e.g. a narrower column on desktop. */
  gridClassName?: string;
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
      if (err) {
        setError(err);
        continue;
      }
      next.push({ id: crypto.randomUUID(), file: f, url: URL.createObjectURL(f) });
    }
    onChange(next);
    if (input.current) input.current.value = "";
  }

  function remove(id: string) {
    onChange(photos.filter((p) => p.id !== id));
  }

  // Photos sit in tint tiles with no frame (docs/DESIGN_SYSTEM.md "Photos"). The empty "add"
  // tile is a tint tile too: a dashed outline would be a decorative line.
  const addTile =
    "flex flex-col items-center justify-center gap-1 bg-surface-muted text-muted-foreground transition-colors duration-(--duration-quick) hover:bg-secondary-hover hover:text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  if (isLogo) {
    const logo = photos[0];
    return (
      <div>
        <div className="flex items-center gap-4">
          {logo ? (
            <PhotoTile className="h-24 w-24 rounded-card">
              <img
                src={logo.url}
                alt="Shop logo preview"
                className="h-full w-full object-contain p-1.5"
              />
            </PhotoTile>
          ) : (
            <button
              type="button"
              onClick={() => input.current?.click()}
              className={cn(addTile, "h-24 w-24 shrink-0 rounded-card")}
              aria-label="Add shop logo"
            >
              <ImagePlus className="h-6 w-6" aria-hidden />
              <span className="text-[12px] font-semibold">Add logo</span>
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              Square logos look best. JPEG, PNG or WebP up to 5MB.
            </p>
            {logo && (
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => input.current?.click()}
                >
                  <ImagePlus aria-hidden /> Replace
                </Button>
                <Button
                  type="button"
                  variant="destructiveGhost"
                  size="sm"
                  onClick={() => remove(logo.id)}
                  aria-label="Remove shop logo"
                >
                  <Trash2 aria-hidden /> Remove
                </Button>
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
        {error && (
          <p role="alert" className="mt-2 text-[13px] font-medium text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className={cn("grid grid-cols-3 gap-2.5 min-[400px]:grid-cols-4", gridClassName)}>
        {photos.map((p, i) => (
          <PhotoTile key={p.id} className="aspect-square">
            <img
              src={p.url}
              alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`}
              className="h-full w-full object-cover"
            />
            {i === 0 && (
              <span className="absolute bottom-1 left-1 rounded-tag bg-foreground/80 px-1.5 py-0.5 text-[12px] font-semibold text-background">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(p.id)}
              className="absolute right-0.5 top-0.5 grid h-11 w-11 cursor-pointer place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={i === 0 ? "Remove cover photo" : `Remove photo ${i + 1}`}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-foreground/75 text-background">
                <X className="h-4 w-4" aria-hidden />
              </span>
            </button>
          </PhotoTile>
        ))}
        {photos.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={cn(addTile, "aspect-square rounded-control")}
            aria-label="Add photo"
          >
            <ImagePlus className="h-5 w-5" aria-hidden />
            <span className="text-[12px] font-semibold">Add photo</span>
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
      {error && (
        <p role="alert" className="mt-2 text-[13px] font-medium text-destructive">
          {error}
        </p>
      )}
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        Up to {max} photos. JPEG, PNG or WebP, 5MB each. The first photo is used as the main listing
        image.
      </p>
    </div>
  );
}
