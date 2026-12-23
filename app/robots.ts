import type {MetadataRoute} from "next";
import {SITE} from "@/lib/data";

/* Search engines and AI assistants are welcome on the public pages. The admin area is private. */
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot", "Amazonbot", "Meta-ExternalAgent"];
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {userAgent: "*", allow: "/", disallow: ["/admin", "/admin/", "/api/"]},
      {userAgent: AI, allow: ["/", "/llms.txt"], disallow: ["/admin", "/admin/"]},
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
