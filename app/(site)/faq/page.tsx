import type {Metadata} from "next";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import {breadcrumbLd} from "@/lib/seo";

export const metadata: Metadata = {
  title: "FAQ: Booking, Check-in, Cancellation | Blue Waves Villas And Resorts ECR Chennai",
  description: "Answers about booking, check-in and check-out times, cancellation and refunds, ID proof and house rules at Blue Waves Villas And Resorts on ECR, Chennai.",
  alternates: {canonical: "/faq"},
};
export default function FaqPage() {
  return (
    <div className="pt-10 pb-10">
      <JsonLd data={breadcrumbLd([["Home", "/"], ["FAQ", "/faq"]])} />
      <div className="mx-auto max-w-4xl px-5"><h1 className="font-serif text-4xl md:text-6xl">Good to Know Before You Book</h1><p className="mt-3 text-ink/70">Everything you need to know before you book a beach villa or room with Blue Waves Villas And Resorts.</p></div>
      <Faq title="Booking and stay" className="mt-10" />
    </div>
  );
}
