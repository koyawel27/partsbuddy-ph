import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { getSignedUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function SignedImage({
  bucket,
  path,
  alt,
  className,
  fallbackClassName,
}: {
  bucket: "shop-logos" | "part-photos";
  path: string | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    setUrl(null);
    setFailed(false);
    if (!path) return;
    getSignedUrl(bucket, path).then((u) => alive && setUrl(u));
    return () => { alive = false; };
  }, [bucket, path]);
  if (!path || failed || (url === null && path)) {
    if (url === null && path && !failed) {
      return <div className={cn("animate-pulse bg-muted", className, fallbackClassName)} />;
    }
    return (
      <div className={cn("grid place-items-center bg-muted text-muted-foreground", className, fallbackClassName)}>
        <ImageOff className="h-5 w-5" />
      </div>
    );
  }
  return <img src={url!} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
