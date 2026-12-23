import type {Metadata} from "next";
import LegalPage from "@/components/LegalPage";
import {RULES, ROOM_RULES} from "@/lib/data";

export const metadata: Metadata = {title: "House Rules | Blue Waves Villas And Resorts", description: "Check-in and check-out times, ID proof, music, smoking and other house rules for villa and room stays at Blue Waves Villas And Resorts.", alternates: {canonical: "/house-rules"}};

export default function HouseRules() {
  return <LegalPage title="House Rules" intro="A few simple rules keep every stay safe, peaceful and enjoyable for all our guests and neighbours."
    sections={[
      {h: "Villa stays", ul: RULES},
      {h: "Room stays", ul: ROOM_RULES},
      {h: "Pool and beach", ul: ["Children must always be watched by an adult near the pool and the sea."]},
      {h: "Respect the property", p: ["Please treat the villa as your own home and leave it as you found it. Damages are chargeable as per actuals."]},
    ]} />;
}
