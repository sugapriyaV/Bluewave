export type Room={slug:string;villaSlug:string;villaName:string;name:string;location:string;price:number;weekend?:number;price12?:number;guests:number;beds:number;baths:number;ac:boolean;short?:string;desc:string;img:string;gallery:string[];amenities:string[];rating?:number;mapEmbed?:string;mapLink?:string};
export type Villa={slug:string;name:string;type:"villa"|"room";location:string;price:number;guests:number;beds:number;baths:number;pool:boolean;mapEmbed?:string;mapLink?:string;weekend?:number;short?:string;img:string;gallery:string[];video:string;desc:string;amenities:string[];rating?:number};
const u=(id:string,w=1400)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const VID="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const G=[u("photo-1499793983690-e29da59ef1c2"),u("photo-1613490493576-7fde63acd811"),u("photo-1582268611958-ebfd161ef9cf"),u("photo-1540541338287-41700207dee6")];
const A=["Swimming Pool","Sea view","Air Conditioning","Free Wi-Fi","Fully equipped kitchen","Caretaker & cook","Parking","BBQ Facilities"];
const mk=(slug:string,name:string,location:string,price:number,guests:number,beds:number,type:"villa"|"room",img:string):Villa=>({slug,name,type,location,price,guests,beds,baths:beds,pool:type==="villa",img:u(img,900),gallery:G,video:VID,desc:`${name} is a premium stay in ${location}, a short walk from the beach. Spacious interiors, warm service and a private setting made for families and friends.`,amenities:type==="villa"?A:A.slice(2,5)});
export const villas:Villa[]=[
mk("saha-villa","Saha Villa","Muttukadu, ECR",12000,12,4,"villa","photo-1613490493576-7fde63acd811"),
mk("cinderella-beach-house","Cinderella Beach House","Mahabalipuram",15000,14,5,"villa","photo-1499793983690-e29da59ef1c2"),
mk("reddy-villa","Reddy Villa","Kovalam, ECR",9500,8,3,"villa","photo-1582268611958-ebfd161ef9cf"),
mk("boutique-villa","Boutique Villa","Injambakkam, ECR",11000,10,4,"villa","photo-1520250497591-112f2f40a3f4"),
mk("ishaa-sea-villa","Ishaa Sea Villa","Uthandi, ECR",13500,12,4,"villa","photo-1540541338287-41700207dee6"),
mk("amrith-palace","Amrith Palace","Mahabalipuram",18000,16,6,"villa","photo-1566073771259-6a8506099945")];

