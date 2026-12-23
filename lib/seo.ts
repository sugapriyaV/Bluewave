import {SITE, CHECK_IN, CHECK_OUT, ADDRESS} from "./data";

/* Approximate position of Muttukadu on ECR, used for local search ("villas near me", maps, AI answers). */
export const GEO = {lat: 12.8105, lng: 80.2455};
export const to24 = (t: string) => { const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i); if (!m) return ""; let h = Number(m[1]) % 12; if (m[3].toUpperCase() === "PM") h += 12; return `${String(h).padStart(2, "0")}:${m[2]}`; };

export const businessId = `${SITE}/#business`;
export const address = {"@type": "PostalAddress", streetAddress: "No 23, Old Karikattukuppam Road, SH 49", addressLocality: "Muttukadu, Chennai", addressRegion: "Tamil Nadu", postalCode: "603112", addressCountry: "IN"};

export function businessLd(o: {phone: string; instagram?: string; email?: string; minPrice?: number; maxPrice?: number}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LodgingBusiness", "@id": businessId, name: "Blue Waves Villas And Resorts", alternateName: "Blue Waves Villas And Resorts and Resorts",
        description: "Private pool beach villas and rooms on East Coast Road (ECR), Chennai, near Muttukadu and Mahabalipuram. Family stays, group getaways and celebrations.",
        url: SITE, logo: `${SITE}/logo.jpg`, image: `${SITE}/logo.jpg`, telephone: o.phone, ...(o.email ? {email: o.email} : {}),
        address, geo: {"@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng},
        areaServed: ["Chennai", "East Coast Road (ECR)", "Muttukadu", "Kovalam", "Mahabalipuram"],
        checkinTime: to24(CHECK_IN), checkoutTime: to24(CHECK_OUT), petsAllowed: true, availableLanguage: ["English", "Tamil"],
        ...(o.minPrice ? {priceRange: o.maxPrice && o.maxPrice !== o.minPrice ? `₹${o.minPrice} - ₹${o.maxPrice}` : `₹${o.minPrice}`} : {}),
        currenciesAccepted: "INR", sameAs: [o.instagram].filter(Boolean),
        contactPoint: {"@type": "ContactPoint", telephone: o.phone, contactType: "reservations", areaServed: "IN", availableLanguage: ["English", "Tamil"]},
      },
      {"@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "Blue Waves Villas And Resorts", inLanguage: "en-IN", publisher: {"@id": businessId}},
    ],
  };
}

export const breadcrumbLd = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, url], i) => ({"@type": "ListItem", position: i + 1, name, item: url.startsWith("http") ? url : SITE + url})),
});
export const fullAddress = ADDRESS;
