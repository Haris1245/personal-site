"use client";

import { Fragment } from "react";
import { useRouter } from "next/navigation";

// Next keeps pages alive (hidden) after you leave them, so going back to one restores its state.
// For the hall and the rooms that's wrong: walking through a door, or back out of a room, should always
// start the scene fresh. `bfcacheId` changes on every push navigation (links, the doors, the back arrow)
// but not on the browser's back/forward buttons, which still restore the page as it was.
export default function Fresh({ children }: { children: React.ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
