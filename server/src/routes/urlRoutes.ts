import { Router, Request, Response } from "express";
import { UrlService } from "../services/urlService";
import { config } from "../config";

const router = Router();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// POST /api/shorten
router.post("/shorten", async (req: Request, res: Response) => {
  try {
    const { url, customSlug } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid destination URL.",
      });
    }

    // Validate URL and restrict to http/https protocols
    let validUrl = url.trim();
    if (!/^https?:\/\//i.test(validUrl)) {
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(validUrl)) {
        return res.status(400).json({
          success: false,
          error: "Only HTTP and HTTPS URLs are supported.",
        });
      }
      validUrl = "https://" + validUrl;
    }

    try {
      const parsed = new URL(validUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return res.status(400).json({
          success: false,
          error: "Only HTTP and HTTPS URLs are supported.",
        });
      }
      validUrl = parsed.toString();
    } catch {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid destination URL.",
      });
    }

    if (customSlug !== undefined && customSlug !== null && customSlug !== "") {
      if (typeof customSlug !== "string" || !/^[a-zA-Z0-9_-]{1,50}$/.test(customSlug.trim())) {
        return res.status(400).json({
          success: false,
          error: "Custom short code may only contain letters, numbers, '-' and '_' (max 50 chars).",
        });
      }
    }

    const result = await UrlService.shortenUrl(validUrl, customSlug);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || config.clientUrl || "http://localhost:3000";
    const shortUrl = `${baseUrl.replace(/\/$/, "")}/s/${result.slug}`;

    return res.json({
      success: true,
      slug: result.slug,
      shortUrl,
      originalUrl: result.originalUrl,
    });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      error: err.message || "Failed to shorten URL.",
    });
  }
});

// GET /s/:slug - redirect to target URL
router.get("/s/:slug", async (req: Request, res: Response) => {
  const slug = String(req.params.slug);

  try {
    const originalUrl = await UrlService.getOriginalUrl(slug);

    if (!originalUrl) {
      const safeSlug = escapeHtml(slug);
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
          <head><title>Dropzy - Link Not Found</title></head>
          <body style="font-family: sans-serif; text-align: center; padding: 50px;">
            <h2>404 - Short Link Not Found or Expired</h2>
            <p>The shortened link <code>/s/${safeSlug}</code> does not exist.</p>
            <a href="${escapeHtml(config.clientUrl)}" style="color: #2563eb;">Return to Dropzy</a>
          </body>
        </html>
      `);
    }

    return res.redirect(302, originalUrl);
  } catch (err) {
    return res.status(500).send("Failed to resolve link.");
  }
});

export default router;
