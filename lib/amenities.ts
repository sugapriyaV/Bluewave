/* Amenity checkboxes shown in the admin villa editor. The first four groups match the reference admin. */
export const AMENITY_GROUPS: {name: string; items: [string, string][]}[] = [
  {name: "Indoor Games", items: [["Chess", "♟️"], ["Carrom Board", "🎯"], ["Board Games", "🧩"], ["Playing Cards", "🃏"], ["Ludo", "🎲"], ["Table tennis", "🏓"], ["Music system", "🎵"]]},
  {name: "Outdoor Games", items: [["Cricket Bat & Ball", "🏏"], ["Badminton", "🏸"], ["Outdoor Play Area", "🛝"], ["BBQ Facilities", "🔥"], ["Swimming Pool", "🏊"], ["Garden", "🌿"], ["Terrace", "🏙️"], ["Bonfire", "🪵"], ["Sea view", "🌅"]]},
  {name: "Kids' Play Area", items: [["Kids' Toys", "🧸"], ["Soft Toys", "🐻"], ["Building Blocks", "🧱"], ["Indoor Play Activities", "🎨"], ["Swing", "🎠"]]},
  {name: "Comfort & Facilities", items: [["Free Wi-Fi", "📶"], ["Television (TV)", "📺"], ["Air Conditioning", "❄️"], ["Comfortable Seating", "🛋️"], ["Hot water", "🚿"], ["Power backup", "🔋"], ["Parking", "🚗"], ["Lift", "🛗"], ["Fully equipped kitchen", "🍳"], ["Caretaker & cook", "🧑‍🍳"]]},
];
/* Older names saved before this update still show a matching icon on the website */
const LEGACY: Record<string, string> = {"Private pool": "🏊", "Wi-Fi": "📶", "Air conditioning": "❄️", "BBQ & lawn": "🔥", "TV": "📺", "Carrom": "🎯", "Kids play area": "🛝", "Outdoor games": "🏸"};
const ALL: Record<string, string> = {...LEGACY, ...Object.fromEntries(AMENITY_GROUPS.flatMap((g) => g.items))};
export const emojiFor = (a: string) => ALL[a] || "✨";
export const KNOWN = new Set(AMENITY_GROUPS.flatMap((g) => g.items.map((i) => i[0])));
export const hasPool = (list: string[]) => list.some((a) => a === "Swimming Pool" || a === "Private pool");
