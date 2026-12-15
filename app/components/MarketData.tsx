/* Hiring-market figures for a discipline hub.
 *
 * Every number comes from a public source. The sources are not shown on the
 * page; they are listed in a comment next to each <MarketData> call so the
 * figures can be checked and updated. When BLS publishes a new year, update
 * the figures and their "as of" labels together. */

export type MarketStat = { value: string; label: string };

export default function MarketData({
  eyebrow,
  title,
  stats,
  paragraphs,
  tone = "blueprint",
}: {
  eyebrow: string;
  title: string;
  stats: MarketStat[];
  paragraphs: string[];
  /** Background, to alternate with the sections around it. */
  tone?: "blueprint" | "paper";
}) {
  return (
    <section
      id="market"
      className={`relative border-t border-navy-950/10 py-24 sm:py-28 ${tone === "paper" ? "bg-paper" : "blueprint-light"}`}
    >
      <div className="container-x">
        <span className="mono-label text-amber-500">{"//"} {eyebrow}</span>
        <h2 className="display mt-5 max-w-3xl text-4xl text-navy-950 sm:text-5xl">{title}</h2>

        <dl className="mt-12 grid gap-px border border-navy-950/10 bg-navy-950/10 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col bg-white p-7">
              <dt className="order-2 mt-3 text-sm leading-6 text-slate">{s.label}</dt>
              <dd className="display order-1 text-3xl text-navy-950 sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 max-w-3xl space-y-5 text-[16px] leading-8 text-slate">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
