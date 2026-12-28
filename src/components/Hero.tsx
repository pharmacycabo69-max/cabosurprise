import Photo from "./Photo";

/** Page opener: one photograph, what it is, and the actions. */
export default function Hero({ title, subtitle, photo, position, children, tall = false }: {
  title: string;
  subtitle: React.ReactNode;
  photo: string;
  position?: string;
  children?: React.ReactNode;
  /** Home page: grows to fill the first screen together with the planner below it. */
  tall?: boolean;
}) {
  return (
    <section className={`relative isolate flex items-end overflow-hidden bg-ink text-white ${tall ? "flex-1 pb-12 pt-[min(10rem,14svh)] md:pb-20 lg:items-center lg:pb-20 lg:pt-10" : "min-h-[min(62svh,520px)] pb-10 pt-40 md:pb-14"}`}>
      <Photo src={photo} alt="" priority className={`absolute inset-0 -z-10 ${tall ? "lg:left-[32%]" : ""}`} sizes="100vw" position={position} />
      <div className={`absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/55 via-50% to-transparent ${tall ? "lg:bg-gradient-to-r lg:from-ink lg:from-[32%] lg:via-ink/40 lg:via-[50%] lg:to-transparent lg:to-[70%]" : "md:bg-gradient-to-r md:from-ink/90 md:via-ink/45 md:to-transparent"}`} />
      <div className="wrap w-full">
        <h1 className="max-w-[15ch] font-display text-[2.5rem] leading-[1.02] max-sm:[@media(max-height:700px)]:text-[2rem] sm:text-6xl xl:text-7xl">{title}</h1>
        <p className="mt-4 max-w-[46ch] text-lg leading-snug text-white/90 md:text-xl">{subtitle}</p>
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}
