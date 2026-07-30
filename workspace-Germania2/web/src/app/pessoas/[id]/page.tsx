import { notFound } from "next/navigation";
import { PersonDetail } from "@/components/person-detail";
import { activities, leads, opportunities, people } from "@/data/scg-data";

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const person = people.find((item) => item.id === id);
  if (!person) notFound();
  return (
    <PersonDetail
      person={person}
      leads={leads.filter((lead) => lead.personId === person.id)}
      opportunities={opportunities.filter((opportunity) => opportunity.personId === person.id)}
      activities={activities.filter((activity) => activity.personId === person.id)}
    />
  );
}
