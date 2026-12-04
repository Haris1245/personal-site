import Link from "next/link";
import "./door-hall.css";

// Shared shell for the pages behind each door: fades in out of the black.
export default function Room({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="arrival px-[max(20px,env(safe-area-inset-left))] py-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <Link
          href="/"
          className="text-sm text-neutral-500 transition-colors hover:text-neutral-200"
        >
          ← Back to the hall
        </Link>
        <header className="flex flex-col gap-3">
          <span className="text-sm text-neutral-500">{kicker}</span>
          <h1 className="text-5xl font-bold uppercase sm:text-7xl">{title}</h1>
        </header>
        {children}
      </div>
    </main>
  );
}
