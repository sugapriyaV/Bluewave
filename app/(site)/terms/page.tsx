import type {Metadata} from "next";
import LegalPage from "@/components/LegalPage";
import {CHECK_IN, CHECK_OUT} from "@/lib/data";

export const metadata: Metadata = {title: "Terms and Conditions | Blue Waves Villas And Resorts", description: "The terms that apply when you enquire about or book a villa or room at Blue Waves Villas And Resorts on ECR, Chennai.", alternates: {canonical: "/terms"}};

export default function Terms() {
  return <LegalPage title="Terms and Conditions" intro="Please read these terms before you book. By enquiring about or booking a stay with Blue Waves Villas And Resorts, you agree to them."
    sections={[
      {h: "Bookings", p: ["Every booking starts as an enquiry on WhatsApp. A stay is confirmed only when our team replies to confirm your dates and the villa or room.", "Dates that are already booked cannot be reserved again. A villa booking blocks all its rooms, and a room booking blocks the whole villa for those dates."]},
      {h: "Timings", ul: [`Villas and 24 hrs room stays: check-in ${CHECK_IN}, check-out ${CHECK_OUT} the next day.`, "12 hrs room stays: 12 hours on the date you choose.", "Early check-in or late check-out depends on availability and must be agreed with our team beforehand."]},
      {h: "Guests and ID proof", p: ["The number of guests must stay within the maximum shown for the villa or room. Please check with our team before bringing extra guests.", "A valid government photo ID is required for every guest at check-in. We may refuse entry if ID proof is not shown."]},
      {h: "Prices and payment", p: ["Prices on the website are per night for villas and per stay for rooms, and can change for weekends and peak days. The final amount is confirmed by our team on WhatsApp before you pay.", "No payment is taken on this website. Payment is arranged directly with our team when your stay is confirmed."]},
      {h: "Cancellation and refunds", p: ["Cancellations and refunds follow our Cancellation Policy and Refund Policy, which form part of these terms."]},
      {h: "House rules and damages", p: ["All guests must follow the House Rules. Damage to the property, furniture or equipment is chargeable as per actuals."]},
      {h: "Liability", p: ["Guests use the pool, beach and outdoor areas at their own risk and must supervise children at all times. We are not responsible for loss of valuables or for injury caused by not following safety instructions."]},
      {h: "Changes to these terms", p: ["We may update these terms from time to time. The version on this page applies to your booking on the date you enquire."]},
      {h: "Contact", p: ["Questions about these terms? Message us on WhatsApp or use the Contact Us page."]},
    ]} />;
}
