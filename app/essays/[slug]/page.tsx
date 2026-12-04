import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { essays, minutes, typedDate } from "../essays";
import InkFilters from "../InkFilters";
import "../study.css";

export function generateStaticParams() {
  return essays.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata(props: PageProps<"/essays/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const essay = essays.find((e) => e.slug === slug);
  return { title: essay ? `${essay.title} · Haris` : "Essays · Haris" };
}

// One manuscript picked up off the desk: a single sheet, everything readable at once.
export default async function EssayPage(props: PageProps<"/essays/[slug]">) {
  const { slug } = await props.params;
  const essay = essays.find((e) => e.slug === slug);
  if (!essay) notFound();

  return (
    <main className="study">
      <div className="desk desk-reading">
        <InkFilters />
        <Link href="/essays" className="to-desk">
          ← Back to the desk
        </Link>
        <article className="sheet reading">
          <span className={`ink-stamp ink-${essay.theme}`}>{essay.theme}</span>
          <h1>{essay.title}</h1>
          <p className="typed-meta">
            {typedDate(essay.date)} · {minutes(essay)} MIN · BY HARIS
          </p>
          <div className="reading-body">
            {essay.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
