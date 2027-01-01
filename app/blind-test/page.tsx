import type { Metadata } from "next";
import { BlindTest } from "@/components/BlindTest";

export const metadata: Metadata = { title: "Blind test" };

export default function Page() {
  return <BlindTest />;
}
