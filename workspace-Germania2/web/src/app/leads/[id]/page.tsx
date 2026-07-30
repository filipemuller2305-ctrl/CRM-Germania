import { notFound } from "next/navigation";
import { LeadDetail } from "@/components/lead-detail";
import { leads } from "@/data/scg-data";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = leads.find((item) => item.id === id);
  if (!lead) notFound();
  return <LeadDetail lead={lead} />;
}
