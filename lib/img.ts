/* Serves photos through the Next.js image optimiser (resized + WebP) so pages load much faster.
   Only hosts listed in next.config.js are optimised; any other address is used unchanged. */
const OK = /^https:\/\/(images\.unsplash\.com|[a-z0-9-]+\.supabase\.co)\//;
const W = [256, 384, 640, 750, 828, 1080, 1200, 1920, 2048];
export const opt = (src: string, w = 640) => (src && OK.test(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${W.find((x) => x >= w) || 1920}&q=75` : src);
