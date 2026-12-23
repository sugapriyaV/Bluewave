import type {Metadata} from "next";
import LegalPage from "@/components/LegalPage";
import {CANCELLATION, CHECK_IN} from "@/lib/data";

export const metadata: Metadata = {title: "Cancellation Policy | Blue Waves Villas And Resorts", description: "How to cancel a villa or room booking at Blue Waves Villas And Resorts and what refund you get.", alternates: {canonical: "/cancellation"}};

export default function Cancellation() {
  return <LegalPage title="Cancellation Policy" intro="Plans change. Here is exactly what happens if you need to cancel."
    sections={[
      {h: "Our policy", ul: CANCELLATION.map((c) => `${c.t}: ${c.d}`)},
      {h: "How the days are counted", p: [`The days are counted back from your check-in time (${CHECK_IN}) on the first day of your stay.`]},
      {h: "How to cancel", p: ["Message us on WhatsApp from the number you booked with, giving your name, the villa or room and your dates. Your cancellation counts from the time we receive the message."]},
      {h: "Changing your dates", p: ["Want to move your stay instead? Message us as early as you can. A change depends on availability for the new dates."]},
      {h: "Refunds", p: ["Eligible refunds follow our Refund Policy."]},
    ]} />;
}
