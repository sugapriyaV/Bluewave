import {CHECK_IN, CHECK_OUT} from "./data";

/* Questions guests (and AI assistants) ask most. The same text is shown on the page and sent as FAQPage data,
   so keep every answer true. Update the timings in lib/data.ts, not here. */
export const FAQ: {q: string; a: string}[] = [
  {q: "Where is Blue Waves Villas And Resorts?", a: "Blue Waves Villas And Resorts is on East Coast Road (ECR), Chennai. Our address is No 23, Old Karikattukuppam Road, SH 49, Muttukadu, Chennai, Tamil Nadu 603112. Our villas and rooms are close to the beach along ECR, around Muttukadu, Kovalam, Injambakkam, Uthandi and Mahabalipuram."},
  {q: "How do I book a villa or room?", a: "Open the villa or room you like, choose your dates and number of guests, and press Enquire on WhatsApp. Your details reach the owner on WhatsApp, who confirms availability and the total. There is no online payment on the website."},
  {q: "What are the check-in and check-out times?", a: `Check-in is ${CHECK_IN} and check-out is ${CHECK_OUT} (noon). Rooms can also be booked for a 12 hrs stay or a 24 hrs stay where the room offers it.`},
  {q: "What is the cancellation and refund policy?", a: "If you cancel 7 days or more before check-in, you get a full refund of the amount paid. If you cancel less than 7 days before check-in, or within 24 hours of check-in, the booking is non-refundable."},
  {q: "Is ID proof required?", a: "Yes. A valid government photo ID is required for all guests, and ID proof is a must for every room booking."},
  {q: "Can I book a single room instead of the whole villa?", a: "Yes. Villas that have rooms listed can be booked as the entire villa or room by room. When a room is booked, the entire villa is not available for those dates, and when the entire villa is booked, all its rooms are blocked."},
  {q: "How do I know if my dates are free?", a: "The booking calendar on every villa and room page shows booked dates in red, and they cannot be selected. The owner confirms your dates on WhatsApp before your stay is final."},
  {q: "Do the villas have a private pool?", a: "Many of our villas have a private pool. Each villa page lists its amenities, number of bedrooms, bathrooms and the maximum number of guests."},
  {q: "What are the house rules?", a: "No loud music after 10:00 PM, smoking only in outdoor areas, pets allowed on request, and damages are chargeable as per actuals."},
  {q: "Do prices change on weekends?", a: "Yes. Most villas have a higher weekend or peak price. Both the weekday and weekend prices are shown on each villa page, and the estimated total is included in your WhatsApp message."},
];
