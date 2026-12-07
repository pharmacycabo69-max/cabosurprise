import Link from "next/link";
import DepositForm from "@/components/DepositForm";
import Footer from "@/components/Footer";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Book & pay | Cabo Surprise",
  description: "Book and pay for your Cabo Surprise experience in Los Cabos.",
  path: "/deposit/",
  og: "og.jpg",
  index: false,
});

export default async function DepositPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams;
  return (
    <main>
      <div className="mx-auto max-w-2xl px-5 py-16">
        <Link href="/" className="text-sm text-terracotta hover:underline">← Back home</Link>
        <h1 className="mt-6 font-serif text-4xl md:text-5xl">Book your experience.</h1>
        <p className="mt-3 text-ink/70">Book and pay by card in a minute. We confirm everything with you on WhatsApp right after. If we cannot provide your experience, we refund 100%.</p>
        <div className="mt-10"><DepositForm initialItem={item} /></div>
      </div>
      <Footer />
    </main>
  );
}
