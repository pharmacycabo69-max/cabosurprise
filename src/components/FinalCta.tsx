import WhatsAppLink from "./WhatsAppLink";
import QuoteLauncher from "./QuoteLauncher";

export default function FinalCta({
  title = "Have a date in mind?",
  text = "Tell us what you are celebrating. We answer on WhatsApp with options and prices.",
  message = "Hi, I'd like to plan a private experience in Cabo on [date].",
  label = "final_cta",
}: { title?: string; text?: string; message?: string; label?: string }) {
  return (
    <section className="bg-scarlet text-white">
      <div className="wrap flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-16">
        <div>
          <h2 className="font-display text-3xl leading-tight md:text-4xl">{title}</h2>
          <p className="mt-2 max-w-[52ch] text-lg text-white/90">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3 md:shrink-0">
          <WhatsAppLink message={message} label={label} className="btn-light">Message us on WhatsApp</WhatsAppLink>
          <QuoteLauncher source={label} className="btn-ghost !border-white/60 !text-white hover:!bg-white hover:!text-ink">Book online</QuoteLauncher>
        </div>
      </div>
    </section>
  );
}
