import { useEffect, useState } from "react";
import { getSignedUrls } from "@/lib/storage";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function PhotoCarousel({ paths, alt }: { paths: string[]; alt: string }) {
  const [urls, setUrls] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    let alive = true;
    getSignedUrls("part-photos", paths).then((u) => alive && setUrls(u.filter(Boolean)));
    return () => { alive = false; };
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
          {(urls.length ? urls : paths).map((src, i) => (
            <CarouselItem key={i}>
              <div className="aspect-square w-full overflow-hidden bg-muted">
                {urls.length ? (
                  <img src={src} alt={`${alt} ${i + 1}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full animate-pulse bg-muted" />
                )}
              </div>
            </CarouselItem>
          ))}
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
