import Hero from "@/components/Hero";
import Photo from "@/components/Photo";
import Steps from "@/components/Steps";
import FaqList from "@/components/FaqList";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import WhatsAppLink from "@/components/WhatsAppLink";
import DepositLink from "@/components/DepositLink";
import { payCta, payableItems } from "@/config/payments";
import Gallery from "@/components/Gallery";
import { proposalAddOns, proposalFaqs, proposals, secretSteps, serviceSteps } from "@/config/site";
import { proposalGallery } from "@/config/services";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Proposal Planner in Cabo San Lucas | Cabo Surprise",
  description:
    "Plan a proposal in Cabo: villa, sunset beach or private ranch with horses and mariachi, fully set up before you arrive. Proposals from $1,190 USD.",
  path: "/proposals/",
  og: "og-proposals.jpg",
  keywords: ["proposal in cabo", "cabo proposal planner", "beach proposal los cabos", "ranch proposal cabo"],
});

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: proposalFaqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function ProposalsPage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Hero title="Plan your proposal in Cabo" subtitle="Villa, beach or sunset ranch. We build the setting, keep the secret and cue the moment." photo="ranch/firepit.jpg" position="60% 60%">
        <a href="#settings" className="btn-primary">See the three settings</a>
        <WhatsAppLink message="Hi, I'd like to plan a proposal in Cabo on [date]." label="proposals_hero" className="btn-light">Plan it on WhatsApp</WhatsAppLink>
      </Hero>

      <section id="settings" className="section">
        <h2 className="h2">Where will you ask?</h2>
        <div className="mt-10 space-y-14 md:mt-12 md:space-y-24">
          {proposals.map((p, i) => (
            <div key={p.id}>
              <article className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <Photo
                  src={p.photo}
                  alt={`${p.name} in Los Cabos`}
                  position={p.photoPosition}
                  className={`aspect-[4/3] rounded-lg md:aspect-[4/5] ${i % 2 ? "md:order-2" : ""}`}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
                <div>
                  <h3 className="font-display text-3xl md:text-4xl">{p.name}</h3>
                  <p className="mt-2 font-display text-2xl tabular-nums">From ${p.from.toLocaleString("en-US")} USD</p>
                  <p className="mt-4 text-lg text-ink/75">{p.intro}</p>
                  <h4 className="mt-6 text-sm font-medium text-ink/50">What’s included</h4>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-scarlet">
                    {p.includes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <div className="mt-6 rounded-lg bg-marigold/30 p-4 text-sm">
                    <strong className="font-medium">Add-on:</strong> hidden photographer &amp; video, so you never miss the reaction.
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <DepositLink item={`proposal-${p.id}`} className="btn-primary">
                      {payCta(payableItems.find((x) => x.id === `proposal-${p.id}`)!)}
                    </DepositLink>
                    <WhatsAppLink
                      label={`proposal_${p.id}`}
                      message={`Hi, I'd like to plan the "${p.name}" (from $${p.from} USD) in Cabo on [date].`}
                      className="btn-ghost !px-7 !py-3.5 text-base"
                    >
                      Ask on WhatsApp
                    </WhatsAppLink>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-mist">
        <div className="section">
          <div>
            <h2 className="h2 max-w-2xl">The hidden photographer</h2>
            <p className="mt-4 max-w-2xl text-lg text-ink/70">
              Proposals happen once. Our photographer and videographer blend in and capture the build-up, the question and the happy tears.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {proposalAddOns.map((a) => (
              <div key={a.name}>
                <div className="rounded-lg bg-white p-7">
                  <h3 className="font-display text-2xl">{a.name}</h3>
                  <p className="mt-2 text-ink/70">{a.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Gallery title="Proposal setups" files={proposalGallery} alt="Proposal setup in Cabo" />
      <Steps items={serviceSteps} />
      <Steps items={secretSteps.slice(0, 4)} heading="How we keep it a secret" />
      <section className="mx-auto max-w-6xl px-5 pt-10">
        <p className="text-ink/70">
          <strong className="font-medium text-ink">{secretSteps[4].title}.</strong> {secretSteps[4].text}
        </p>
      </section>

      <section className="section">
        <div>
          <h2 className="h2 mb-8">Questions people ask</h2>
          <FaqList items={proposalFaqs} />
        </div>
      </section>

      <FinalCta
        title="Ready to ask the question?"
        text="Tell us the date and the setting you love. We’ll take it from there."
        message="Hi, I'd like to plan a proposal in Cabo on [date]."
        label="proposals_final"
      />
      <Footer />
    </main>
  );
}
