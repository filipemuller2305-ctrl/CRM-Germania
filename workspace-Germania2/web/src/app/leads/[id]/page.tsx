"use client";

import { useParams } from "next/navigation";
import { LeadDetail } from "@/components/lead-detail";

export default function LeadPage() {
  const params = useParams<{ id: string }>();
  return <LeadDetail leadId={params.id} />;
}
