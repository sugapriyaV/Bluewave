const u=(id:string,w=1400)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const WA="917200039766", IG="https://www.instagram.com/bluewavesvillasandresorts/";
export const MAP="https://www.google.com/maps/place/Blue+Waves+Villas/@12.8323833,80.2421722,17z/";
export const IMG={a:u("photo-1582268611958-ebfd161ef9cf"),b:u("photo-1571896349842-33c89424de2d"),c:u("photo-1520250497591-112f2f40a3f4"),d:u("photo-1613490493576-7fde63acd811"),e:u("photo-1499793983690-e29da59ef1c2"),f:u("photo-1512917774080-9991f1c4c750")};
export const slides=[
{img:IMG.a,h:"Wake up to the sound of the sea",p:"Private beachside villas on the East Coast Road."},
{img:IMG.c,h:"Your own pool, your own pace",p:"Swim, unwind and let a caretaker handle the rest."},
{img:IMG.e,h:"Sunsets that slow the day down",p:"Evenings on the lawn with the ocean in front of you."},
{img:IMG.d,h:"Room for the whole family",p:"Spacious 3 BHK homes with a kitchen and games."},
{img:IMG.b,h:"Book in one message",p:"Tell us your dates on WhatsApp and we reply fast."}];
export type Villa={slug:string;name:string;loc:string;bhk:number;bath:number;guests:number;wd:number;we:number;desc:string;amen:string[];imgs:string[]};
export const villas:Villa[]=[
{slug:"ocean-drive-villa",name:"The Ocean Drive Villa",loc:"ECR, Mahabalipuram",bhk:3,bath:3,guests:12,wd:14000,we:18000,desc:"A private 3 BHK villa with a pool and lawn, minutes from the beach. DEMO content.",amen:["Private Pool","Air Conditioning","Free Wi-Fi","TV","Kitchen","Carrom Board","Cricket","BBQ"],imgs:[IMG.a,IMG.c,IMG.f,IMG.d]},
{slug:"beach-villa",name:"Mahabalipuram Beach Villa",loc:"Near Mahabalipuram beach",bhk:3,bath:3,guests:10,wd:12000,we:16500,desc:"Airy beach villa with a garden and caretaker. DEMO content.",amen:["Private Pool","Air Conditioning","Free Wi-Fi","Kitchen","Chess","Badminton"],imgs:[IMG.e,IMG.b,IMG.f,IMG.a]},
{slug:"sunset-court-villa",name:"Sunset Court Villa",loc:"ECR, Muttukadu",bhk:4,bath:4,guests:14,wd:17000,we:22000,desc:"A large 4 BHK villa for family gatherings. DEMO content.",amen:["Private Pool","Air Conditioning","Free Wi-Fi","TV","Kitchen","Kids Play Area"],imgs:[IMG.d,IMG.c,IMG.b,IMG.e]}];
export const reviews=[["Aarthi","Chennai","A peaceful stay. The caretaker made everything easy."],["Rahul","Bengaluru","Our kids lived in the pool. Spotless and well kept."],["Meena","Coimbatore","Booking on WhatsApp took two minutes. Lovely sunset views."]];
export const gallery=[IMG.a,IMG.b,IMG.c,IMG.d,IMG.e,IMG.f];
