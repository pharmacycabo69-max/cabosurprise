import Photo from "./Photo";

// Only photographs of real events at the ranch belong here.
const photos = [
  { src: "hero/bachelorette-1.jpg", alt: "Three friends celebrating at the ranch", cls: "col-span-2 row-span-2" },
  { src: "hero/home-2.jpg", alt: "Dancing horse show at a party", cls: "" },
  { src: "birthday.jpg", alt: "Two-tier pink celebration cake", cls: "", position: "50% 30%" },
  { src: "hero/birthday-2.jpg", alt: "Floral arch and backdrop at night", cls: "" },
  { src: "hero/bachelorette-3.jpg", alt: "Guests at a ranch celebration", cls: "" },
];

export default function EventPhotos() {
  return (
    <section className="section">
      <h2 className="h2">From parties at the ranch</h2>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {photos.map((p) => (
          <Photo key={p.src} src={p.src} alt={p.alt} position={p.position} className={`aspect-square rounded-lg ${p.cls}`} sizes={p.cls ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} />
        ))}
      </div>
    </section>
  );
}
