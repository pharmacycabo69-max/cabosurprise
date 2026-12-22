export default function Steps({ items, heading = "How it works" }: { items: { title: string; text: string }[]; heading?: string }) {
  return (
    <section className="bg-mist">
      <div className="section">
        <h2 className="h2">{heading}</h2>
        <ol className={`mt-8 grid gap-6 md:mt-12 md:gap-10 ${items.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          {items.map((s, i) => (
            <li key={s.title} className="flex gap-4 md:block">
              <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-marigold font-display text-lg">{i + 1}</span>
              <div>
                <h3 className="font-display text-xl leading-tight md:mt-4">{s.title}</h3>
                <p className="mt-1.5 text-ink/75">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
