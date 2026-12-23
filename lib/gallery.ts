export type G={src:string;w:number;h:number;alt:string};
const g=(n:number,w:number,h:number,alt:string):G=>({src:`/gallery/g${String(n).padStart(2,"0")}.jpg`,w,h,alt});
export const GALLERY:G[]=[
g(3,1280,960,"Villa entrance with open gate and potted palms"),
g(16,960,1280,"Swimming pool with a float ring and ball"),
g(4,1200,1600,"View of the sea and beach through the gate"),
g(9,1600,1200,"Bright living room with sofas and dining table"),
g(14,1600,900,"Aerial view of the villas, coast and sea"),
g(7,1600,1200,"Bedroom with balcony door and curtains"),
g(12,899,1599,"Blue mosaic-tiled swimming pool"),
g(15,1280,960,"Freshly served meal on the dining table"),
g(6,1280,960,"Balcony view at dusk"),
g(10,1600,1200,"Spacious hall with staircase and lift"),
g(11,899,1599,"Lit entrance with potted plants at night"),
g(13,1280,960,"Open terrace with seating"),
g(8,1600,1200,"Fully fitted kitchen"),
g(2,1280,960,"Airy bedroom with a large window"),
g(1,960,1280,"Top view of the pool")];
export const byN=(n:number)=>`/gallery/g${String(n).padStart(2,"0")}.jpg`;
