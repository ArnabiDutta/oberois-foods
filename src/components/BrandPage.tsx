import { waLink } from "@/lib/whatsapp";

export function BrandPage({ kicker, title, updated, toc, children, tone = "red" }: { kicker: string; title: string; updated?: string; toc?: { id: string; label: string }[]; children: React.ReactNode; tone?: "red" | "ink" | "yellow" }) {
  const head = tone === "red" ? "bg-red text-white on-dark" : tone === "ink" ? "bg-ink text-white on-dark" : "bg-yellow text-ink";
  return (
    <>
      <section className={head}>
        <div className="mx-auto max-w-[1200px] px-4 md:px-8 pt-16 md:pt-24 pb-14">
          <p className={`font-bold ${tone === "yellow" ? "text-ink" : tone === "red" ? "text-white" : "text-yellow"}`}>{kicker}</p>
          <h1 className="display text-[clamp(3.2rem,10vw,8.5rem)] mt-2">{title}</h1>
          {updated && <p className="mt-4">Last updated {updated}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-[1200px] px-4 md:px-8 py-16 md:py-24 lg:grid lg:grid-cols-[240px_1fr] gap-16">
        {toc && (
          <nav aria-label="On this page" className="mb-10 lg:mb-0">
            <ul className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar lg:sticky lg:top-24">
              {toc.map((t) => (
                <li key={t.id} className="shrink-0"><a href={`#${t.id}`} className="chip !min-h-10 text-sm lg:!bg-transparent lg:!shadow-none lg:!px-0 hover:text-red-deep">{t.label}</a></li>
              ))}
            </ul>
          </nav>
        )}
        <div className="prose-ob max-w-[68ch] lg:col-start-2">
          {children}
          <div className="mt-16 rounded-[28px] bg-paper p-6">
            <p className="font-bold">Questions?</p>
            <p className="mt-1">Call <a href="tel:+919811337624" className="underline font-semibold">98113 37624</a> or <a href={waLink("Hi Oberoi's, I have a question.")} target="_blank" rel="noopener noreferrer" className="underline font-semibold">WhatsApp us</a>.</p>
          </div>
        </div>
      </div>
    </>
  );
}
