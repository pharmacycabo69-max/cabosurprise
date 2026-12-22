import Hero from "./Hero";
import Gallery from "./Gallery";
import Steps from "./Steps";
import FaqList from "./FaqList";
import FinalCta from "./FinalCta";
import Footer from "./Footer";
import OfferCard from "./OfferCard";
import WhatsAppLink from "./WhatsAppLink";
import { commonFaqs, serviceSteps } from "@/config/site";
import { pick, priceGroups } from "@/config/catalog";
import type { Service } from "@/config/services";

const grid = "mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3";

export default function ServicePage({ s }: { s: Service }) {
  const hero = s.heroPhotos?.[0] ?? s.heroPhoto;
  const photo = typeof hero === "string" ? { src: hero, position: undefined } : hero;
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: commonFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Hero title={s.h1.replace(/\.$/, "")} subtitle={s.heroSubtitle} photo={photo.src} position={photo.position}>
        <a href="#packages" className="btn-primary">See prices</a>
        <WhatsAppLink message={s.message} label={`${s.slug}_hero`} className="btn-light">Ask on WhatsApp</WhatsAppLink>
      </Hero>

      <div id="packages">
        {s.slug === "packages" ? (
          priceGroups.map((g) => (
            <section key={g.title} className="wrap pt-12 last:pb-14 md:pt-20 md:last:pb-24">
              <h2 className="h2">{g.title}</h2>
              <p className="mt-3 max-w-[60ch] text-lg text-ink/75">{g.text}</p>
              <div className={grid}>{pick(g.ids).map((o) => <OfferCard key={o.id} o={o} />)}</div>
            </section>
          ))
        ) : (
          <section className="section">
            <p className="max-w-[60ch] text-lg leading-relaxed text-ink/80 md:text-xl">{s.intro}</p>
            <div className={grid}>{pick(s.packageIds).map((o) => <OfferCard key={o.id} o={o} linked={o.href !== s.path} />)}</div>
            {s.note && <p className="mt-8 rounded-lg bg-marigold/25 p-4">{s.note}</p>}
            {s.related && <p className="mt-6"><a href={s.related.href} className="font-medium underline underline-offset-4 hover:text-scarlet">{s.related.text}</a></p>}
          </section>
        )}
      </div>

      <Steps items={serviceSteps} />
      <Gallery title={s.galleryTitle} files={s.gallery} alt={`${s.slug} setup in Cabo`} />
      <section className="wrap pb-14 md:pb-24">
        <h2 className="h2 mb-8">Questions people ask</h2>
        <FaqList items={commonFaqs} />
      </section>
      <FinalCta message={s.message} label={`${s.slug}_final`} />
      <Footer />
    </main>
  );
}
