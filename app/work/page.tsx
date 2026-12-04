import type { Metadata } from "next";
import Room from "../components/Room";

export const metadata: Metadata = { title: "Work · Haris" };

export default function WorkPage() {
  return (
    <Room kicker="/work" title="Work">
      <ul className="flex flex-col gap-2 text-neutral-400">
        <li>Influence.bg</li>
        <li>Honorar.bg</li>
        <li>Clips.bg</li>
      </ul>
    </Room>
  );
}
