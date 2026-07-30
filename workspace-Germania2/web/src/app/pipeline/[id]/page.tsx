"use client";

import { useParams } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";

export default function OpportunityPage() {
  const params = useParams<{ id: string }>();
  return <OpportunityDetail opportunityId={params.id} />;
}
