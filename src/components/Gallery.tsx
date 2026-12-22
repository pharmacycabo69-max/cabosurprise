import Photo from "./Photo";

export default function Gallery({ title, files, alt }: { title: string; files: string[]; alt: string }) {
  return (
    <section className="section">
      <h2 className="h2">{title}</h2>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {files.map((f, i) => (
          <Photo key={f} src={f} alt={`${alt} ${i + 1}`} className="aspect-[4/5] rounded-lg" sizes="(min-width: 768px) 25vw, 50vw" />
        ))}
      </div>
    </section>
  );
}
