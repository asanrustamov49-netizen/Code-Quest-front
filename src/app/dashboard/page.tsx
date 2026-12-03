import type { Metadata } from "next";
import Dashboard from "@/components/pages/Dashboard";

export const metadata: Metadata = { title: "Главная" };

export default function Page() {
  return <Dashboard />;
}
