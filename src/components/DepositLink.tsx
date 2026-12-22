"use client";
import { useState } from "react";
import DepositModal from "./DepositModal";

// Opens the date + details modal. The href keeps the link usable without JavaScript.
export default function DepositLink({ item, className, children, guests, variant }: { item: string; className?: string; children: React.ReactNode; /** Preselected in the modal. */ guests?: number; variant?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        href={`/deposit/?item=${encodeURIComponent(item)}`}
        className={className}
        onClick={(e) => {
          e.preventDefault();
          window.gtag?.("event", "deposit_click", { item, page_path: window.location.pathname });
          setOpen(true);
        }}
      >
        {children}
      </a>
      {open && <DepositModal item={item} initialGuests={guests} initialVariant={variant} onClose={() => setOpen(false)} />}
    </>
  );
}
