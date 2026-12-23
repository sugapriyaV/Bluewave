/* Real photos of each place from its Wikipedia article (server side, cached for a day). */
export async function wikiPhotos(title: string): Promise<string[]> {
  const get = (kind: string) => fetch(`https://en.wikipedia.org/api/rest_v1/page/${kind}/${title}`, {headers: {"User-Agent": "BlueWavesSite/1.0"}, next: {revalidate: 86400}, signal: AbortSignal.timeout(2500)} as RequestInit).then((r) => r.json());
  try {
    const [s, m] = await Promise.all([get("summary"), get("media-list")]);
    const more: string[] = (m.items || []).filter((x: any) => x.type === "image" && /\.jpe?g$/i.test(x.title) && x.srcset?.length).map((x: any) => "https:" + x.srcset[x.srcset.length - 1].src);
    return [s.originalimage?.width > 1280 ? s.thumbnail?.source.replace(/\/\d+px-/, "/1280px-") : s.originalimage?.source, ...more].filter(Boolean);
  } catch { return []; }
}
