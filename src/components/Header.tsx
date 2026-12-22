"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/config/nav";
import QuoteLauncher from "./QuoteLauncher";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper">
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 whitespace-nowrap font-display text-xl">
          <Image src="/icon-192.png" alt="" width={36} height={36} className="hidden mix-blend-multiply min-[375px]:block" priority />
          Cabo Surprise
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] font-medium lg:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="whitespace-nowrap transition-colors hover:text-scarlet aria-[current=page]:text-scarlet">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <QuoteLauncher source="header" className="btn-primary !hidden !min-h-[44px] !px-4 !py-2 min-[350px]:!inline-flex sm:!px-5">Book</QuoteLauncher>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="phone-menu"
            onClick={() => setOpen((o) => !o)}
            className="min-h-[44px] rounded-lg border border-ink/25 px-4 font-semibold lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <nav id="phone-menu" aria-label="Main" className="absolute inset-x-0 top-full border-b border-ink/10 bg-paper shadow-xl lg:hidden">
          <ul className="wrap divide-y divide-ink/10 py-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block py-3.5 font-display text-xl">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
