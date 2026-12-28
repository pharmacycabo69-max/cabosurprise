import Hero from "@/components/Hero";
import Planner from "@/components/Planner";
import RanchVenue from "@/components/RanchVenue";
import EventPhotos from "@/components/EventPhotos";
import LocationMap from "@/components/LocationMap";
import Steps from "@/components/Steps";
import FaqList from "@/components/FaqList";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import { commonFaqs, ranchWeddings, serviceSteps, site, venueLocation } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Private Experiences & Celebrations in Los Cabos | Cabo Surprise",
  description:
    "Proposals, birthdays, bachelorettes, anniversary dinners and horseback experiences in Los Cabos. Choose your occasion, see the price and book online.",
  path: "/",
  og: "og.jpg",
  keywords: ["proposal in cabo", "cabo birthday surprise", "bachelorette cabo decor", "cabo room decoration"],
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  url: `${site.url}/`,
  description: site.description,
  image: `${site.url}/photos/og.jpg`,
  telephone: "+526242261023",
  areaServed: { "@type": "AdministrativeArea", name: "Los Cabos, Baja California Sur, Mexico" },
  priceRange: "$190–$27,500",
  sameAs: [site.instagram],
};

const venueLd = {
  "@context": "https://schema.org",
  "@type": "EventVenue",
  name: "Rancho McCoy",
  url: `${ranchWeddings}/`,
  description: "A private ranch event venue in Cabo San Lucas with exclusive use for weddings and private celebrations.",
  maximumAttendeeCapacity: 180,
  address: { "@type": "PostalAddress", addressLocality: "Cabo San Lucas", addressRegion: "BCS", addressCountry: "MX" },
  geo: { "@type": "GeoCoordinates", latitude: venueLocation.lat, longitude: venueLocation.lng },
  hasMap: venueLocation.share,
  sameAs: [site.instagram],
};

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(venueLd) }} />
      <Planner
        hero={
          <Hero
            tall
            title="Your big moment in Cabo, ready when you walk in"
            subtitle={<>Proposals, dinners, bachelorettes and weddings<span className="max-sm:hidden"> at a private ranch, on the beach or in your villa</span>. See the price and book online.</>}
            photo="hero.jpg"
            position="62% 35%"
          />
        }
      />
      <RanchVenue />
      <Steps items={serviceSteps} />
      <EventPhotos />
      <section className="wrap pb-14 md:pb-24">
        <h2 className="h2 mb-8">Before you book</h2>
        <FaqList items={commonFaqs} />
      </section>
      <LocationMap />
      <FinalCta />
      <Footer />
    </main>
  );
}
