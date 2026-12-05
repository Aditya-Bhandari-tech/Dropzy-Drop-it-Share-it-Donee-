import { getSupabase } from "./supabase";

export interface ShortenedUrl {
  slug: string;
  originalUrl: string;
  createdAt: number;
  clicks: number;
}

const memoryUrls = new Map<string, ShortenedUrl>();

// Demo short url
memoryUrls.set("drop", {
  slug: "drop",
  originalUrl: "https://dropzy.app",
  createdAt: Date.now(),
  clicks: 14,
});

export class UrlRepository {
  static async saveUrl(slug: string, originalUrl: string): Promise<void> {
    const item: ShortenedUrl = {
      slug,
      originalUrl,
      createdAt: Date.now(),
      clicks: 0,
    };
    memoryUrls.set(slug, item);

    const supabase = getSupabase();
    if (supabase) {
      try {
        await supabase.from("shortened_urls").upsert({
          slug,
          original_url: originalUrl,
          created_at: new Date(item.createdAt).toISOString(),
          clicks: 0,
        });
      } catch (err) {
        console.warn(`[Supabase DB] Error saving shortened URL ${slug}:`, err);
      }
    }
  }

  static async getUrl(slug: string): Promise<string | null> {
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("shortened_urls")
          .select("*")
          .eq("slug", slug)
          .single();

        if (!error && data) {
          // Increment clicks in DB
          await supabase
            .from("shortened_urls")
            .update({ clicks: (data.clicks || 0) + 1 })
            .eq("slug", slug);

          return data.original_url;
        }
      } catch (err) {
        console.warn(`[Supabase DB] Error getting shortened URL ${slug}:`, err);
      }
    }

    // Memory fallback
    const local = memoryUrls.get(slug);
    if (local) {
      local.clicks += 1;
      return local.originalUrl;
    }

    return null;
  }

  static async slugExists(slug: string): Promise<boolean> {
    if (memoryUrls.has(slug)) return true;

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { count } = await supabase
          .from("shortened_urls")
          .select("slug", { count: "exact", head: true })
          .eq("slug", slug);
        return Boolean(count && count > 0);
      } catch {
        return false;
      }
    }
    return false;
  }
}
