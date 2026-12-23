import type {Metadata} from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {title: "Privacy Policy | Blue Waves Villas And Resorts", description: "What information Blue Waves Villas And Resorts collects when you use this website, why we collect it and how it is protected.", alternates: {canonical: "/privacy"}};

export default function Privacy() {
  return <LegalPage title="Privacy Policy" intro="We collect only what we need to answer your enquiry and run the website. We do not sell your information."
    sections={[
      {h: "What we collect", ul: ["Enquiry details you send us: your name, phone number, dates, number of guests and the villa or room you asked about.", "Your email address, only if you subscribe for offers.", "Basic visit information, such as which pages are opened, so we can see what is popular. It does not identify you personally.", "Recent searches are saved in your own browser, on your device only, to speed up your next search."]},
      {h: "How we use it", ul: ["To reply to your enquiry and confirm your stay.", "To send offers, only if you subscribed. You can ask us to stop at any time.", "To improve the website and our villas."]},
      {h: "Who can see it", p: ["Your details are stored with our database provider (Supabase) and are visible only to the Blue Waves Villas And Resorts team through a password-protected admin area. We share them with others only when the law requires it."]},
      {h: "WhatsApp", p: ["When you tap an Enquire button, the chat opens in WhatsApp. Messages there are handled under WhatsApp's own privacy policy."]},
      {h: "Cookies and local storage", p: ["We use your browser's local storage for small conveniences such as recent searches. We do not use advertising cookies."]},
      {h: "Your choices", p: ["You can ask us to correct or delete the details you gave us, or to stop sending offers, by messaging us on WhatsApp or through the Contact Us page."]},
      {h: "Changes", p: ["If this policy changes, the updated version will be posted on this page."]},
    ]} />;
}
