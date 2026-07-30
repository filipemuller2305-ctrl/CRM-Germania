import { notFound } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import { opportunities } from "@/data/scg-data";

export default async function OpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const opportunity = opportunities.find((item) => item.id === id);
  if (!opportunity) notFound();
  return <OpportunityDetail opportunity={opportunity} />;
}