export const locations=["Mahabalipuram","Muttukadu, ECR","Kovalam, ECR","Injambakkam, ECR","Uthandi, ECR"];
export const heroSlides=[
{img:u("photo-1499793983690-e29da59ef1c2",2000),t:"Beachfront villas on ECR",s:"Private pools, sea breeze, zero compromise"},
{img:u("photo-1613490493576-7fde63acd811",2000),t:"Stay together, celebrate more",s:"Spacious villas for families and groups"},
{img:u("photo-1582268611958-ebfd161ef9cf",2000),t:"Wake up to the waves",s:"Sunrise decks a few steps from the sand"},
{img:u("photo-1540541338287-41700207dee6",2000),t:"Rooms for a quick escape",s:"AC and non-AC rooms near the beach"},
{img:u("photo-1520250497591-112f2f40a3f4",2000),t:"Book in one WhatsApp message",s:"No payment online. Our team confirms instantly"}];
export const WA="917200039766";
export const wa=(msg:string)=>`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
export const SITE=(process.env.NEXT_PUBLIC_SITE_URL||"https://www.bluewavesvillas.com").replace(/\/$/,"");
export const PHONE="+91 72000 39766";
export const IG="https://www.instagram.com/bluewavesvillasandresorts/?hl=en";
export const MAPS="https://www.google.com/maps?cid=2289296713315189746&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF";
export const MAP_EMBED="https://www.google.com/maps?cid=2289296713315189746&output=embed";
export const ADDRESS="Blue Waves Villas And Resorts, No 23, Old Karikattukuppam Road, Muttukadu, SH 49, Chennai, Muthukadu, Tamil Nadu 603112, India";
/* Timings and policies. Change them here and the villa page, room page, booking pop-up and WhatsApp messages all update. */
export const CHECK_IN="2:00 PM";
export const CHECK_OUT="12:00 PM";
export const RULES=[`Check-in ${CHECK_IN}, check-out ${CHECK_OUT}`,"Valid government ID required for all guests","No loud music after 10:00 PM","Pets allowed on request","Smoking only in outdoor areas","Damages are chargeable as per actuals"];
export const ROOM_RULES=["Rooms can be booked for a 12 hrs stay or a 24 hrs stay",`24 hrs stay: check-in ${CHECK_IN}, check-out ${CHECK_OUT} the next day`,"12 hrs stay: 12 hours on the date you choose","ID proof is a must for every guest (valid government photo ID)","No loud music after 10:00 PM","Smoking only in outdoor areas","Damages are chargeable as per actuals"];
export const CANCELLATION=[{t:"Cancel 7 days or more before check-in",d:"Full refund of the amount paid.",ok:true},{t:"Cancel less than 7 days before check-in, or within 24 hours of check-in",d:"Non-refundable.",ok:false}];
export const seedRooms:Room[]=[
{slug:"reddy-villa-room-1",villaSlug:"reddy-villa",villaName:"Reddy Villa",name:"Room 1 (AC)",location:"Kovalam, ECR",price:3500,weekend:4500,price12:2000,guests:3,beds:1,baths:1,ac:true,short:"Air-conditioned room with attached bathroom.",desc:"A comfortable air-conditioned room inside Reddy Villa with an attached bathroom and access to the shared pool.",img:u("photo-1571896349842-33c89424de2d",900),gallery:[u("photo-1571896349842-33c89424de2d"),u("photo-1566073771259-6a8506099945")],amenities:["Air Conditioning","Free Wi-Fi","Television (TV)","Hot water"]}];
export const REVIEWS=[
{n:"Avinash",t:"An unforgettable stay at Blue Waves Villas Resort! From the moment we arrived, everything felt absolutely perfect."},
{n:"Fab Sekar",t:"Our experience in this one day was so joyful and the ambience of the villa was too elegant and beautiful. We even want to come here for next events ahead."},
{n:"Logeswari",t:"This is great resort and the kids loved pool area. We enjoyed staying here, friendly staff, clean room, nice ambience."},
{n:"Touseef Mohammed",t:"Was an amazing villa, the place was clean, amazing decor and the proximity to the beach is a highlight."},
{n:"Raja Adhi",t:"Good Environment and Nice Rooms, Very Close to Beach."},
{n:"Rahul M",t:"Really an awesome place for a weekend hangout and a get together program"},
{n:"Vishesh Mehrotra",t:"Good place to enjoy a quality time with your family and friends"},
{n:"Giridharan. K",t:"Very calm place and service excellent"},
{n:"Deepika Gopalakrishnan",t:"The best Maintenance and services. Homely feel and care was given."},
{n:"Shukla U K",t:"Nice place in between the nature and nearby beach."},
{n:"I WANT EMOTION",t:"Awesome location film making perfect spot"},
{n:"Sarvesh Sattanathan",t:"Fantastic place. Worth every penny."}];
export const WHY=[
{e:"🏖️",t:"Minutes from the beach",d:"A short walk to the sea on ECR, so mornings and evenings are by the water."},
{e:"🏡",t:"Space for the whole group",d:"Big villas with spacious rooms and living areas for families and friends."},
{e:"🎉",t:"Made for celebrations",d:"Birthdays, get-togethers and weekend hangouts feel easy here."},
{e:"📸",t:"Shoots and films",d:"Elegant interiors and calm surroundings that photographers love."},
{e:"🏊",t:"Pools and lawns",d:"Most villas have a private pool and open space for kids to play."},
{e:"💬",t:"Book direct on WhatsApp",d:"Tell us your dates and group size, and we reply with the right villa."}];
