import Link from "next/link";
import BuyBox from "./BuyBox";
import Photo from "./Photo";
import { ranchWeddings } from "@/config/site";

// Weddings are the largest sale, so the home page answers "how much for my group?" right here.
export default function RanchVenue() {
  return (
    <section aria-label="Weddings at Rancho McCoy" className="bg-ink text-white">
      <div className="section grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div>
          <h2 className="h2">Get married at the ranch</h2>
          <p className="mt-4 max-w-[58ch] text-lg text-white/85">
            Rancho McCoy is yours alone for six hours, for up to 180 guests. The price includes dinner, DJ, lighting, furniture, decoration and the service team.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <Photo src="ranch/palapa-dusk.jpg" alt="The palapa at dusk, set for a reception" className="col-span-3 aspect-[16/9] rounded-lg" sizes="(min-width: 1024px) 55vw, 100vw" />
            <Photo src="ranch/pergola-table.jpg" alt="Round table under the pergola" className="aspect-square rounded-lg" sizes="(min-width: 1024px) 18vw, 33vw" position="50% 70%" />
            <Photo src="ranch/table-setting.jpg" alt="Place settings with flowers" className="aspect-square rounded-lg" sizes="(min-width: 1024px) 18vw, 33vw" />
            <Photo src="bachelorette.jpg" alt="Guests dancing under the palapa" className="aspect-square rounded-lg" sizes="(min-width: 1024px) 18vw, 33vw" />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6">
            <Link href="/ranch-wedding-reception/" className="btn-link !text-white hover:!text-marigold">See the wedding package</Link>
            <a href={`${ranchWeddings}/`} className="btn-link !text-white hover:!text-marigold">Visit Rancho McCoy Weddings</a>
          </div>
        </div>
        <div className="lg:pt-2">
          <BuyBox item="ranch-wedding-reception" bar={false} label="home_wedding" message="Hi, I'd like to check a wedding date at Rancho McCoy: [date], for [number] guests." />
        </div>
      </div>
    </section>
  );
}
