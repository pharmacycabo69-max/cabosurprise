import Link from "next/link";
import { navLinks } from "@/config/nav";
import { site } from "@/config/site";
import InstagramLink from "./InstagramLink";
import WhatsAppLink from "./WhatsAppLink";

const more = [
  { href: "/birthday/", label: "Birthday decor" },
  { href: "/bachelorette/", label: "Bachelorette decor" },
  { href: "/honeymoon/", label: "Honeymoon setups" },
  { href: "/private-beach-horse-photoshoot/", label: "Horse photoshoots" },
  { href: "/quote/", label: "Ranch event calculator" },
];
const legal = [
  { href: "/privacy/", label: "Privacy Policy" },
  { href: "/terms/", label: "Terms & Conditions" },
];

const Links = ({ items }: { items: { href: string; label: string }[] }) => (
  <ul>
    {items.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1.5 hover:text-scarlet">{l.label}</Link></li>)}
  </ul>
);

export default function Footer() {
  return (
    <footer className="bg-paper">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 pb-28 pt-12 text-[15px] text-ink/80 md:grid-cols-4 md:pb-16">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-xl text-ink">Cabo Surprise</p>
          <p className="mt-2">Rancho McCoy, Cabo San Lucas, Mexico</p>
          <p className="mt-3"><WhatsAppLink message="Hi, I'd like to plan a surprise in Cabo on [date]." label="footer_phone" className="inline-block py-1 font-semibold text-ink hover:text-scarlet">{site.phoneDisplay}</WhatsAppLink></p>
          <p><a href={`mailto:${site.email}`} className="inline-block py-1 hover:text-scarlet">{site.email}</a></p>
          <p><a href={`tel:${site.helpTel}`} className="inline-block py-1 hover:text-scarlet">Emergencies and complaints: {site.helpDisplay}</a></p>
          <p><InstagramLink className="inline-block py-1 hover:text-scarlet" /></p>
        </div>
        <Links items={navLinks} />
        <Links items={more} />
        <Links items={legal} />
      </div>
    </footer>
  );
}
