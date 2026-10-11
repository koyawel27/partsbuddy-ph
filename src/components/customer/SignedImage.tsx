import { useEffect, useState, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { getSignedUrl, type UserStorageBucket } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function SignedImage({
  bucket,
  path,
  alt,
  className,
  fallbackClassName,
  fallback,
}: {
  bucket: UserStorageBucket;
  path: string | null | undefined;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  /** Shown when there is no photo or it fails to load. Defaults to a generic image icon. */
  fallback?: ReactNode;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;

    setUrl(null);
    setFailed(false);
    setLoading(!!path);

    if (!path) return;

    getSignedUrl(bucket, path)
      .then((signedUrl) => {
        if (!alive) return;

        if (signedUrl) {
          setUrl(signedUrl);
        } else {
          setFailed(true);
        }
      })
      .catch(() => {
        if (alive) setFailed(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [bucket, path]);

  if (loading) {
    return <div className={cn("animate-pulse bg-muted", className, fallbackClassName)} />;
  }

  if (!path || failed || !url) {
    return (
      <div
        className={cn(
          "grid place-items-center bg-muted text-muted-foreground",
          className,
          fallbackClassName,
        )}
      >
        {fallback ?? <ImageOff className="h-5 w-5" />}
      </div>
    );
  }

  return (
    <img src={url} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />
  );
}
