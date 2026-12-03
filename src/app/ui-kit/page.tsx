import { notFound } from "next/navigation";
import UiKit from "@/components/pages/UiKit";

/** Витрина дизайн-системы — только для разработки, в production её нет. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <UiKit />;
}
