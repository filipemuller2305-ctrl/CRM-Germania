"use client";

import { useParams } from "next/navigation";
import { PersonDetail } from "@/components/person-detail";

export default function PersonPage() {
  const params = useParams<{ id: string }>();
  return <PersonDetail personId={params.id} />;
}
