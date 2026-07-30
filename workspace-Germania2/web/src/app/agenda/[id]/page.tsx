import { notFound } from "next/navigation";
import { ActivityDetail } from "@/components/activity-detail";
import { activities } from "@/data/scg-data";

export default async function ActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const activity = activities.find((item) => item.id === id);
  if (!activity) notFound();
  return <ActivityDetail activity={activity} />;
}
