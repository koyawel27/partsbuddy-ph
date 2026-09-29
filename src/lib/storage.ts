import { supabase } from "@/integrations/supabase/client";

export type UserStorageBucket = "shop-logos" | "part-photos" | "profile-avatars";

export async function uploadUserFile(
  bucket: UserStorageBucket,
  userId: string,
  file: File,
): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (error) throw error;

  return path;
}

export async function cleanupUserFiles(
  bucket: UserStorageBucket,
  userId: string,
  paths: Array<string | null | undefined>,
): Promise<boolean> {
  const unique = [...new Set(paths.filter((p): p is string => !!p))];

  if (!unique.length) return true;

  const prefix = `${userId}/`;

  if (unique.some((p) => !p.startsWith(prefix))) {
    console.warn("[storage] Refused media cleanup outside the current user's folder", {
      bucket,
      paths: unique,
    });

    return false;
  }

  const { error } = await supabase.storage.from(bucket).remove(unique);

  if (error) {
    console.warn("[storage] Media cleanup failed", {
      bucket,
      paths: unique,
      error,
    });

    return false;
  }

  return true;
}

export async function getSignedUrl(
  bucket: UserStorageBucket,
  path: string,
  expiresIn = 60 * 60,
): Promise<string | null> {
  if (!path) return null;

  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);

  if (error) return null;

  return data.signedUrl;
}

export async function getSignedUrls(
  bucket: UserStorageBucket,
  paths: string[],
  expiresIn = 60 * 60,
): Promise<string[]> {
  if (!paths.length) return [];

  const { data } = await supabase.storage.from(bucket).createSignedUrls(paths, expiresIn);

  return (data ?? []).map((d) => d.signedUrl ?? "");
}

export function validateImage(file: File): string | null {
  const okTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!okTypes.includes(file.type)) {
    return "Only JPEG, PNG, or WebP allowed";
  }

  if (file.size > 5 * 1024 * 1024) {
    return "Max size is 5MB";
  }

  return null;
}
