import {PLACES} from "@/lib/places";
import {wikiPhotos} from "@/lib/wiki";
import PlaceSlider from "./PlaceSlider";

export default async function Inspiration({images, skip = ""}: {images: Record<string, string>; skip?: string}) {
  const items = await Promise.all(PLACES.filter((p) => p.slug !== skip).map(async (p) => ({slug: p.slug, name: p.name, img: images[`place_${p.slug}`] || (await wikiPhotos(p.wiki))[0] || ""})));
  return (
    <section id="inspiration" className="mx-auto mt-20 max-w-6xl scroll-mt-24 px-4 md:px-5">
      <h2 className="text-center text-3xl font-semibold md:text-4xl">Ideas for Your Next Getaway</h2>
      <PlaceSlider items={items} />
    </section>
  );
}
