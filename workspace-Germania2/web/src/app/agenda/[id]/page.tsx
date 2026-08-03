"use client";

import { useParams } from "next/navigation";
import { ActivityDetail } from "@/components/activity-detail";

export default function ActivityPage() {
  const params = useParams<{ id: string }>();
  return <ActivityDetail activityId={params.id} />;
}
