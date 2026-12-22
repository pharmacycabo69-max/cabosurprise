import BuyBox from "./BuyBox";
import Gallery from "./Gallery";
import Steps from "./Steps";
import FaqList from "./FaqList";
import FinalCta from "./FinalCta";
import Footer from "./Footer";
import OfferCard from "./OfferCard";
import Photo from "./Photo";
import WhatsAppLink from "./WhatsAppLink";
import LocationMap from "./LocationMap";
import { faqsFor, featuredPackages, packages, serviceSteps } from "@/config/site";
import { payableItems } from "@/config/payments";
import { offers } from "@/config/catalog";
import type { Product } from "@/config/products";

const occasionsOf = (id: string) => [...featuredPackages, ...packages].find((x) => x.id === id)?.occasions ?? [];

export default function ProductPage({ product: p }: { product: Product }) {
  const pkg = featuredPackages.find((x) => x.id === p.packageId)!;
  const pay = payableItems.find((x) => x.id === pkg.id)!;
  const faqs = [...p.faqExtra, ...faqsFor(pay.depositPercent)];
  // A wedding (paid with a deposit) is never an extra to something else.
  const related = offers.filter((o) => o.id !== pkg.id && o.pay.full && pkg.occasions.some((x) => occasionsOf(o.id).includes(x))).slice(0, 3);
  // Group sizes and named packages are already in the price box; this leaves the larger, custom versions.
  const upgrades = (p.options ?? []).filter((o) => o.price && o.text && !pay.variants?.some((v) => v.name === o.title));
  const [first, ...rest] = p.heroPhotos.map((h) => (typeof h === "string" ? { src: h, position: undefined } : h));
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const transportMessage = `Hi, I'd like to add private transportation to ${pkg.name} in Cabo. Pickup: [hotel, villa or residence], passengers: [number].`;

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <section className="wrap grid gap-8 pb-14 pt-5 md:pb-20 md:pt-10 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
        <div>
          <div className="grid grid-cols-2 gap-2 md:gap-3">
            <Photo src={first.src} position={first.position} alt={pkg.name} priority className="col-span-2 aspect-[4/3] rounded-lg md:aspect-[16/10]" sizes="(min-width: 1024px) 60vw, 100vw" />
            {rest.slice(0, 2).map((h) => (
              <Photo key={h.src} src={h.src} position={h.position} alt="" className="hidden aspect-[4/3] rounded-lg sm:block" sizes="30vw" />
            ))}
          </div>

          <h1 className="mt-6 font-display text-4xl leading-[1.04] md:mt-8 md:text-6xl">{p.h1.replace(/\.$/, "")}</h1>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink/80">{p.intro}</p>
          {p.related && <p className="mt-3"><a href={p.related.href} className="font-medium underline underline-offset-4 hover:text-scarlet">{p.related.text}</a></p>}

          <div className="mt-8 lg:hidden"><BuyBox item={pkg.id} message={p.message} label={p.slug} /></div>

          <h2 className="mt-10 font-display text-2xl md:text-3xl">What&apos;s included</h2>
          <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10 text-lg">
            {pkg.includes.map((i) => <li key={i} className="py-3">{i}</li>)}
          </ul>
          {p.notice && <p className="mt-5 rounded-lg bg-marigold/25 p-4">{p.notice}</p>}

          {(pay.addons.length > 0 || upgrades.length > 0) && (
            <>
              <h2 className="mt-10 font-display text-2xl md:text-3xl">Make it bigger</h2>
              {upgrades.map((o) => (
                <div key={o.title} className="mt-4 rounded-lg bg-mist p-5">
                  <h3 className="flex flex-wrap items-baseline justify-between gap-x-4 font-display text-lg">{o.title} <span className="tabular-nums">{o.price}</span></h3>
                  <p className="mt-1 text-ink/75">{o.text}</p>
                </div>
              ))}
              <ul className="mt-4 flex flex-wrap gap-2">
                {pay.addons.filter((a) => !upgrades.some((o) => a.name.startsWith(o.title.split(" · ")[0]))).map((a) => (
                  <li key={a.id} className="rounded-lg border border-ink/20 px-4 py-2">{a.name}{a.note && <span className="block text-sm text-ink/65">{a.note}</span>}</li>
                ))}
                <li className="rounded-lg border border-ink/20 px-4 py-2">Private transportation</li>
              </ul>
              <p className="mt-3 text-ink/70">Tick what you want when you book. We send you the price of each extra on WhatsApp before you decide.</p>
            </>
          )}

          <h2 className="mt-10 font-display text-2xl md:text-3xl">Good to know</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink/80 marker:text-scarlet">
            {p.goodToKnow.map((g) => <li key={g}>{g}</li>)}
          </ul>
          <WhatsAppLink message={transportMessage} label={`${p.slug}_transport`} className="btn-link mt-4">Ask about transportation from your hotel or villa</WhatsAppLink>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-[92px] rounded-xl bg-mist p-7"><BuyBox item={pkg.id} message={p.message} label={p.slug} bar={false} /></div>
        </aside>
      </section>

      <Steps items={serviceSteps} />
      <Gallery title={p.galleryTitle} files={p.gallery} alt={`${pkg.name} in Cabo`} />

      <section className="wrap pb-14 md:pb-24">
        <h2 className="h2 mb-8">Questions people ask</h2>
        <FaqList items={faqs} />
      </section>

      {related.length > 0 && (
        <section className="wrap pb-14 md:pb-24">
          <h2 className="h2">Goes well with this</h2>
          <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
            {related.map((o) => <OfferCard key={o.id} o={o} />)}
          </div>
        </section>
      )}

      {p.showMap && <LocationMap />}
      <FinalCta message={p.message} label={`${p.slug}_final`} />
      <Footer />
    </main>
  );
}
