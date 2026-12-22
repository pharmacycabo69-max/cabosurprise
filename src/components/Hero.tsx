import Photo from "./Photo";

/** Page opener: one photograph, what it is, and the actions. */
export default function Hero({ title, subtitle, photo, position, children, tall = false }: {
  title: string;
  subtitle: string;
  photo: string;
  position?: string;
  children?: React.ReactNode;
  tall?: boolean;
}) {
  return (
    <section className={`relative isolate flex items-end overflow-hidden bg-ink text-white ${tall ? "min-h-[min(74svh,640px)] pb-14 pt-52 md:min-h-[min(80svh,720px)] md:items-center md:pb-24 md:pt-16" : "min-h-[min(62svh,520px)] pb-10 pt-40 md:pb-14"}`}>
      <Photo src={photo} alt="" priority className={`absolute inset-0 -z-10 ${tall ? "md:left-[24%]" : ""}`} sizes="100vw" position={position} />
      <div className={`absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/55 via-50% to-transparent md:bg-gradient-to-r ${tall ? "md:from-ink md:from-[24%] md:via-ink/40 md:via-[46%] md:to-transparent md:to-[70%]" : "md:from-ink/90 md:via-ink/45 md:to-transparent"}`} />
      <div className="wrap w-full">
        <h1 className="max-w-[15ch] font-display text-[2.5rem] leading-[1.02] sm:text-6xl md:text-7xl">{title}</h1>
        <p className="mt-4 max-w-[46ch] text-lg leading-snug text-white/90 md:text-xl">{subtitle}</p>
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}
