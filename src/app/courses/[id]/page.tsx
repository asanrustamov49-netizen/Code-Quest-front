import type { Metadata } from "next";
import { Suspense } from "react";
import LearningPath from "@/components/pages/LearningPath";

export const metadata: Metadata = { title: "Карта курса" };

export default function Page({ params }: PageProps<"/courses/[id]">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper-grid" />}>
      <LearningPathWithParams params={params} />
    </Suspense>
  );
}

async function LearningPathWithParams({ params }: Pick<PageProps<"/courses/[id]">, "params">) {
  const { id } = await params;
  return <LearningPath courseId={/^[1-9]\d{0,9}$/.test(id) ? Number(id) : null} />;
}
