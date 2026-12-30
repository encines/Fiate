import type { SupabaseClient } from "@supabase/supabase-js";

interface CachedUrl {
  url: string;
  expiresAt: number;
}

// Caché en memoria del servidor: las URLs firmadas duran 60 min; las reusamos por 45 min.
// Esto evita roundtrips a Supabase Storage y mantiene estable la URL para que el navegador
// y Next/Image cacheen las fotos en lugar de re-descargarlas en cada navegación.
const SIGNED_URL_TTL_MS = 45 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;

const globalForCache = globalThis as typeof globalThis & {
  __fiateSignedUrlCache?: Map<string, CachedUrl>;
};

const urlCache =
  globalForCache.__fiateSignedUrlCache ??
  (globalForCache.__fiateSignedUrlCache = new Map<string, CachedUrl>());

export async function getCachedBatchSignedUrls(
  supabase: SupabaseClient,
  bucket: string,
  paths: string[],
  expiresInSeconds = 3600,
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  if (uniquePaths.length === 0) return result;

  const now = Date.now();
  const missing: string[] = [];

  for (const path of uniquePaths) {
    const cacheKey = `${bucket}:${path}`;
    const entry = urlCache.get(cacheKey);
    if (entry && entry.expiresAt > now) {
      result.set(path, entry.url);
    } else {
      missing.push(path);
    }
  }

  if (missing.length === 0) {
    return result;
  }

  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrls(missing, expiresInSeconds);

  if (data) {
    if (urlCache.size > MAX_CACHE_ENTRIES) {
      urlCache.clear();
    }
    const expiresAt = now + SIGNED_URL_TTL_MS;
    for (const item of data) {
      if (item.path && item.signedUrl) {
        result.set(item.path, item.signedUrl);
        urlCache.set(`${bucket}:${item.path}`, {
          url: item.signedUrl,
          expiresAt,
        });
      }
    }
  }

  return result;
}
