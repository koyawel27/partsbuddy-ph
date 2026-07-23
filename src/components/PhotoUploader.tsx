import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { validateImage } from "@/lib/storage";
import { cn } from "@/lib/utils";

export type PhotoItem = { id: string; file?: File; url: string; existingPath?: string };

export function PhotoUploader({
  photos,
  onChange,
  max = 4,
  aspect = "square",
}: {
  photos: PhotoItem[];
  onChange: (next: PhotoItem[]) => void;
  max?: number;
  aspect?: "square" | "wide";
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function pick(files: FileList | null) {
    if (!files) return;
    setError(null);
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

  return (
    <div>
      <div
        className={cn(
          "grid gap-2",
          aspect === "square" ? "grid-cols-4" : "grid-cols-2",
        )}
      >
        {photos.map((p) => (
          <div key={p.id} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
            <img src={p.url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(p.id)}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white shadow"
              aria-label="Remove photo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border bg-secondary/50 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ImagePlus className="h-5 w-5" />
            <span className="text-[10px] font-medium">Add photo</span>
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
      {error && <p className="mt-2 text-xs font-medium text-destructive">{error}</p>}
      <p className="mt-1 text-xs text-muted-foreground">Up to {max} photos, JPEG/PNG/WebP, 5MB each.</p>
    </div>
  );
}