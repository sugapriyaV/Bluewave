import Reveal from "./Reveal";

/* Shared layout for Terms, Privacy, Refund, Cancellation and House Rules pages. */
export default function LegalPage({title, intro, sections}: {title: string; intro: string; sections: {h: string; p?: string[]; ul?: string[]}[]}) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <Reveal><h1 className="text-4xl font-bold md:text-5xl">{title}</h1><p className="mt-4 text-lg leading-relaxed text-ink/70">{intro}</p></Reveal>
      <div className="mt-10 space-y-9">
        {sections.map((s, i) => (
          <Reveal key={s.h} delay={.03 * (i % 4)}>
            <h2 className="text-xl font-semibold md:text-2xl">{s.h}</h2>
            {s.p?.map((t) => <p key={t} className="mt-3 leading-relaxed text-ink/75">{t}</p>)}
            {s.ul && <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/75">{s.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
          </Reveal>
        ))}
      </div>
    </article>
  );
}
