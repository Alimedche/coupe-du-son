import type { Metadata } from "next";
import { Palmares } from "@/components/Palmares";

export const metadata: Metadata = { title: "Palmarès" };

export default function Page() {
  return <Palmares />;
}
