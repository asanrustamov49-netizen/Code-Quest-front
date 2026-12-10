import type { Metadata } from "next";
import Arena from "@/components/pages/Arena";

export const metadata: Metadata = { title: "Code Arena" };

export default function Page() {
  return <Arena />;
}
