import { useEffect, useState } from "react";
import { getSignedUrls } from "@/lib/storage";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function PhotoCarousel({ paths, alt }: { paths: string[]; alt: string }) {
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

  if (!paths.length) {
    return (
      <div className="grid aspect-square w-full place-items-center bg-muted text-muted-foreground">
        <ImageOff className="h-8 w-8" />
      </div>
    );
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
                <div className="aspect-square w-full overflow-hidden bg-muted">
                  {loading ? (
                    <div className="h-full w-full animate-pulse bg-muted" />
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
                    <div className="grid h-full w-full place-items-center bg-muted text-muted-foreground">
                      <ImageOff className="h-8 w-8" />
                    </div>
                  )}
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
      {paths.length > 1 && (
        <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-black/40 px-2 py-1">
          {paths.map((_, i) => (
            <span key={i} className={cn("h-1.5 w-1.5 rounded-full bg-white/50", i === idx && "bg-white")} />
          ))}
        </div>
      )}
    </div>
  );
}
