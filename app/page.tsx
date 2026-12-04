import { Reenie_Beanie } from "next/font/google";
import DoorHall from "./components/DoorHall";
import Fresh from "./components/Fresh";

// scratchy pencil handwriting for the notes on the wall beside each door
const pencil = Reenie_Beanie({ weight: "400", subsets: ["latin"], variable: "--font-pencil" });

export default function Home() {
  return (
    <div className={pencil.variable}>
      <Fresh>
        <DoorHall />
      </Fresh>
    </div>
  );
}
