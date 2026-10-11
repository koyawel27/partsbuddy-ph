import { useEffect, useState, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { getSignedUrls } from "@/lib/storage";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export function PhotoCarousel({
  paths,
  alt,
  aspectClassName = "aspect-square",
  fallback,
}: {
  paths: string[];
  alt: string;
  /** Tailwind aspect class for the frame. Defaults to square. */
  aspectClassName?: string;
  /** Shown when there is no photo or one fails to load. Defaults to a generic image icon. */
  fallback?: ReactNode;
}) {
  const [urls, setUrls] = useState<Array<string | null>>([]);
  const [failedIndexes, setFailedIndexes] = useState<Set<number>>(() => new Set());
  const [loading, setLoading] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    let alive = true;
    setIdx(0);
    setFailedIndexes(new Set());
    setUrls([]);
    setLoading(paths.length > 0);

    if (!paths.length) return;

    getSignedUrls("part-photos", paths)
      .then((signedUrls) => {
        if (!alive) return;
        setUrls(paths.map((_, i) => signedUrls[i] || null));
      })
      .catch(() => {
        if (alive) setUrls(paths.map(() => null));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [paths]);

  const emptyFrame = (
    <div className="grid h-full w-full place-items-center bg-muted text-muted-foreground">
      {fallback ?? <ImageOff className="h-8 w-8" />}
    </div>
  );

  if (!paths.length) {
    return <div className={cn("w-full", aspectClassName)}>{emptyFrame}</div>;
  }

  return (
    <div className="relative w-full">
      <Carousel
        className="w-full"
        opts={{ align: "start" }}
        setApi={(api) => {
          if (!api) return;
          api.on("select", () => setIdx(api.selectedScrollSnap()));
        }}
      >
        <CarouselContent>
          {paths.map((_, i) => {
            const src = urls[i] ?? null;
            const failed = failedIndexes.has(i);

            return (
              <CarouselItem key={i}>
                <div className={cn("w-full overflow-hidden bg-muted", aspectClassName)}>
                  {loading ? (
                    <div className="h-full w-full bg-muted motion-safe:animate-pulse" />
                  ) : src && !failed ? (
                    <img
                      src={src}
                      alt={`${alt} ${i + 1}`}
                      className="h-full w-full object-cover"
                      loading={i === 0 ? "eager" : "lazy"}
                      onError={() =>
                        setFailedIndexes((current) => {
                          const next = new Set(current);
                          next.add(i);
                          return next;
                        })
                      }
                    />
                  ) : (
                    emptyFrame
                  )}
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {paths.length > 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-7 flex justify-center gap-1.5"
        >
          {paths.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 rounded-full bg-foreground/30 transition-[width,background-color] duration-(--duration-base) ease-standard",
                i === idx ? "w-4 bg-primary" : "w-1.5",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
