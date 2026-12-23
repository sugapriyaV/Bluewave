import {FAQ} from "@/lib/faq";
import JsonLd from "./JsonLd";

export const faqLd = (items = FAQ) => ({"@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((x) => ({"@type": "Question", name: x.q, acceptedAnswer: {"@type": "Answer", text: x.a}}))});

/* Visible questions and answers (plain HTML, readable without JavaScript) plus matching FAQPage data. */
export default function Faq({items = FAQ, title = "Frequently asked questions", id = "faq", className = ""}: {items?: typeof FAQ; title?: string; id?: string; className?: string}) {
  return (
    <section id={id} className={`mx-auto max-w-4xl px-5 ${className}`} aria-labelledby={`${id}-h`}>
      <JsonLd data={faqLd(items)} />
      <h2 id={`${id}-h`} className="inline-block font-serif text-3xl md:text-4xl">{title}<span className="mt-2 block h-[3px] w-full rounded bg-gold" /></h2>
      <div className="mt-6 space-y-3">
        {items.map((x) => (
          <details key={x.q} className="group rounded-2xl bg-white p-5 shadow-sm open:shadow-md">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold"><h3 className="text-base font-semibold">{x.q}</h3><span aria-hidden className="text-xl transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 text-sm leading-relaxed text-ink/75">{x.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
