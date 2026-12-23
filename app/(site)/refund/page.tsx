import type {Metadata} from "next";
import LegalPage from "@/components/LegalPage";
import {CANCELLATION} from "@/lib/data";

export const metadata: Metadata = {title: "Refund Policy | Blue Waves Villas And Resorts", description: "When a booking at Blue Waves Villas And Resorts is refundable, and how refunds are made.", alternates: {canonical: "/refund"}};

export default function Refund() {
  return <LegalPage title="Refund Policy" intro="Refunds depend on how early you cancel. The rules below apply to every villa and room booking."
    sections={[
      {h: "When you get a refund", ul: CANCELLATION.map((c) => `${c.t}: ${c.d}`)},
      {h: "How a refund is made", p: ["Approved refunds are returned to the same account or payment method you used to pay us. Our team will tell you the amount and the expected time when you cancel."]},
      {h: "If we cannot host you", p: ["If we have to cancel your booking because the property is unavailable, you will get a full refund of the amount you paid, or you can choose new dates."]},
      {h: "Early departure or no-show", p: ["No refund is given for a no-show, a late arrival, or leaving before the end of your stay."]},
      {h: "Need help?", p: ["Message us on WhatsApp with your name and dates, and we will guide you. See also our Cancellation Policy."]},
    ]} />;
}
