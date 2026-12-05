import { UrlRepository } from "../db/urlRepository";

export class UrlService {
  private static chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  static async generateSlug(length = 6): Promise<string> {
    let slug = "";
    let exists = true;
    let attempts = 0;

    while (exists && attempts < 15) {
      slug = "";
      for (let i = 0; i < length; i++) {
        slug += this.chars.charAt(Math.floor(Math.random() * this.chars.length));
      }
      exists = await UrlRepository.slugExists(slug);
      attempts++;
    }

    return slug;
  }

  static async shortenUrl(
    originalUrl: string,
    customSlug?: string
  ): Promise<{ slug: string; originalUrl: string }> {
    let targetSlug = customSlug?.trim();

    if (targetSlug) {
      const exists = await UrlRepository.slugExists(targetSlug);
      if (exists) {
        throw new Error("This custom short code is already taken. Please choose another.");
      }
    } else {
      targetSlug = await this.generateSlug(6);
    }

    await UrlRepository.saveUrl(targetSlug, originalUrl);

    return {
      slug: targetSlug,
      originalUrl,
    };
  }

  static async getOriginalUrl(slug: string): Promise<string | null> {
    return UrlRepository.getUrl(slug);
  }
}
