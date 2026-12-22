// Everything we sell in one list, with the price for a given group size.
// Names, prices and photos come from site.ts, so a change there shows up here too.
import { featuredPackages, packages, proposals, type Occasion } from "./site";
import { payableItems, tierPrice, type Payable } from "./payments";

export type Offer = {
  id: string;
  name: string;
  blurb: string;
  includes: string[];
  photo: string;
  photoPosition?: string;
  href: string;
  pay: Payable;
};

const payable = (id: string) => payableItems.find((x) => x.id === id)!;

export const offers: Offer[] = [
  ...[...featuredPackages, ...packages].map((p) => ({
    id: p.id, name: p.name, blurb: p.blurb, includes: p.includes, photo: p.photo, photoPosition: p.photoPosition, href: p.href, pay: payable(p.id),
  })),
  ...proposals.map((p) => ({
    id: `proposal-${p.id}`, name: p.name, blurb: p.intro, includes: p.includes, photo: p.photo, photoPosition: p.photoPosition, href: "/proposals/", pay: payable(`proposal-${p.id}`),
  })),
];

export const pick = (ids: string[]) => ids.map((id) => offers.find((o) => o.id === id)!);

export type OccasionChoice = { key: string; label: string; occasion: Occasion; guests: number; ids: string[] };

/** The planner on the home page. `ids` is the order we recommend, best fit first; `guests` is the starting group size. */
export const occasionChoices: OccasionChoice[] = [
  { key: "proposal", label: "Proposal", occasion: "Proposal", guests: 2, ids: ["proposal-ranch", "proposal-beach", "proposal-villa", "private-anniversary-dinner", "private-beach-horse-photoshoot", "mariachi"] },
  { key: "anniversary", label: "Anniversary", occasion: "Anniversary", guests: 2, ids: ["private-anniversary-dinner", "anniversary", "private-beach-horse-photoshoot", "honeymoon", "mariachi", "welcome"] },
  { key: "bachelorette", label: "Bachelorette", occasion: "Bachelorette", guests: 8, ids: ["bachelorette-ranch-party", "bachelorette", "private-beach-horse-experience", "ranch-cabin-stay"] },
  { key: "birthday", label: "Birthday", occasion: "Birthday", guests: 6, ids: ["birthday", "bachelorette-ranch-party", "mariachi", "welcome", "private-beach-horse-experience", "ranch-cabin-stay"] },
  { key: "honeymoon", label: "Honeymoon", occasion: "Honeymoon", guests: 2, ids: ["honeymoon", "private-anniversary-dinner", "private-beach-horse-photoshoot", "ranch-cabin-stay", "private-beach-horse-experience", "anniversary"] },
  { key: "wedding", label: "Wedding", occasion: "Wedding", guests: 50, ids: ["ranch-wedding-reception", "ranch-cabin-stay"] },
  { key: "fun", label: "Just for fun", occasion: "Just Because", guests: 2, ids: ["private-beach-horse-experience", "private-beach-horse-photoshoot", "ranch-cabin-stay", "private-anniversary-dinner", "mariachi", "welcome"] },
];

/** Shown before the visitor picks an occasion. */
export const startingOffers = ["proposal-ranch", "private-anniversary-dinner", "bachelorette-ranch-party", "private-beach-horse-photoshoot", "private-beach-horse-experience", "ranch-wedding-reception"];

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Stays and rides have a hard limit; everything else is quoted by the team above its last tier. */
export const fits = (o: Offer, guests: number) => guests <= o.pay.party.max;

/** `exact` is true when the amount is the real price for that group, not a starting price. */
export function priceFor(p: Payable, guests?: number): { amount: number; exact: boolean; note: string } {
  if (p.tiers && guests && guests >= p.party.min) {
    const amount = tierPrice(p.tiers, guests);
    if (amount) return { amount, exact: true, note: `for ${guests} ${guests === 1 ? "guest" : "guests"}` };
  }
  return { amount: p.from, exact: false, note: p.unit ?? "" };
}

/** "Up to 5 guests", "6 to 10 guests"... one label per price tier. */
export function tierLabels(p: Payable): { label: string; guests: number; price: number }[] {
  return (p.tiers ?? []).map((t, i, all) => {
    const low = i === 0 ? p.party.min : all[i - 1].upTo + 1;
    const label = low === t.upTo ? `${t.upTo} guests` : low <= 1 ? `Up to ${t.upTo} guests` : `${low} to ${t.upTo} guests`;
    return { label, guests: t.upTo, price: t.price };
  });
}

/** The full price list (/packages/). */
export const priceGroups: { title: string; text: string; ids: string[] }[] = [
  { title: "At the ranch and on the beach", text: "Private experiences with our team, horses and Rancho McCoy.", ids: featuredPackages.map((p) => p.id) },
  { title: "Proposals", text: "We build the setting, keep the secret and cue the moment.", ids: proposals.map((p) => `proposal-${p.id}`) },
  { title: "In your villa or hotel", text: "Decor, dinner and music where you are staying, ready before you walk in.", ids: packages.map((p) => p.id) },
];
